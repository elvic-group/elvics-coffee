"use server";

interface VippsAccessToken {
  access_token: string;
  expires_in: number;
  token_type: string;
}

interface VippsPaymentRequest {
  amount: {
    value: number; // in øre (NOK * 100)
    currency: "NOK";
  };
  paymentMethod: {
    type: "WALLET";
  };
  customer: {
    phoneNumber: string;
  };
  reference: string;
  userFlow: "WEB_REDIRECT";
  returnUrl: string;
  merchantSerialNumber: string;
  paymentDescription: string;
}

interface VippsPaymentResponse {
  url: string;
  reference: string;
}

const VIPPS_API_URL = process.env.VIPPS_API_URL || "https://apitest.vipps.no";
const VIPPS_CLIENT_ID = process.env.VIPPS_CLIENT_ID || "";
const VIPPS_CLIENT_SECRET = process.env.VIPPS_CLIENT_SECRET || "";
const VIPPS_MERCHANT_SERIAL = process.env.VIPPS_MERCHANT_SERIAL_NUMBER || "";
const VIPPS_SUBSCRIPTION_KEY = process.env.VIPPS_SUBSCRIPTION_KEY || "";

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getVippsAccessToken(): Promise<string> {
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

export async function initiateVippsPayment(params: {
  amount: number; // in NOK
  phoneNumber: string;
  orderId: string;
  returnUrl: string;
  description: string;
}): Promise<{ redirectUrl: string | null; error?: string }> {
  try {
    const token = await getVippsAccessToken();

    const body: VippsPaymentRequest = {
      amount: {
        value: Math.round(params.amount * 100),
        currency: "NOK",
      },
      paymentMethod: {
        type: "WALLET",
      },
      customer: {
        phoneNumber: params.phoneNumber.replace(/^\+/, ""),
      },
      reference: params.orderId,
      userFlow: "WEB_REDIRECT",
      returnUrl: params.returnUrl,
      merchantSerialNumber: VIPPS_MERCHANT_SERIAL,
      paymentDescription: params.description.substring(0, 45),
    };

    const requestId = crypto.randomUUID();
    const idempotencyKey = params.orderId;

    const response = await fetch(
      `${VIPPS_API_URL}/epayment/v1/payments`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "Ocp-Apim-Subscription-Key": VIPPS_SUBSCRIPTION_KEY,
          "Merchant-Serial-Number": VIPPS_MERCHANT_SERIAL,
          "Idempotency-Key": idempotencyKey,
          "X-Request-Id": requestId,
        },
        body: JSON.stringify(body),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("Vipps initiation error:", response.status, errorBody);
      return { redirectUrl: null, error: `Vipps payment failed: ${response.status}` };
    }

    const data: VippsPaymentResponse = await response.json();
    return { redirectUrl: data.url };
  } catch (error) {
    console.error("Vipps payment error:", error);
    return {
      redirectUrl: null,
      error: error instanceof Error ? error.message : "Vipps payment failed",
    };
  }
}

export async function getVippsPaymentDetails(reference: string): Promise<{
  status: string;
  amount?: number;
}> {
  try {
    const token = await getVippsAccessToken();

    const response = await fetch(
      `${VIPPS_API_URL}/epayment/v1/payments/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Ocp-Apim-Subscription-Key": VIPPS_SUBSCRIPTION_KEY,
          "Merchant-Serial-Number": VIPPS_MERCHANT_SERIAL,
        },
      },
    );

    if (!response.ok) {
      return { status: "UNKNOWN" };
    }

    const data = await response.json();
    return {
      status: data.state || "UNKNOWN",
      amount: data.amount?.value ? data.amount.value / 100 : undefined,
    };
  } catch {
    return { status: "UNKNOWN" };
  }
}