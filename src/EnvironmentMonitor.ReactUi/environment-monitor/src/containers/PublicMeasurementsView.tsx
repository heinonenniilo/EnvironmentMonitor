import { useEffect, useMemo, useState } from "react";
import { AppContentWrapper } from "../framework/AppContentWrapper";
import { useApiHook } from "../hooks/apiHook";
import type { MeasurementsViewModel } from "../models/measurementsBySensor";
import {
  getDashboardTimeRange,
  getSelectedMeasurementTypes,
  setDashboardTimeRange,
} from "../reducers/measurementReducer";
import { useDispatch, useSelector } from "react-redux";
import { TimeRangeSelectorComponent } from "../components/Measurements/TimeRangeSelectorComponent";
import moment from "moment";
import { MultiSensorGraph } from "../components/Measurements/MultiSensorGraph";
import { MeasurementsMap } from "../components/Measurements/MeasurementsMap";
import { Box, IconButton, Paper, Tooltip, Typography } from "@mui/material";
import { Fullscreen, Refresh } from "@mui/icons-material";
import { getFormattedDate } from "../utilities/datetimeUtils";
import { getMeasurementInfoRows } from "../utilities/measurementUtils";
import type { Measurement } from "../models/measurement";
import type { MeasurementTypes } from "../enums/measurementTypes";
import { MeasurementsDialog } from "../components/Measurements/MeasurementsDialog";
import {
  MeasurementsInfoTable,
  type MeasurementInfo,
} from "../components/Measurements/MeasurementsInfoTable";

const panelStyle = {
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  minHeight: { xs: 500, lg: 0 },
  boxSizing: "border-box",
  border: "1px solid",
  borderColor: "divider",
  borderRadius: 2,
  overflow: "hidden",
} as const;

const visualPanelStyle = {
  ...panelStyle,
  height: { xs: "60svh", lg: "auto" },
} as const;

const panelHeaderStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexShrink: 0,
  minHeight: 48,
  px: 2,
  borderBottom: "1px solid",
  borderColor: "divider",
} as const;

interface MeasurementSelection {
  sensorIdentifier: string;
  measurementType?: MeasurementTypes;
}

type HoverSource = "map" | "table" | "legend";

