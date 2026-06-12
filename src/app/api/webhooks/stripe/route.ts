import { NextRequest, NextResponse } from "next/server";
import type StripeType from "stripe";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

let _stripe: StripeType | null = null;

function getStripe(): StripeType {
  if (!_stripe) {
    const Stripe = require("stripe") as typeof StripeType;
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");
  }
  return _stripe;
}

function getWebhookSecret(): string {
  return process.env.STRIPE_WEBHOOK_SECRET || "";
}

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature") || "";

  const webhookSecret = getWebhookSecret();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 },
    );
  }

  let event: StripeType.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = getSupabase();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as StripeType.Checkout.Session;
        const orderId = session.metadata?.orderId;
        if (orderId) {
          await supabase
            .from("orders")
            .update({
              payment_status: "paid",
              payment_id: session.payment_intent as string,
              status: "confirmed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", orderId);
        }
        break;
      }

      case "payment_intent.succeeded": {
        const intent = event.data.object as StripeType.PaymentIntent;
        const orderId = intent.metadata?.orderId;
        if (orderId) {
          await supabase
            .from("orders")
            .update({
              payment_status: "paid",
              payment_id: intent.id,
              status: "confirmed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", orderId);
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const failedIntent = event.data.object as StripeType.PaymentIntent;
        const failedOrderId = failedIntent.metadata?.orderId;
        if (failedOrderId) {
          await supabase
            .from("orders")
            .update({
              payment_status: "failed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", failedOrderId);
        }
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as StripeType.Charge;
        const refundOrderId = charge.metadata?.orderId;
        if (refundOrderId) {
          await supabase
            .from("orders")
            .update({
              payment_status: "refunded",
              status: "refunded",
              updated_at: new Date().toISOString(),
            })
            .eq("id", refundOrderId);
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook handler error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
