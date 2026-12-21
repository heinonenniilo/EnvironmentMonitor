import { Box, IconButton } from "@mui/material";
import { Link as RouterLink } from "react-router";
import logo from "../assets/logo.png";
import { routes } from "../utilities/routes";

export const MenuBrand = () => (
  <IconButton
    component={RouterLink}
    to={routes.main}
    aria-label="Environment Monitor home"
    color="inherit"
  >
    <Box component="img" src={logo} alt="" sx={{ height: 30 }} />
  </IconButton>
);
