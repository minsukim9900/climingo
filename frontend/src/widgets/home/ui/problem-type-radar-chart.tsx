"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

import { getProblemTypeLabel } from "@/entities/problem";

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
      <div className="flex size-[280px] items-center justify-center rounded-3xl border border-[#f0f0f0] bg-white p-4 shadow-[0_4px_10px_rgba(0,0,0,0.05)]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} cx="50%" cy="50%" outerRadius="75%">
            <PolarGrid stroke="#e7e5e4" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: "#a8a29e", fontSize: 11 }}
            />
            <Radar
              dataKey="value"
              fill="#ff8a3d"
              fillOpacity={0.24}
              stroke="#ff8a3d"
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
