import type StripeType from "stripe";
import type {
  PaymentProvider,
  PaymentProviderKey,
  CreatePaymentInput,
  CreatePaymentResult,
  VerifyPaymentResult,
  RefundResult,
} from "./types";

export class StripeProvider implements PaymentProvider {
  key: PaymentProviderKey = "stripe";
  private _stripe: StripeType | null = null;

  private get stripe(): StripeType {
    if (!this._stripe) {
      const Stripe = require("stripe") as typeof StripeType;
      this._stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");
    }
    return this._stripe;
  }

  getSupportedCountries(): ("NO" | "CD")[] {
    return ["NO"];
  }

  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: Math.round(input.amount * 100),
        currency: "nok",
        metadata: { orderId: input.orderId },
        receipt_email: input.customerEmail,
        automatic_payment_methods: { enabled: true },
      });

      return {
        success: true,
        clientSecret: paymentIntent.client_secret || undefined,
        providerReference: paymentIntent.id,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Stripe payment failed",
      };
    }
  }

  async verifyPayment(reference: string): Promise<VerifyPaymentResult> {
    try {
      const intent = await this.stripe.paymentIntents.retrieve(reference);

      const statusMap: Record<string, VerifyPaymentResult["status"]> = {
        succeeded: "paid",
        processing: "pending",
        requires_payment_method: "pending",
        requires_confirmation: "pending",
        requires_action: "pending",
        canceled: "failed",
      };

      return {
        status: statusMap[intent.status] || "unknown",
        providerReference: intent.id,
        amount: intent.amount ? intent.amount / 100 : undefined,
      };
    } catch {
      return { status: "unknown" };
    }
  }

  async refundPayment(
    reference: string,
    amount?: number,
  ): Promise<RefundResult> {
    try {
      const refund = await this.stripe.refunds.create({
        payment_intent: reference,
        ...(amount ? { amount: Math.round(amount * 100) } : {}),
      });

      return {
        success: refund.status === "succeeded",
        refundId: refund.id,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Refund failed",
      };
    }
  }
}
