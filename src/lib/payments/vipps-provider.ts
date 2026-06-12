import type {
  PaymentProvider,
  PaymentProviderKey,
  CreatePaymentInput,
  CreatePaymentResult,
  VerifyPaymentResult,
  RefundResult,
} from "./types";

interface VippsAccessToken {
  access_token: string;
  expires_in: number;
  token_type: string;
}

interface VippsPaymentResponse {
  url: string;
  reference: string;
}

interface VippsPaymentDetail {
  state: string;
  amount?: { value: number; currency: string };
}

const VIPPS_API_URL = process.env.VIPPS_API_URL || "https://apitest.vipps.no";
const VIPPS_CLIENT_ID = process.env.VIPPS_CLIENT_ID || "";
const VIPPS_CLIENT_SECRET = process.env.VIPPS_CLIENT_SECRET || "";
const VIPPS_MERCHANT_SERIAL = process.env.VIPPS_MERCHANT_SERIAL_NUMBER || "";
const VIPPS_SUBSCRIPTION_KEY = process.env.VIPPS_SUBSCRIPTION_KEY || "";

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.token;
  }

  const auth = Buffer.from(`${VIPPS_CLIENT_ID}:${VIPPS_CLIENT_SECRET}`).toString("base64");

  const response = await fetch(`${VIPPS_API_URL}/accessToken/get`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${auth}`,
      "Ocp-Apim-Subscription-Key": VIPPS_SUBSCRIPTION_KEY,
      "Merchant-Serial-Number": VIPPS_MERCHANT_SERIAL,
    },
  });

  if (!response.ok) {
    throw new Error(`Vipps auth failed: ${response.status}`);
  }

  const data: VippsAccessToken = await response.json();
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };

  return data.access_token;
}

export class VippsProvider implements PaymentProvider {
  key: PaymentProviderKey = "vipps";

  getSupportedCountries(): ("NO" | "CD")[] {
    return ["NO"];
  }

  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    try {
      if (!input.phoneNumber) {
        return { success: false, error: "Phone number required for Vipps" };
      }

      const token = await getAccessToken();
      const returnUrl = input.returnUrl || `${process.env.NEXT_PUBLIC_APP_URL}/order/${input.orderId}`;

      const body = {
        amount: {
          value: Math.round(input.amount * 100),
          currency: "NOK",
        },
        paymentMethod: { type: "WALLET" },
        customer: {
          phoneNumber: input.phoneNumber.replace(/^\+/, ""),
        },
        reference: input.orderId,
        userFlow: "WEB_REDIRECT" as const,
        returnUrl,
        merchantSerialNumber: VIPPS_MERCHANT_SERIAL,
        paymentDescription: (input.description || "Elvic's Coffee").substring(0, 45),
      };

      const requestId = crypto.randomUUID();

      const response = await fetch(`${VIPPS_API_URL}/epayment/v1/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "Ocp-Apim-Subscription-Key": VIPPS_SUBSCRIPTION_KEY,
          "Merchant-Serial-Number": VIPPS_MERCHANT_SERIAL,
          "Idempotency-Key": input.orderId,
          "X-Request-Id": requestId,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        return { success: false, error: `Vipps declined: ${response.status}` };
      }

      const data: VippsPaymentResponse = await response.json();
      return {
        success: true,
        redirectUrl: data.url,
        providerReference: data.reference,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Vipps payment failed",
      };
    }
  }

  async verifyPayment(reference: string): Promise<VerifyPaymentResult> {
    try {
      const token = await getAccessToken();
      const response = await fetch(`${VIPPS_API_URL}/epayment/v1/payments/${reference}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Ocp-Apim-Subscription-Key": VIPPS_SUBSCRIPTION_KEY,
          "Merchant-Serial-Number": VIPPS_MERCHANT_SERIAL,
        },
      });

      if (!response.ok) {
        return { status: "unknown" };
      }

      const data: VippsPaymentDetail = await response.json();

      const statusMap: Record<string, VerifyPaymentResult["status"]> = {
        CREATED: "pending",
        AUTHORIZED: "paid",
        TERMINATED: "paid",
        CANCELLED: "failed",
        EXPIRED: "failed",
      };

      return {
        status: statusMap[data.state] || "unknown",
        providerReference: reference,
        amount: data.amount?.value ? data.amount.value / 100 : undefined,
      };
    } catch {
      return { status: "unknown" };
    }
  }

  async refundPayment(reference: string, amount?: number): Promise<RefundResult> {
    try {
      const token = await getAccessToken();

      const body: Record<string, unknown> = {
        merchantSerialNumber: VIPPS_MERCHANT_SERIAL,
      };

      if (amount) {
        body.amount = { value: Math.round(amount * 100), currency: "NOK" };
      }

      const response = await fetch(
        `${VIPPS_API_URL}/epayment/v1/payments/${reference}/refund`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "Ocp-Apim-Subscription-Key": VIPPS_SUBSCRIPTION_KEY,
            "Merchant-Serial-Number": VIPPS_MERCHANT_SERIAL,
          },
          body: JSON.stringify(body),
        },
      );

      return {
        success: response.ok,
        refundId: response.ok ? `vipps-refund-${reference}` : undefined,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Vipps refund failed",
      };
    }
  }
}
