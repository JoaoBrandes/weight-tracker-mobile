import { Fragment } from 'react';
import { Circle, Defs, Line, LinearGradient, Path, Stop, Svg, Text } from 'react-native-svg';

import { JournalColors } from '@/constants/journal';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { WeightEntry } from '@/hooks/use-weight-journal';
import { formatShortDate } from '@/utils/journal';

const WIDTH = 310;
const HEIGHT = 176;
const PAD_LEFT = 34;
const PAD_RIGHT = 10;
const PAD_TOP = 14;
const PAD_BOTTOM = 26;

type ChartCoordinate = {
  x: number;
  y: number;
  entry: WeightEntry;
};

export function WeightChart({
  entries,
  goalWeight,
  selectedDate,
  onSelect,
}: {
  entries: WeightEntry[];
  goalWeight: number;
  selectedDate: string;
  onSelect: (date: string) => void;
}) {
  const scheme = useColorScheme();
  const colors = JournalColors[scheme === 'dark' ? 'dark' : 'light'];
  const chartWidth = WIDTH - PAD_LEFT - PAD_RIGHT;
  const chartHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const weights = entries.map((entry) => entry.weight);
  const allValues = [...weights, goalWeight];
  const minWeight = Math.floor(Math.min(...allValues) - 1);
  const maxWeight = Math.ceil(Math.max(...allValues) + 1);
  const span = Math.max(1, maxWeight - minWeight);

  const coordinates: ChartCoordinate[] = entries.map((entry, index) => ({
    x:
      entries.length === 1
        ? PAD_LEFT + chartWidth / 2
        : PAD_LEFT + (index / (entries.length - 1)) * chartWidth,
    y: PAD_TOP + ((maxWeight - entry.weight) / span) * chartHeight,
    entry,
  }));

  const linePath =
    coordinates.length === 1
      ? `M ${coordinates[0].x} ${coordinates[0].y}`
      : coordinates.reduce((path, coordinate, index) => {
          if (index === 0) return `M ${coordinate.x} ${coordinate.y}`;
          const previous = coordinates[index - 1];
          const controlX = (previous.x + coordinate.x) / 2;
          return `${path} C ${controlX} ${previous.y}, ${controlX} ${coordinate.y}, ${coordinate.x} ${coordinate.y}`;
        }, '');

  const baseLineY = PAD_TOP + chartHeight;
  const areaPath =
    coordinates.length > 0
      ? `${linePath} L ${coordinates[coordinates.length - 1].x} ${baseLineY} L ${coordinates[0].x} ${baseLineY} Z`
      : '';
  const goalY = PAD_TOP + ((maxWeight - goalWeight) / span) * chartHeight;
  const ticks = [maxWeight, Math.round((maxWeight + minWeight) / 2), minWeight];
  const labelIndices =
    coordinates.length > 2
      ? [0, Math.floor((coordinates.length - 1) / 2), coordinates.length - 1]
      : [0, coordinates.length - 1];
  const uniqueLabelIndices = [...new Set(labelIndices)].filter((index) => index >= 0);

  if (coordinates.length === 0) {
    return (
      <Svg
        width="100%"
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid meet">
        {[0, 1, 2].map((index) => {
          const y = PAD_TOP + (index / 2) * chartHeight;
          return (
            <Line
              key={index}
              x1={PAD_LEFT}
              y1={y}
              x2={WIDTH - PAD_RIGHT}
              y2={y}
              stroke={colors.outlineVariant}
              strokeDasharray="3 3"
            />
          );
        })}
      </Svg>
    );
  }

  return (
    <Svg
      width="100%"
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid meet">
      <Defs>
        <LinearGradient id="weightArea" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={colors.primary} stopOpacity="0.18" />
          <Stop offset="100%" stopColor={colors.primary} stopOpacity="0" />
        </LinearGradient>
      </Defs>

      {ticks.map((tick) => {
        const y = PAD_TOP + ((maxWeight - tick) / span) * chartHeight;
        return (
          <Fragment key={tick}>
            <Line
              x1={PAD_LEFT}
              y1={y}
              x2={WIDTH - PAD_RIGHT}
              y2={y}
              stroke={colors.outlineVariant}
              strokeDasharray="3 3"
            />
            <Text
              x={PAD_LEFT - 6}
              y={y + 4}
              textAnchor="end"
              fontSize={10}
              fill={colors.onSurfaceVariant}>
              {tick}
            </Text>
          </Fragment>
        );
      })}

      <Line
        x1={PAD_LEFT}
        y1={goalY}
        x2={WIDTH - PAD_RIGHT}
        y2={goalY}
        stroke={colors.accent}
        strokeWidth={1.5}
        strokeDasharray="5 4"
      />
      <Text
        x={WIDTH - PAD_RIGHT}
        y={goalY - 5}
        textAnchor="end"
        fontSize={10}
        fontWeight="600"
        fill={colors.accent}>
        Meta {goalWeight.toFixed(1)} kg
      </Text>

      <Path d={areaPath} fill="url(#weightArea)" />
      <Path
        d={linePath}
        fill="none"
        stroke={colors.primary}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {coordinates.map((coordinate) => {
        const selected = coordinate.entry.date === selectedDate;
        return (
          <Circle
            key={coordinate.entry.date}
            cx={coordinate.x}
            cy={coordinate.y}
            r={selected ? 5 : 3.5}
            fill={selected ? colors.primary : colors.surface}
            stroke={colors.primary}
            strokeWidth={2}
            onPress={() => onSelect(coordinate.entry.date)}
          />
        );
      })}

      {uniqueLabelIndices.map((index) => {
        const coordinate = coordinates[index];
        return (
          <Text
            key={coordinate.entry.date}
            x={coordinate.x}
            y={HEIGHT - 6}
            textAnchor="middle"
            fontSize={10}
            fill={colors.onSurfaceVariant}>
            {formatShortDate(coordinate.entry.date)}
          </Text>
        );
      })}
    </Svg>
  );
}
