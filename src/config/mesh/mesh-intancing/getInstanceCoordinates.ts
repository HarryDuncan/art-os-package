import {
  AxisDistribution,
  DEFAULT_AXIS_DISTRIBUTION,
  INSTANCE_AXIS_DISTRIBUTIONS,
  InstanceAxisDistribution,
} from "../../config.types";
import { BoundingBox, Position3d } from "../../../types/position.types";

const AXES = ["x", "y", "z"] as const;
type AxisKey = (typeof AXES)[number];

const RANDOM_ATTEMPTS = 40;

const axisBounds = (boundingBox: BoundingBox, axis: AxisKey) => {
  const min = boundingBox.min[axis];
  const max = boundingBox.max[axis];
  return {
    min,
    max,
    span: max - min,
    center: (min + max) / 2,
  };
};

const equidistantValues = (count: number, min: number, max: number) => {
  const interval = (max - min) / (count + 1);
  return Array.from({ length: count }, (_, index) => min + interval * index);
};

const distributionFor = (
  axisDistribution: AxisDistribution | undefined,
  axis: AxisKey,
): InstanceAxisDistribution =>
  axisDistribution?.[axis] ?? DEFAULT_AXIS_DISTRIBUTION[axis];

const collidesOnRandomAxes = (
  candidate: Position3d,
  placed: Position3d[],
  randomAxes: AxisKey[],
  slotSize: Record<AxisKey, number>,
) =>
  placed.some((existing) =>
    randomAxes.every(
      (axis) => Math.abs(candidate[axis] - existing[axis]) < slotSize[axis],
    ),
  );

export const getInstanceCoordinates = (
  instanceCount: number,
  boundingBox: BoundingBox,
  axisDistribution?: AxisDistribution,
  random: () => number = Math.random,
): Position3d[] => {
  if (instanceCount <= 0) {
    return [];
  }

  const bounds = Object.fromEntries(
    AXES.map((axis) => [axis, axisBounds(boundingBox, axis)]),
  ) as Record<AxisKey, ReturnType<typeof axisBounds>>;

  const modes = Object.fromEntries(
    AXES.map((axis) => [axis, distributionFor(axisDistribution, axis)]),
  ) as Record<AxisKey, InstanceAxisDistribution>;

  const equidistant = Object.fromEntries(
    AXES.map((axis) => [
      axis,
      modes[axis] === INSTANCE_AXIS_DISTRIBUTIONS.EQUIDISTANT
        ? equidistantValues(instanceCount, bounds[axis].min, bounds[axis].max)
        : [],
    ]),
  ) as Record<AxisKey, number[]>;

  const slotSize = Object.fromEntries(
    AXES.map((axis) => [
      axis,
      instanceCount > 0 ? bounds[axis].span / instanceCount : 0,
    ]),
  ) as Record<AxisKey, number>;

  const randomAxes = AXES.filter(
    (axis) => modes[axis] === INSTANCE_AXIS_DISTRIBUTIONS.RANDOM,
  );
  const positions: Position3d[] = [];

  for (let index = 0; index < instanceCount; index += 1) {
    const fixed = {} as Position3d;
    AXES.forEach((axis) => {
      if (modes[axis] === INSTANCE_AXIS_DISTRIBUTIONS.NONE) {
        fixed[axis] = bounds[axis].center;
      } else if (modes[axis] === INSTANCE_AXIS_DISTRIBUTIONS.EQUIDISTANT) {
        fixed[axis] = equidistant[axis][index];
      }
    });

    let candidate: Position3d = { ...fixed };
    for (let attempt = 0; attempt < RANDOM_ATTEMPTS; attempt += 1) {
      candidate = { ...fixed };
      randomAxes.forEach((axis) => {
        const { min, span } = bounds[axis];
        candidate[axis] = min + random() * span;
      });
      if (
        !collidesOnRandomAxes(candidate, positions, randomAxes, slotSize)
      ) {
        break;
      }
    }
    positions.push(candidate);
  }

  return positions;
};
