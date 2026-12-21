import {
  Box,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import React from "react";
import { ArrowRight, Menu as MenuIcon } from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import { routes } from "../utilities/routes";
import { UserMenu } from "./UserMenu";
import { AuthorizedComponent } from "./AuthorizedComponent";
import { RoleNames } from "../enums/roleNames";
import {
  getIsLeftMenuOpen,
  toggleLeftMenuOpen,
} from "../reducers/userInterfaceReducer";
import { getLocations } from "../reducers/measurementReducer";
import type { User } from "../models/user";
import { AppearanceMenu } from "./AppearanceMenu";
import { MenuBrand } from "./MenuBrand";

const showHangfireLink = import.meta.env.VITE_SHOW_HANGFIRE_LINK === "true";

export interface MobileMenuProps {
  onNavigate: (route: string) => void;
  onLogin: () => void;
  onLogOut: () => void;
  user: User | undefined;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({
  onNavigate,
  onLogOut,
  onLogin,
  user,
}) => {
  const dispath = useDispatch();
  const isLeftMenuOpen = useSelector(getIsLeftMenuOpen);
  const locations = useSelector(getLocations);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const theme = useTheme();
  const drawUserInMenu = useMediaQuery(theme.breakpoints.up("sm"));
  const [manageAchor, setManageAnchor] = React.useState<null | HTMLElement>(
    null,
  );
  const open = Boolean(anchorEl);
  const manageOpen = Boolean(manageAchor);
  const handleClose = () => {
    setAnchorEl(null);
  };

  const [dashboardAnchorEl, setDashboardAnchorEl] =
    React.useState<null | HTMLElement>(null);
  const isDashboardMenuOpen = Boolean(dashboardAnchorEl);

  const [measurementsAnchorEl, setMeasurementsAnchorEl] =
    React.useState<null | HTMLElement>(null);
  const isMeasurementsMenuOpen = Boolean(measurementsAnchorEl);

  const handleDashboardOpen = (event: React.MouseEvent<HTMLElement>) => {
    setDashboardAnchorEl(event.currentTarget);
  };

  const handleDashboardClose = () => {
    setDashboardAnchorEl(null);
  };

  const handleMeasurementsOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMeasurementsAnchorEl(event.currentTarget);
  };

  const handleMeasurementsClose = () => {
    setMeasurementsAnchorEl(null);
  };

  const handleClick = (
    route: string,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _event: React.MouseEvent<HTMLLIElement, MouseEvent>,
  ) => {
    setAnchorEl(null);
    onNavigate(route);
  };

  const drawMenu = () => {
    if (!user) {
      return;
    }

    if (user) {
      return (
        <Menu
          id="mobile-navigation"
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          slotProps={{ list: { "aria-labelledby": "mobileHamburger" } }}
        >
          <MenuItem
            selected={false}
            onClick={(event) => {
              handleClick(routes.home, event);
            }}
          >
            Home
          </MenuItem>
          <AuthorizedComponent requiredRole={RoleNames.User}>
            <MenuItem
              onClick={
                locations.length > 0
                  ? handleDashboardOpen
                  : (e) => {
                      handleClick(routes.dashboard, e);
                    }
              }
              selected={false}
            >
              Dashboard
              {locations.length > 0 ? <ArrowRight sx={{ mr: 1 }} /> : null}
            </MenuItem>
            {locations.length > 0 ? (
              <Menu
                anchorEl={dashboardAnchorEl}
                open={isDashboardMenuOpen}
                onClose={handleDashboardClose}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "left" }}
              >
                <MenuItem
                  onClick={(event) => {
                    handleDashboardClose();
                    handleClick(routes.dashboard, event);
                  }}
                >
                  Devices
                </MenuItem>
                <MenuItem
                  onClick={(event) => {
                    handleDashboardClose();
                    handleClick(routes.locationDashboard, event);
                  }}
                >
                  Locations
                </MenuItem>
              </Menu>
            ) : null}
          </AuthorizedComponent>
          <AuthorizedComponent
            roleLogic="OR"
            requiredRoles={[
              RoleNames.Registered,
              RoleNames.User,
              RoleNames.Admin,
              RoleNames.Viewer,
              RoleNames.Location,
            ]}
          >
            <MenuItem
              onClick={
                user?.roles?.some(
                  (r) => r === RoleNames.User || r === RoleNames.Admin,
                )
                  ? handleMeasurementsOpen
                  : (e) => {
                      handleClick(routes.publicMeasurements, e);
                    }
              }
              selected={false}
            >
              Measurements
              {user?.roles?.some(
                (r) => r === RoleNames.User || r === RoleNames.Admin,
              ) ? (
                <ArrowRight sx={{ mr: 1 }} />
              ) : null}
            </MenuItem>
            {user?.roles?.some(
              (r) => r === RoleNames.User || r === RoleNames.Admin,
            ) ? (
              <Menu
                anchorEl={measurementsAnchorEl}
                open={isMeasurementsMenuOpen}
                onClose={handleMeasurementsClose}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "left" }}
              >
                <MenuItem
                  onClick={(event) => {
                    handleMeasurementsClose();
                    handleClick(routes.measurements, event);
                  }}
                >
                  Devices
                </MenuItem>
                {locations.length > 0 ? (
                  <MenuItem
                    onClick={(event) => {
                      handleMeasurementsClose();
                      handleClick(routes.locationMeasurements, event);
                    }}
                  >
                    Locations
                  </MenuItem>
                ) : null}
                <MenuItem
                  onClick={(event) => {
                    handleMeasurementsClose();
                    handleClick(routes.publicMeasurements, event);
                  }}
                >
                  Public
                </MenuItem>
              </Menu>
            ) : null}
          </AuthorizedComponent>
          <Menu
            anchorEl={manageAchor}
            open={manageOpen}
            onClose={() => {
              setManageAnchor(null);
            }}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "left" }}
          >
            <MenuItem
              onClick={(event) => {
                setManageAnchor(null);
                handleClick(routes.apiKeys, event);
              }}
            >
              API Keys
            </MenuItem>
            <MenuItem
              onClick={(event) => {
                setManageAnchor(null);
                handleClick(routes.deviceMessages, event);
              }}
            >
              Device messages
            </MenuItem>
            <MenuItem
              onClick={(event) => {
                setManageAnchor(null);
                handleClick(routes.devices, event);
              }}
            >
              Devices
            </MenuItem>
            <MenuItem
              onClick={(event) => {
                setManageAnchor(null);
                handleClick(routes.deviceEmails, event);
              }}
            >
              Email templates
            </MenuItem>
            {showHangfireLink ? (
              <MenuItem
                onClick={() => {
                  setManageAnchor(null);
                  setAnchorEl(null);
                  window.location.assign("/hangfire");
                }}
              >
                Hangfire
              </MenuItem>
            ) : null}
            <MenuItem
              onClick={(event) => {
                setManageAnchor(null);
                handleClick(routes.locations, event);
              }}
            >
              Locations
            </MenuItem>
            <MenuItem
              onClick={(event) => {
                setManageAnchor(null);
                handleClick(routes.managePublicSensors, event);
              }}
            >
              Public Sensors
            </MenuItem>
            <MenuItem
              onClick={(event) => {
                setManageAnchor(null);
                handleClick(routes.users, event);
              }}
            >
              Users
            </MenuItem>
          </Menu>
          <AuthorizedComponent requiredRole={RoleNames.Admin}>
            <MenuItem
              onClick={(event) => {
                setManageAnchor(event.currentTarget);
              }}
            >
              Manage <ArrowRight sx={{ mr: 1 }} />
            </MenuItem>
          </AuthorizedComponent>
          <MenuItem
            selected={false}
            onClick={() => {
              dispath(toggleLeftMenuOpen(!isLeftMenuOpen));
              handleClose();
            }}
          >
            {isLeftMenuOpen ? "Hide filters" : "Show filters"}
          </MenuItem>
        </Menu>
      );
    }
  };

  // TODO: Check the definition for paddingLeft
  return (
    <Box sx={{ width: "100%", display: "flex", flexDirection: "row" }}>
      <Box sx={{ display: "flex", flexDirection: "row", minWidth: 0, pl: 0.5 }}>
        <MenuBrand />
        <IconButton
          size="large"
          color="inherit"
          aria-label="Open navigation menu"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? "mobile-navigation" : undefined}
          id="mobileHamburger"
          sx={{ display: user ? undefined : "none" }}
          onClick={(event) => {
            setAnchorEl(event.currentTarget);
          }}
        >
          <MenuIcon />
        </IconButton>
        <Box sx={{ marginTop: "auto", marginBottom: "auto", minWidth: 0 }}>
          <Typography color="text.secondary" variant="subtitle2" noWrap>
            Environment Monitor
          </Typography>
        </Box>
        {drawMenu()}
      </Box>

      <Box sx={{ marginLeft: "auto", display: "flex", alignItems: "center", flexShrink: 0 }}>
        <AppearanceMenu />
        <UserMenu
          user={user}
          handleLogOut={onLogOut}
          isMobile
          drawUserInMenu={drawUserInMenu}
          handleLogIn={onLogin}
        />
      </Box>
    </Box>
  );
};
