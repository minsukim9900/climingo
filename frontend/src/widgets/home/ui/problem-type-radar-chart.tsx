"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

import { getProblemTypeLabel } from "@/entities/problem";

const radarSeriesColor = "var(--color-component-radar-series)";
const radarInitialDimension = { width: 248, height: 248 };

interface ProblemTypeRadarChartProps {
  completedProblems: Record<string, number>;
}

export function ProblemTypeRadarChart({
  completedProblems,
}: ProblemTypeRadarChartProps) {
  const data = Object.entries(completedProblems).map(([key, value]) => ({
    subject: getProblemTypeLabel(key),
    value,
  }));

  return (
    <div className="flex justify-center">
      <div className="border-semantic-border-neutral-extra-subtle bg-semantic-surface-container-default shadow-semantic-card-subtle flex size-70 items-center justify-center rounded-3xl border p-4">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={radarInitialDimension}
          minWidth={1}
          minHeight={1}
        >
          <RadarChart data={data} cx="50%" cy="50%" outerRadius="75%">
            <PolarGrid stroke="var(--color-component-radar-grid)" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: "var(--color-component-radar-tick)", fontSize: 11 }}
            />
            <Radar
              dataKey="value"
              fill={radarSeriesColor}
              fillOpacity={0.24}
              stroke={radarSeriesColor}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
