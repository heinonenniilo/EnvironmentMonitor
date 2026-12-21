import { MeasurementTypes } from "../enums/measurementTypes";
import { AggregationTypes } from "../enums/aggregationTypes";
import type { Measurement } from "../models/measurement";
import type { MeasurementsBySensor } from "../models/measurementsBySensor";
import type { Sensor } from "../models/sensor";
import { getFormattedDate } from "./datetimeUtils";
import { stringSort } from "./stringUtils";

export const formatMeasurement = (
  measurement: Measurement,
  onlyValue?: boolean,
  includeSeconds?: boolean,
) => {
  const formattedValue =
    measurement.typeId === MeasurementTypes.Motion
      ? formatMeasurementValue(measurement)
      : `${formatMeasurementValue(measurement)} ${getMeasurementUnit(
          measurement.typeId,
        )}`;
  if (onlyValue) {
    return `${formattedValue}`;
  }
  const formattedDate = getFormattedDate(
    measurement.timestamp,
    false,
    includeSeconds,
  );

  return `${formattedValue} (${formattedDate})`;
};

export const getMeasurementUnit = (type: MeasurementTypes) => {
  switch (type) {
    case MeasurementTypes.Humidity:
      return "%";
    case MeasurementTypes.Temperature:
      return "°C";
    case MeasurementTypes.Light:
      return "lx";
    case MeasurementTypes.Motion:
      return "motion";
    default:
      return "";
  }
};

const formatMeasurementValue = (measurement: Measurement) => {
  if (
    measurement.typeId === MeasurementTypes.Motion ||
    measurement.typeId === MeasurementTypes.Online
  ) {
    return measurement.sensorValue > 0 ? "ON" : "OFF";
  } else {
    return measurement.sensorValue.toFixed(2);
  }
};

export const getDatasetLabel = (
  sensorName: string,
  measurementType?: MeasurementTypes,
) => {
  const unit = measurementType ? getMeasurementUnit(measurementType) : "";
  if (unit === "") {
    return sensorName;
  }
  return `${sensorName} (${unit})`;
};

export const getMeasurementInfoRows = (
  measurements: MeasurementsBySensor[] | undefined,
  sensors: Sensor[] | undefined,
  getLabel?: (sensorIdentifier: string, type: MeasurementTypes) => string,
) => {
  const rows = [];
  for (const group of measurements ?? []) {
    const sensor = sensors?.find(
      (item) => item.identifier === group.sensorIdentifier,
    );
    for (const type of Object.values(MeasurementTypes)) {
      if (typeof type !== "number") continue;
      const min = group.minValues[type];
      const max = group.maxValues[type];
      const latest = group.latestValues[type];
      if (min && max && latest) {
        rows.push({
          min,
          max,
          latest,
          sensor,
          sensorIdentifier: group.sensorIdentifier,
          label:
            getLabel?.(group.sensorIdentifier, type) ??
            getDatasetLabel(sensor?.name ?? group.sensorIdentifier, type),
          type,
        });
      }
    }
  }
  return rows.sort((a, b) => stringSort(a.label, b.label));
};

export const getMeasurementTypeDisplayName = (
  type: MeasurementTypes,
  showUnit?: boolean,
) => {
  let displayName: string;
  switch (type) {
    case MeasurementTypes.Temperature:
      displayName = "Temperature";
      break;
    case MeasurementTypes.Humidity:
      displayName = "Humidity";
      break;
    case MeasurementTypes.Light:
      displayName = "Light";
      break;
    case MeasurementTypes.Motion:
      displayName = "Motion";
      break;
    case MeasurementTypes.Online:
      displayName = "Online Status";
      break;
    case MeasurementTypes.Undefined:
      displayName = "Undefined";
      break;
    default:
      displayName = "Unknown";
  }

  if (showUnit) {
    const unit = getMeasurementUnit(type);
    if (unit !== "" && unit !== "motion") {
      return `${displayName} (${unit})`;
    }
  }

  return displayName;
};

export const getAvailableMeasurementTypes = (): number[] => {
  return Object.keys(MeasurementTypes)
    .filter(
      (key) =>
        !isNaN(Number(MeasurementTypes[key as keyof typeof MeasurementTypes])),
    )
    .map((key) =>
      Number(MeasurementTypes[key as keyof typeof MeasurementTypes]),
    )
    .filter(
      (value) =>
        value !== MeasurementTypes.Undefined &&
        value !== MeasurementTypes.Online,
    );
};

export const getAggregationTypeDisplayName = (
  type: AggregationTypes | number | null | undefined,
): string => {
  if (type === null || type === undefined) {
    return "-";
  }

  switch (type) {
    case AggregationTypes.Min:
      return "Min";
    case AggregationTypes.Max:
      return "Max";
    default:
      return "-";
  }
};
