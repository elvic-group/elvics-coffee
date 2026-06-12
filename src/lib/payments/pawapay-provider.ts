import type {
  PaymentProvider,
  PaymentProviderKey,
  CreatePaymentInput,
  CreatePaymentResult,
  VerifyPaymentResult,
  RefundResult,
} from "./types";

const PAWAPAY_BASE_URL = process.env.PAWAPAY_BASE_URL || "https://api.sandbox.pawapay.cloud";
const PAWAPAY_API_KEY = process.env.PAWAPAY_API_KEY || "";
const PAWAPAY_API_SECRET = process.env.PAWAPAY_API_SECRET || "";

function generateTrackingId(): string {
  return `elvic-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
}

function getAuthHeader(): string {
  return `Basic ${Buffer.from(`${PAWAPAY_API_KEY}:${PAWAPAY_API_SECRET}`).toString("base64")}`;
}

export class PawaPayProvider implements PaymentProvider {
  key: PaymentProviderKey = "pawapay";

  getSupportedCountries(): ("NO" | "CD")[] {
    return ["CD"];
  }

  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    try {
      if (!input.phoneNumber) {
        return { success: false, error: "Phone number required for PawaPay" };
      }

      const trackingId = generateTrackingId();

      const body = {
        amount: input.amount.toFixed(2),
        currency: "CDF",
        country: "COD",
        correspondent: "AIRTEL_CD",
        payer: {
          type: "MSISDN",
          msisdn: input.phoneNumber.replace(/^\+|^00/, ""),
        },
        statementDescription: (input.description || "Elvic's Coffee").substring(0, 22),
        trackingId,
      };

      const response = await fetch(`${PAWAPAY_BASE_URL}/v1/deposits`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: getAuthHeader(),
          "Idempotency-Key": trackingId,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        return { success: false, error: `PawaPay declined: ${response.status}` };
      }

      const data = await response.json() as {
        depositId: string;
        status: "ACCEPTED" | "PENDING" | "SUCCESS" | "FAILED";
      };

      return {
        success: data.status !== "FAILED",
        depositId: data.depositId,
        providerReference: data.depositId,
        status: data.status === "SUCCESS" ? "paid" : "pending",
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "PawaPay payment failed",
      };
    }
  }

  async verifyPayment(reference: string): Promise<VerifyPaymentResult> {
    try {
      const response = await fetch(`${PAWAPAY_BASE_URL}/v1/deposits/${reference}`, {
        headers: { Authorization: getAuthHeader() },
      });

      if (!response.ok) {
        return { status: "unknown" };
      }

      const data = await response.json() as {
        status: string;
        failureReason?: string;
      };

      const statusMap: Record<string, VerifyPaymentResult["status"]> = {
        ACCEPTED: "pending",
        PENDING: "pending",
        SUCCESS: "paid",
        FAILED: "failed",
        CANCELLED: "failed",
        EXPIRED: "failed",
      };

      return {
        status: statusMap[data.status] || "unknown",
        providerReference: reference,
      };
    } catch {
      return { status: "unknown" };
    }
  }

  async refundPayment(reference: string, amount?: number): Promise<RefundResult> {
    try {
      const response = await fetch(
        `${PAWAPAY_BASE_URL}/v1/deposits/${reference}/refund`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: getAuthHeader(),
          },
          body: JSON.stringify(amount ? { amount: amount.toFixed(2) } : {}),
        },
      );

      return {
        success: response.ok,
        refundId: response.ok ? `pawapay-refund-${reference}` : undefined,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "PawaPay refund failed",
      };
    }
  }
}
