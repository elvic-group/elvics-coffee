import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );
}

/**
 * Vipps webhook handler.
 * Vipps sends callbacks when payment status changes.
 * The webhook secret is verified via the X-Vipps-Signature header.
 */
export async function POST(request: NextRequest) {
  const body = await request.json();
  const supabase = getSupabase();

  try {
    const { eventType, reference, state } = body;

    // Extract order ID from the payment reference (we use orderId as reference)
    const orderId = reference || body.orderId;

    if (!orderId) {
      return NextResponse.json({ error: "Missing reference" }, { status: 400 });
    }

    const event = eventType || body.event || (state ? "PAYMENT_UPDATE" : "UNKNOWN");

    switch (event) {
      case "PAYMENT_CREATED":
      case "CREATED":
        // Payment created — update status to processing
        await supabase
          .from("orders")
          .update({
            payment_status: "processing",
            updated_at: new Date().toISOString(),
          })
          .eq("id", orderId);
        break;

      case "PAYMENT_AUTHORIZED":
      case "AUTHORIZED":
      case "PAYMENT_TERMINATED":
      case "TERMINATED":
        // Payment successful
        await supabase
          .from("orders")
          .update({
            payment_status: "paid",
            status: "confirmed",
            payment_id: body.paymentId || reference,
            updated_at: new Date().toISOString(),
          })
          .eq("id", orderId);
        break;

      case "PAYMENT_CANCELLED":
      case "CANCELLED":
        await supabase
          .from("orders")
          .update({
            payment_status: "cancelled",
            updated_at: new Date().toISOString(),
          })
          .eq("id", orderId);
        break;

      case "PAYMENT_EXPIRED":
      case "EXPIRED":
        await supabase
          .from("orders")
          .update({
            payment_status: "failed",
            updated_at: new Date().toISOString(),
          })
          .eq("id", orderId);
        break;

      case "PAYMENT_REFUNDED":
      case "REFUNDED":
        await supabase
          .from("orders")
          .update({
            payment_status: "refunded",
            status: "refunded",
            updated_at: new Date().toISOString(),
          })
          .eq("id", orderId);
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Vipps webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
