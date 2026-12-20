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
import { Box, IconButton, Paper, Tooltip } from "@mui/material";
import { Fullscreen, Refresh } from "@mui/icons-material";
import { getMeasurementInfoRows } from "../utilities/measurementUtils";
import type { Measurement } from "../models/measurement";
import type { MeasurementTypes } from "../enums/measurementTypes";
import { MeasurementsDialog } from "../components/Measurements/MeasurementsDialog";
import { MeasurementPanelHeading } from "../components/Measurements/MeasurementPanelHeading";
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

interface MeasurementSelection {
  sensorIdentifier: string;
  measurementType?: MeasurementTypes;
}

type HoverSource = "map" | "table" | "legend";

export const PublicMeasurementsView: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isGraphFullScreen, setIsGraphFullScreen] = useState(false);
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
  const timeRangeLabel = `Last ${timeRange} h`;
  const graphTitle = `Measurement trends - ${timeRangeLabel}`;
  const selectedMeasurementTypes = useSelector(getSelectedMeasurementTypes);
  const [model, setModel] = useState<MeasurementsViewModel | undefined>(
    undefined,
  );
  const measurementRows = useMemo(
    () => getMeasurementInfoRows(model?.measurements, model?.sensors),
    [model],
  );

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
    <AppContentWrapper
      isLoading={isLoading}
      allowFullWidth
      usePageScroll
      title="Environment overview"
      titleComponent={
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <TimeRangeSelectorComponent
            timeRange={timeRange}
            onSelectTimeRange={handleTimeRangeChange}
          />
          <Tooltip title="Refresh">
            <IconButton
              aria-label="Refresh measurements"
              onClick={loadMeasurements}
              size="medium"
            >
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
      }
    >
      <Box
        component="main"
        aria-busy={isLoading}
        sx={{
          display: "grid",
          gridTemplateRows: { lg: "minmax(0, 1fr)" },
          height: { lg: "calc(100dvh - 124px)" },
          boxSizing: "border-box",
          pt: 1,
          pb: 3,
        }}
      >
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
            <MeasurementPanelHeading
              id="public-trends"
              title={graphTitle}
              action={
                <Tooltip title="Full screen">
                  <IconButton
                    aria-label="Open chart in full screen"
                    onClick={() => setIsGraphFullScreen(true)}
                  >
                    <Fullscreen />
                  </IconButton>
                </Tooltip>
              }
            />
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
                title={graphTitle}
                hideHeader
                hideInfo
                useAutoScale
                hideUseAutoScale
                fitAvailableHeight
                enableHighlightOnRowHover
                isFullScreen={isGraphFullScreen}
                onSetFullScreen={setIsGraphFullScreen}
                highlightedSensorIdentifier={
                  highlightedMeasurement?.sensorIdentifier ?? null
                }
                highlightedMeasurementType={
                  highlightedMeasurement?.measurementType
                }
                onLegendHover={(sensorIdentifier, measurementType) =>
                  updateHover(
                    "legend",
                    sensorIdentifier
                      ? { sensorIdentifier, measurementType }
                      : null,
                  )
                }
              />
            </Box>
          </Paper>
          <Paper
            component="section"
            aria-labelledby="public-map"
            elevation={0}
            sx={{ ...visualPanelStyle, gridArea: "map" }}
          >
            <MeasurementPanelHeading
              id="public-map"
              title="Latest readings by location"
            />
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
            <MeasurementPanelHeading
              id="public-readings"
              title={`Summary - ${timeRangeLabel}`}
            />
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
