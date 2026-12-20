import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface MeasurementPanelHeadingProps {
  id: string;
  title: string;
  action?: ReactNode;
}

export const MeasurementPanelHeading = ({
  id,
  title,
  action,
}: MeasurementPanelHeadingProps) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexShrink: 0,
      minHeight: 48,
      gap: 1,
      px: 2,
      borderBottom: "1px solid",
      borderColor: "divider",
    }}
  >
    <Typography id={id} component="h2" variant="subtitle1" fontWeight={600}>
      {title}
    </Typography>
    {action}
  </Box>
);
