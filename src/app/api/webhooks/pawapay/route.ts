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
 * PawaPay webhook handler.
 * PawaPay sends callbacks to update deposit status.
 */
export async function POST(request: NextRequest) {
  const body = await request.json();
  const supabase = getSupabase();

  try {
    const { depositId, status, trackingId, failureReason } = body;

    // Find the order by deposit ID or tracking ID
    const queryField = depositId ? "payment_id" : null;
    const queryValue = depositId || trackingId;

    if (!queryValue) {
      return NextResponse.json({ error: "Missing deposit ID" }, { status: 400 });
    }

    const { data: order } = await supabase
      .from("orders")
      .select("id")
      .eq(queryField || "payment_id", queryValue)
      .maybeSingle();

    if (!order) {
      // Try with notes field containing tracking ID
      if (trackingId) {
        const { data: orderByTracking } = await supabase
          .from("orders")
          .select("id")
          .eq("notes", trackingId)
          .maybeSingle();

        if (!orderByTracking) {
          return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        await updateOrderStatus(supabase, orderByTracking.id, status, depositId);
      }
      return NextResponse.json({ received: true });
    }

    await updateOrderStatus(supabase, order.id, status, depositId);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("PawaPay webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

async function updateOrderStatus(
  supabase: ReturnType<typeof getSupabase>,
  orderId: string,
  status: string,
  depositId?: string,
) {
  const updateData: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (depositId) {
    updateData.payment_id = depositId;
  }

  switch (status) {
    case "SUCCESS":
      updateData.payment_status = "paid";
      updateData.status = "confirmed";
      break;
    case "FAILED":
    case "CANCELLED":
    case "EXPIRED":
      updateData.payment_status = "failed";
      break;
    case "PENDING":
    case "ACCEPTED":
      updateData.payment_status = "processing";
      break;
  }

  await supabase.from("orders").update(updateData).eq("id", orderId);
}
