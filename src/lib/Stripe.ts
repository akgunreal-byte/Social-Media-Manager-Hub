import Stripe from "stripe";

/**
 * Cached Stripe instance
 * Prevents re-creating the client on every request
 */
let stripe: Stripe | null = null;

/**
 * Get Stripe client (Node.js only)
 */
export function getStripe(): Stripe {
  if (stripe) return stripe;

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is missing");
  }

  stripe = new Stripe(key, {
    apiVersion: "2026-01-28.clover",
  });

  return stripe;
}