export const PublicMeasurementsView: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [highlightedMeasurement, setHighlightedMeasurement] = useState<
    (MeasurementSelection & { source: HoverSource | "selection" }) | null
  >(null);
  const [readingDetails, setReadingDetails] = useState<{
    title: string;
    measurements: Measurement[];
  } | null>(null);
  const apiHook = useApiHook().measureHook;
  const dispatch = useDispatch();
  const timeRange = useSelector(getDashboardTimeRange);
  const selectedMeasurementTypes = useSelector(getSelectedMeasurementTypes);
  const [model, setModel] = useState<MeasurementsViewModel | undefined>(
    undefined,
  );
  const measurementRows = useMemo(
    () => getMeasurementInfoRows(model?.measurements, model?.sensors),
    [model],
  );
  const latestReading = useMemo(() => {
    let latest: Date | undefined;
    for (const sensor of model?.measurements ?? []) {
      for (const reading of Object.values(sensor.latestValues)) {
        const time = new Date(reading.timestamp);
        if (Number.isFinite(time.getTime()) && (!latest || time > latest)) {
          latest = time;
        }
      }
    }
    return latest;
  }, [model]);
  const updateHover = (
    source: HoverSource,
    selection: MeasurementSelection | null,
  ) => {
    setHighlightedMeasurement((current) => {
      if (current?.source === "selection") return current;
      if (selection) return { ...selection, source };
      return current?.source === source ? null : current;
    });
  };

  const selectMeasurement = (selection: MeasurementSelection | null) => {
    setHighlightedMeasurement(
      selection ? { ...selection, source: "selection" } : null,
    );
  };

  const handleTimeRangeChange = (selection: number) => {
    dispatch(setDashboardTimeRange(selection));
  };

  const handleReadingClick = (row: MeasurementInfo) => {
    if (!row.sensorIdentifier) return;
    selectMeasurement({
      sensorIdentifier: row.sensorIdentifier,
      measurementType: row.type,
    });
    const readings = model?.measurements
      .find((group) => group.sensorIdentifier === row.sensorIdentifier)
      ?.measurements.filter((reading) => reading.typeId === row.type);
    if (readings?.length) {
      setReadingDetails({ title: row.label, measurements: readings });
    }
  };

  const loadMeasurements = () => {
    if (!apiHook) {
      return;
    }
    setIsLoading(true);
    const momentStart = moment()
      .local(true)
      .add(-1 * timeRange, "hour")
      .utc(true);
    apiHook
      .getPublicMeasurements(momentStart)
      .then((res) => {
        setModel(res);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };
  useEffect(() => {
    loadMeasurements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRange]);

  return (
    <AppContentWrapper isLoading={isLoading} allowFullWidth usePageScroll>
      <Box
        component="main"
        aria-busy={isLoading}
        sx={{
          display: "grid",
          gridTemplateRows: { lg: "auto minmax(0, 1fr)" },
          height: { lg: "calc(100dvh - 60px)" },
          boxSizing: "border-box",
          pt: 2,
          pb: 3,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1,
            mb: 2,
          }}
        >
          <Typography component="h1" variant="h5" fontWeight={600}>
            Latest measurements
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1,
            }}
          >
            {latestReading && (
              <Typography variant="body2" color="text.secondary">
                Last reading{" "}
                <time dateTime={latestReading.toISOString()}>
                  {getFormattedDate(latestReading)}
                </time>
              </Typography>
            )}
            <TimeRangeSelectorComponent
              timeRange={timeRange}
              onSelectTimeRange={handleTimeRangeChange}
              showDropdownIcon
            />
            <Tooltip title="Refresh">
              <IconButton
                aria-label="Refresh measurements"
                onClick={loadMeasurements}
              >
                <Refresh />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              lg: "minmax(0, 3fr) minmax(0, 2fr)",
            },
            gridTemplateAreas: {
              xs: '"trends" "map" "readings"',
              lg: '"trends map" "trends readings"',
            },
            gridTemplateRows: { lg: "minmax(0, 3fr) minmax(0, 2fr)" },
            minHeight: 0,
            gap: 2,
          }}
        >
          <Paper
            component="section"
            aria-labelledby="public-trends"
            elevation={0}
            sx={{ ...visualPanelStyle, gridArea: "trends" }}
          >
            <Box sx={panelHeaderStyle}>
              <Typography
                id="public-trends"
                component="h2"
                variant="subtitle1"
                fontWeight={600}
              >
                Measurement trends
              </Typography>
              <Tooltip title="Full screen">
                <IconButton
                  aria-label="Open chart in full screen"
                  onClick={() => setIsFullScreen(true)}
                >
                  <Fullscreen />
                </IconButton>
              </Tooltip>
            </Box>
            <Box
              sx={{
                display: "flex",
                flex: 1,
                minWidth: 0,
                minHeight: 0,
                p: { xs: 1, sm: 2 },
              }}
            >
              <MultiSensorGraph
                sensors={model?.sensors}
                model={model}
                title={`Measurement trends · Last ${timeRange} h`}
                hideHeader
                hideInfo
                useAutoScale
                hideUseAutoScale
                fitAvailableHeight
                enableHighlightOnRowHover
                isFullScreen={isFullScreen}
                onSetFullScreen={setIsFullScreen}
                highlightedSensorIdentifier={
                  highlightedMeasurement?.sensorIdentifier ?? null
                }
                highlightedMeasurementType={
                  highlightedMeasurement?.measurementType
                }
                onLegendHover={(sensorIdentifier, measurementType) =>
                  updateHover(
                    "legend",
                    sensorIdentifier ? { sensorIdentifier, measurementType } : null,
                  )
                }
              />
            </Box>
          </Paper>
          <Paper
            component="section"
            aria-labelledby="public-sensor-map"
            elevation={0}
            sx={{ ...visualPanelStyle, gridArea: "map" }}
          >
            <Box sx={panelHeaderStyle}>
              <Typography
                id="public-sensor-map"
                component="h2"
                variant="subtitle1"
                fontWeight={600}
              >
                Sensor locations
              </Typography>
            </Box>
            <MeasurementsMap
              model={model}
              measurementTypes={selectedMeasurementTypes}
              minHeight={null}
              highlightedSensorIdentifier={
                highlightedMeasurement?.sensorIdentifier
              }
              onHoveredSensorIdentifierChange={(sensorIdentifier) =>
                updateHover(
                  "map",
                  sensorIdentifier ? { sensorIdentifier } : null,
                )
              }
              onSelectedSensorIdentifierChange={(sensorIdentifier) =>
                selectMeasurement(
                  sensorIdentifier ? { sensorIdentifier } : null,
                )
              }
            />
          </Paper>
          <Paper
            component="section"
            aria-labelledby="public-readings"
            elevation={0}
            sx={{ ...panelStyle, gridArea: "readings" }}
          >
            <Box sx={panelHeaderStyle}>
              <Typography
                id="public-readings"
                component="h2"
                variant="subtitle1"
                fontWeight={600}
              >
                Measurements
              </Typography>
            </Box>
            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflow: { xs: "visible", lg: "auto" },
              }}
            >
              <MeasurementsInfoTable
                infoRows={measurementRows}
                latestFirst
                isRowHighlighted={(row) =>
                  highlightedMeasurement !== null &&
                  row.sensorIdentifier ===
                    highlightedMeasurement.sensorIdentifier &&
                  (highlightedMeasurement.measurementType === undefined ||
                    row.type === highlightedMeasurement.measurementType)
                }
                onHover={(row) =>
                  updateHover(
                    "table",
                    row?.sensorIdentifier
                      ? {
                          sensorIdentifier: row.sensorIdentifier,
                          measurementType: row.type,
                        }
                      : null,
                  )
                }
                onClick={handleReadingClick}
              />
            </Box>
          </Paper>
        </Box>
      </Box>
      <MeasurementsDialog
        isOpen={readingDetails !== null}
        measurements={readingDetails?.measurements ?? []}
        title={readingDetails?.title}
        onClose={() => {
          setReadingDetails(null);
          selectMeasurement(null);
        }}
      />
    </AppContentWrapper>
  );
};
