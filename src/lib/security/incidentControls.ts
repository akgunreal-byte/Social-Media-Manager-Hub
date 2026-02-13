export function assertSystemHealthy() {
  if (process.env.GLOBAL_MAINTENANCE === "true") {
    throw new Error("MAINTENANCE_MODE");
  }
}

export function assertAIEnabled() {
  if (process.env.AI_ENABLED !== "true") {
    throw new Error("AI_DISABLED");
  }
}

export function assertBillingEnabled() {
  if (process.env.BILLING_ENABLED !== "true") {
    throw new Error("BILLING_DISABLED");
  }
}
