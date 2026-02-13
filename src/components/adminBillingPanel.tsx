import React from "react";

export default function AdminBillingPanel({ subscriptions }: any) {
  return (
    <div>
      <h2>Billing Overview</h2>
      {subscriptions.map((s: any) => (
        <div key={s.id}>
          {s.teamId} - {s.status}
        </div>
      ))}
    </div>
  );
}