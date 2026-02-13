"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export default function UsageDashboard({ data }: any) {
  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <LineChart data={data}>
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="summaries" />
          <Line type="monotone" dataKey="hashtags" />
          <Line type="monotone" dataKey="translations" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}