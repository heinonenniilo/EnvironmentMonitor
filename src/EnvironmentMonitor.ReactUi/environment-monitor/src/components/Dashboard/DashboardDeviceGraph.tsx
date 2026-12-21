import React, { useEffect, useState } from "react";
import { type Device } from "../../models/device";
import { type Sensor } from "../../models/sensor";
import { type MeasurementsViewModel } from "../../models/measurementsBySensor";
import { useDispatch, useSelector } from "react-redux";
import { useInView } from "react-intersection-observer";
import {
  getDeviceAutoScale,
  toggleAutoScale,
} from "../../reducers/measurementReducer";
import { Box } from "@mui/material";
import { MultiSensorGraph } from "../Measurements/MultiSensorGraph";
import { useApiHook } from "../../hooks/apiHook";
import moment from "moment";

export const DashboardDeviceGraph: React.FC<{
  device: Device;
  sensors: Sensor[];
  model: MeasurementsViewModel | undefined;
  timeRange: number;
  autoFetch: boolean;
  measurementTypes?: number[];
  refreshTrigger?: number;
}> = ({
  device,
  sensors,
  model,
  timeRange,
  autoFetch,
  measurementTypes,
  refreshTrigger = 0,
}) => {
  const useAutoScale = useSelector(getDeviceAutoScale(device.identifier));
  const measurementApiHook = useApiHook().measureHook;

  const [deviceModel, setDeviceModel] = useState<
    MeasurementsViewModel | undefined
  >(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [lastTimeRange, setLastTimeRange] = useState<number | undefined>(
    undefined,
  );
  const [lastMeasurementTypes, setLastMeasurementTypes] = useState<
    number[] | undefined
  >(undefined);

  const { ref, inView } = useInView({
    triggerOnce: false,
    threshold: 0.5,
  });

  useEffect(() => {
    if (!autoFetch) {
      return;
    }

    if (!sensors || sensors.length === 0) {
      return;
    }

    const measurementTypesChanged =
      JSON.stringify(measurementTypes) !== JSON.stringify(lastMeasurementTypes);

    if (inView && (timeRange !== lastTimeRange || measurementTypesChanged)) {
      fetchMeasurements();
    } else if (
      !inView &&
      (timeRange !== lastTimeRange || measurementTypesChanged)
    ) {
      setDeviceModel(undefined);
      setLastTimeRange(undefined);
      setLastMeasurementTypes(undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeRange, inView, autoFetch, measurementTypes]);
  const dispatch = useDispatch();

  const fetchMeasurements = () => {
    if (sensors.length === 0) {
      return;
    }

    const momentStart = moment()
      .local(true)
      .add(-1 * timeRange, "hour")
      .utc(true);
    setIsLoading(true);
    measurementApiHook
      .getMeasurementsBySensor(
        sensors.map((x) => x.identifier),
        momentStart,
        undefined,
        undefined,
        undefined,
        measurementTypes && measurementTypes.length > 0
          ? measurementTypes
          : undefined,
      )
      .then((res) => {
        setLastTimeRange(timeRange);
        setLastMeasurementTypes(measurementTypes);
        setDeviceModel(res);
      })
      .catch((er) => {
        console.error(er);
        setDeviceModel(undefined);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    if (refreshTrigger > 0 && inView) {
      fetchMeasurements();
    }
    // Only refresh graphs visible when Update is clicked, not when scrolling later.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshTrigger]);

  return (
    <Box
      sx={(theme) => ({
        border: "1px solid #ccc",
        borderRadius: 2,
        padding: 1,
        boxSizing: "border-box",
        backgroundColor: "#f9f9f9",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
        maxHeight: "600px",
        ...theme.applyStyles("dark", {
          backgroundColor: "background.paper",
          borderColor: "divider",
        }),
      })}
      ref={ref}
    >
      <MultiSensorGraph
        sensors={sensors}
        entities={[device]}
        model={deviceModel ? deviceModel : model}
        minHeight={400}
        titleAsLink
        useAutoScale={useAutoScale}
        onSetAutoScale={(state) =>
          dispatch(
            toggleAutoScale({ deviceIdentifier: device.identifier, state }),
          )
        }
        onRefresh={fetchMeasurements}
        isLoading={isLoading}
        enableHighlightOnRowHover
        showFullScreenIcon
      />
    </Box>
  );
};
