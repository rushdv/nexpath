"use client";

import React, { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface SkillChartDatum {
  name: string;
  current: number;
  required: number;
}

const emptySubscribe = () => () => {};

export function SkillGapChart({ data }: { data: SkillChartDatum[] }) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return <div className="h-[300px] w-full animate-pulse rounded-lg bg-[var(--muted)]" />;
  }

  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-[var(--muted-foreground)]">
        No skill benchmarks available to display.
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: "currentColor" }}
            interval={0}
            angle={-10}
            textAnchor="end"
            height={52}
          />
          <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: "currentColor" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "0.75rem",
              color: "var(--foreground)",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar
            dataKey="current"
            name="Your Proficiency"
            fill="#4f46e5"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="required"
            name="Target Benchmark"
            fill="#10b981"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
