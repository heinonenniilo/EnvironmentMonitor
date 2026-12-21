import { createTheme } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface CssThemeVariables {
    enabled: true;
  }
}

export const baseTheme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  components: {
    MuiDialog: {
      styleOverrides: {
        paper: ({ theme }) =>
          theme.applyStyles("dark", { backgroundImage: "none" }),
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: ({ theme }) =>
          theme.applyStyles("dark", { backgroundImage: "none" }),
      },
    },
  },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#5e8fa3", light: "#a3c4d1", dark: "#3e6171" },
      },
    },
    dark: {
      palette: {
        primary: {
          main: "#a3c4d1",
          light: "#c5dbe3",
          dark: "#5e8fa3",
          contrastText: "#101c23",
        },
        background: { default: "#10171d", paper: "#1a252e" },
        text: { primary: "#eef4f7", secondary: "#b5c5ce" },
        divider: "rgba(181, 197, 206, 0.2)",
      },
    },
  },
});
