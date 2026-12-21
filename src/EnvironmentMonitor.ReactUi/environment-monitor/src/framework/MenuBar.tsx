import { AppBar, useMediaQuery, useTheme } from "@mui/material";
import React from "react";

import { DesktopMenu } from "./DesktopMenu";
import { MobileMenu } from "./MobileMenu";
import type { User } from "../models/user";
import { routes } from "../utilities/routes";

export interface MenuBarProps {
  handleLogOut: () => void;
  handleNavigateTo: (route: string) => void;
  user: User | undefined;
}

export const MenuBar: React.FC<MenuBarProps> = ({
  handleLogOut,
  handleNavigateTo,
  user,
}) => {
  const theme = useTheme();
  const drawDesktop = useMediaQuery(theme.breakpoints.up("lg"));

  return (
    <AppBar
      position="fixed"
      sx={(theme) => ({
        zIndex: theme.zIndex.drawer + 1,
        ...theme.applyStyles("dark", {
          color: "text.primary",
        }),
      })}
    >
      {!drawDesktop ? (
        <MobileMenu
          onNavigate={handleNavigateTo}
          onLogin={() => {
            handleNavigateTo(routes.login);
          }}
          onLogOut={handleLogOut}
          user={user}
        />
      ) : (
        <DesktopMenu
          onNavigate={handleNavigateTo}
          onLogin={() => {
            handleNavigateTo(routes.login);
          }}
          onLogOut={handleLogOut}
          user={user}
        />
      )}
    </AppBar>
  );
};
