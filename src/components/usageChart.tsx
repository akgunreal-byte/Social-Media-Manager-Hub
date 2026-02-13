import React from "react";

export default function UsageChart({ data }: any) {
  return (
    <div>
      <h3>Daily Usage</h3>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}