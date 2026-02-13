import * as functions from "firebase-functions";
import Stripe from "stripe";

// ───────── Initialize Stripe ─────────
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-01-28.clover",
});

// ───────── Webhook Handler ─────────
export const stripeWebhook = functions.https.onRequest(async (req, res) => {
  try {
    const signature = req.headers["stripe-signature"] as string;

    if (!signature) {
      res.status(400).send("Missing Stripe signature");
      return;
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      res.status(500).send("Webhook secret not configured");
      return;
    }

    // Construct Stripe event using raw body
    const event = stripe.webhooks.constructEvent(
      req.rawBody,
      signature,
      webhookSecret
    );

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log("Checkout completed:", session.id);
        // 👉 add DB updates / user upgrade here
        break;
      }

      case "payment_intent.succeeded": {
        const intent = event.data.object as Stripe.PaymentIntent;
        console.log("Payment succeeded:", intent.id);
        break;
      }

      default:
        console.log("Unhandled event:", event.type);
    }

    // ✅ Firebase expects send(), not return
    res.status(200).send("OK");
  } catch (error: any) {
    console.error("Stripe webhook error:", error.message);
    res.status(400).send(`Webhook Error: ${error.message}`);
  }
});
