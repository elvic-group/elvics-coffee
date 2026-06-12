import type { CountryCode } from "@/lib/country-config";

interface PawaPayRequest {
  amount: string;
  currency: string;
  country: string;
  correspondent: string;
  payer: {
    type: string;
    msisdn: string;
  };
  statementDescription: string;
  trackingId: string;
}

interface PawaPayResponse {
  depositId: string;
  status: "ACCEPTED" | "PENDING" | "SUCCESS" | "FAILED";
  failureReason?: string;
}

const PAWAPAY_BASE_URL = process.env.PAWAPAY_BASE_URL || "https://api.sandbox.pawapay.cloud";
const PAWAPAY_API_KEY = process.env.PAWAPAY_API_KEY || "";
const PAWAPAY_API_SECRET = process.env.PAWAPAY_API_SECRET || "";

function generateTrackingId(): string {
  return `elvic-${Date.now()}-${Math.random().toString(36).substring(2, 10)}`;
}

function getPawaPayCorrespondent(country: CountryCode): string {
  // In DRC, PawaPay supports Airtel Money and Orange Money
  return country === "CD" ? "AIRTEL_CD" : "AIRTEL_CD";
}

export async function initiatePawaPayPayment(params: {
  amount: number;
  phoneNumber: string;
  description: string;
  country: CountryCode;
}): Promise<{ depositId: string; status: string }> {
  const trackingId = generateTrackingId();

  const body: PawaPayRequest = {
    amount: params.amount.toFixed(2),
    currency: "CDF",
    country: "COD",
    correspondent: getPawaPayCorrespondent(params.country),
    payer: {
      type: "MSISDN",
      msisdn: params.phoneNumber.replace(/^\+|^00/, ""),
    },
    statementDescription: params.description.substring(0, 22),
    trackingId,
  };

  const auth = Buffer.from(`${PAWAPAY_API_KEY}:${PAWAPAY_API_SECRET}`).toString("base64");

  const response = await fetch(`${PAWAPAY_BASE_URL}/v1/deposits`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
      "Idempotency-Key": trackingId,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(`PawaPay error: ${response.status} - ${JSON.stringify(error)}`);
  }

  const data: PawaPayResponse = await response.json();

  return {
    depositId: data.depositId,
    status: data.status,
  };
}

export async function checkPawaPayStatus(depositId: string): Promise<{
  status: string;
  failureReason?: string;
}> {
  const auth = Buffer.from(`${PAWAPAY_API_KEY}:${PAWAPAY_API_SECRET}`).toString("base64");

  const response = await fetch(`${PAWAPAY_BASE_URL}/v1/deposits/${depositId}`, {
    headers: {
      Authorization: `Basic ${auth}`,
    },
  });

  if (!response.ok) {
    throw new Error(`PawaPay status check failed: ${response.status}`);
  }

  const data: PawaPayResponse = await response.json();
  return {
    status: data.status,
    failureReason: data.failureReason,
  };
}