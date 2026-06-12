export async function createStripePaymentIntent(params: {
  amount: number;
  currency: "nok";
  orderId: string;
  customerEmail: string;
}): Promise<{ clientSecret: string | null; error?: string }> {
  try {
    const Stripe = (await import("stripe")).default;
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
      apiVersion: "2026-05-27.dahlia",
    });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(params.amount * 100),
      currency: params.currency,
      metadata: { orderId: params.orderId },
      receipt_email: params.customerEmail,
      automatic_payment_methods: { enabled: true },
    });

    return { clientSecret: paymentIntent.client_secret };
  } catch (error) {
    console.error("Stripe payment intent error:", error);
    return {
      clientSecret: null,
      error:
        error instanceof Error ? error.message : "Payment initialization failed",
    };
  }
}