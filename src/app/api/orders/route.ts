import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { createStripePaymentIntent } from "@/lib/payments/stripe";
import { initiateVippsPayment } from "@/lib/payments/vipps";
import { initiatePawaPayPayment } from "@/lib/payments/pawapay";
import type { PaymentMethod, CountryCode } from "@/lib/country-config";

export const dynamic = "force-dynamic";

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
    process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder-key",
  );
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    const supabase = getSupabase();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      items,
      totalAmount,
      country,
      currency,
      paymentMethod,
      baristaId,
      phoneNumber,
    } = body as {
      items: { menuItemId: string; quantity: number; unitPrice: number }[];
      totalAmount: number;
      country: CountryCode;
      currency: "CDF" | "NOK";
      paymentMethod: PaymentMethod;
      baristaId?: string;
      phoneNumber?: string;
    };

    if (!items?.length || !totalAmount || !country || !paymentMethod) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Get or create user profile
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: existingProfile } = await (supabase as any)
      .from("profiles")
      .select("id")
      .eq("clerk_id", userId)
      .maybeSingle();

    let profileId: string;

    if (!existingProfile?.id) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: newProfile } = await (supabase as any)
        .from("profiles")
        .insert({ clerk_id: userId, role: "customer", country })
        .select("id")
        .single();

      if (!newProfile?.id) {
        return NextResponse.json(
          { error: "Failed to create profile" },
          { status: 500 },
        );
      }
      profileId = newProfile.id;
    } else {
      profileId = existingProfile.id;
    }

    // Create the order
    const orderDescription = `Elvic's Coffee - ${items.length} items`;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: order } = await (supabase as any)
      .from("orders")
      .insert({
        customer_id: profileId,
        barista_id: baristaId || null,
        status: "pending",
        country,
        currency,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        payment_status: "pending",
        notes: phoneNumber ? `Phone: ${phoneNumber}` : null,
      })
      .select("id")
      .single();

    if (!order?.id) {
      return NextResponse.json(
        { error: "Failed to create order" },
        { status: 500 },
      );
    }

    // Insert order items
    const orderItems = items.map((item) => ({
      order_id: order.id,
      menu_item_id: item.menuItemId,
      quantity: item.quantity,
      unit_price: item.unitPrice,
    }));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from("order_items").insert(orderItems);

    // Handle payment
    try {
      if (paymentMethod === "stripe") {
        const { clientSecret, error: stripeError } =
          await createStripePaymentIntent({
            amount: totalAmount,
            currency: "nok",
            orderId: order.id,
            customerEmail: "customer@elvics.coffee",
          });

        if (stripeError || !clientSecret) {
          return NextResponse.json(
            { error: stripeError || "Stripe payment failed" },
            { status: 500 },
          );
        }

        return NextResponse.json({
          orderId: order.id,
          redirectUrl: `/order/${order.id}?payment_intent_client_secret=${clientSecret}`,
        });
      }

      if (paymentMethod === "vipps") {
        if (!phoneNumber) {
          return NextResponse.json(
            { error: "Phone number required for Vipps" },
            { status: 400 },
          );
        }

        const baseUrl =
          process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
        const { redirectUrl, error: vippsError } = await initiateVippsPayment({
          amount: totalAmount,
          phoneNumber,
          orderId: order.id,
          returnUrl: `${baseUrl}/order/${order.id}`,
          description: orderDescription,
        });

        if (vippsError || !redirectUrl) {
          return NextResponse.json(
            { error: vippsError || "Vipps payment failed" },
            { status: 500 },
          );
        }

        return NextResponse.json({
          orderId: order.id,
          redirectUrl,
        });
      }

      if (paymentMethod === "pawapay") {
        if (!phoneNumber) {
          return NextResponse.json(
            { error: "Phone number required for PawaPay" },
            { status: 400 },
          );
        }

        const { depositId, status } = await initiatePawaPayPayment({
          amount: totalAmount,
          phoneNumber,
          description: orderDescription,
          country,
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (supabase as any)
          .from("orders")
          .update({
            payment_id: depositId,
            payment_status: status === "SUCCESS" ? "paid" : "pending",
          })
          .eq("id", order.id);

        return NextResponse.json({
          orderId: order.id,
          depositId,
        });
      }
    } catch (paymentError) {
      return NextResponse.json({
        orderId: order.id,
        error:
          paymentError instanceof Error
            ? paymentError.message
            : "Payment failed",
      });
    }

    return NextResponse.json({ orderId: order.id });
  } catch (error) {
    console.error("Order creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}