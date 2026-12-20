import { DarkModeOutlined, LightModeOutlined } from "@mui/icons-material";
import { IconButton, Menu, MenuItem, Tooltip, useColorScheme } from "@mui/material";
import { useState } from "react";

const appearanceOptions = [
  { value: "system", label: "System default" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

export const AppearanceMenu = () => {
  const { mode, systemMode, setMode } = useColorScheme();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const darkMode = (mode === "system" ? systemMode : mode) === "dark";

  return (
    <>
      <Tooltip title="Appearance">
        <IconButton
          id="appearance-button"
          aria-label="Appearance"
          aria-haspopup="menu"
          aria-expanded={Boolean(anchor)}
          aria-controls={anchor ? "appearance-menu" : undefined}
          onClick={(event) => setAnchor(event.currentTarget)}
          color="inherit"
        >
          {darkMode ? <DarkModeOutlined /> : <LightModeOutlined />}
        </IconButton>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          list: { id: "appearance-menu", "aria-labelledby": "appearance-button" },
        }}
      >
        {appearanceOptions.map(({ value, label }) => (
          <MenuItem
            key={value}
            role="menuitemradio"
            aria-checked={mode === value}
            selected={mode === value}
            onClick={() => {
              setMode(value);
              setAnchor(null);
            }}
          >
            {label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
