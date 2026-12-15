"use client";

import React, { useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DepartmentCareerStat } from "@/lib/types";

const COLORS = ["#4f46e5", "#10b981", "#f59e0b", "#06b6d4", "#ec4899"];
const emptySubscribe = () => () => {};

export function DepartmentStatsChart({
  data,
}: {
  data: DepartmentCareerStat[];
}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return <div className="h-[290px] w-full animate-pulse rounded-lg bg-[var(--muted)]" />;
  }

  const chartData = data.map((d) => ({
    dept: d.dept_code,
    students: d.total_students,
    predictions: d.total_predictions,
    avgMatch: d.avg_match_score ?? 0,
  }));

  return (
    <div className="h-[290px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
          <XAxis dataKey="dept" tick={{ fontSize: 11, fill: "currentColor" }} />
          <YAxis tick={{ fontSize: 11, fill: "currentColor" }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "0.75rem",
              color: "var(--foreground)",
              fontSize: "12px",
            }}
          />
          <Bar dataKey="students" name="Students" fill="#6366f1" radius={[4, 4, 0, 0]} />
          <Bar
            dataKey="predictions"
            name="Predictions"
            fill="#10b981"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ConfidenceBandsChart({
  data,
}: {
  data: Array<{ confidence_band: string; total_predictions: number; avg_band_score: number }>;
}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return <div className="h-[290px] w-full animate-pulse rounded-lg bg-[var(--muted)]" />;
  }

  return (
    <div className="h-[290px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="total_predictions"
            nameKey="confidence_band"
            cx="50%"
            cy="50%"
            innerRadius={56}
            outerRadius={96}
            paddingAngle={4}
          >
            {data.map((entry, idx) => (
              <Cell key={entry.confidence_band} fill={COLORS[idx % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: "0.75rem",
              color: "var(--foreground)",
              fontSize: "12px",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
