using Azure.Extensions.AspNetCore.Configuration.Secrets;
using Azure.Identity;
using Azure.Security.KeyVault.Secrets;
using EnvironmentMonitor.Domain.Models;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System;

namespace EnvironmentMonitor.Infrastructure.Extensions
{
    public static class ConfigurationBuilderExtensions
    {
        /// <summary>
        /// Adds Azure Key Vault as a configuration source when DataProtectionKeysSettings:GetAppSettings is true.
        /// Locally defined configuration (environment variables, user secrets, command line) keeps
        /// priority over Key Vault, since those sources are re-added after the Key Vault provider.
        /// </summary>
        /// <param name="logger">Optional bootstrap logger, since the host's logging is not available before the host is built.</param>
        public static IConfigurationBuilder AddKeyVaultAppSettings(this IConfigurationBuilder configuration, string[]? args = null, ILogger? logger = null)
        {
            var dataProtectionKeysSettings = new DataProtectionKeysSettings();
            var currentConfiguration = configuration as IConfiguration ?? configuration.Build();
            currentConfiguration.GetSection(nameof(DataProtectionKeysSettings)).Bind(dataProtectionKeysSettings);

            if (!dataProtectionKeysSettings.GetAppSettings ||
                (string.IsNullOrEmpty(dataProtectionKeysSettings.KeyVaultKeyIdentifier) && string.IsNullOrEmpty(dataProtectionKeysSettings.KeyVaulUri)))
            {
                logger?.LogInformation("Key Vault app settings not used (DataProtectionKeysSettings:GetAppSettings is false or Key Vault location is not defined)");
                return configuration;
            }

            Uri? vaultUri;
            if (string.IsNullOrEmpty(dataProtectionKeysSettings.KeyVaulUri))
            {
                // KeyVaultKeyIdentifier points to a key, e.g. https://my-vault.vault.azure.net/keys/my-key/version.
                if (!Uri.TryCreate(dataProtectionKeysSettings.KeyVaultKeyIdentifier, UriKind.Absolute, out var keyIdentifierUri))
                {
                    return configuration;
                }
                vaultUri = new Uri(keyIdentifierUri.GetLeftPart(UriPartial.Authority));
            }
            else
            {
                vaultUri = new Uri(dataProtectionKeysSettings.KeyVaulUri);
            }

            SecretClient secretClient;
            if (!string.IsNullOrEmpty(dataProtectionKeysSettings.TenantId) &&
                !string.IsNullOrEmpty(dataProtectionKeysSettings.ClientId) &&
                !string.IsNullOrEmpty(dataProtectionKeysSettings.ClientSecret))
            {
                secretClient = new SecretClient(vaultUri,
                    new ClientSecretCredential(dataProtectionKeysSettings.TenantId, dataProtectionKeysSettings.ClientId, dataProtectionKeysSettings.ClientSecret));
            }
            else
            {
                secretClient = new SecretClient(vaultUri, new DefaultAzureCredential());
            }

            logger?.LogInformation($"Adding Azure Key Vault '{vaultUri}' as a configuration source");
            configuration.AddAzureKeyVault(secretClient, new KeyVaultSecretManager());

            // Re-add local sources so that they override values coming from Key Vault.
            configuration.AddEnvironmentVariables();
            if (args != null && args.Length > 0)
            {
                configuration.AddCommandLine(args);
            }

            return configuration;
        }
    }
}
