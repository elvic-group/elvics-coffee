export type PaymentProviderKey = "stripe" | "vipps" | "pawapay";

export interface CreatePaymentInput {
  amount: number;
  currency: "NOK" | "CDF";
  countryCode: "NO" | "CD";
  orderId: string;
  customerEmail?: string;
  phoneNumber?: string;
  description?: string;
  returnUrl?: string;
}

export interface CreatePaymentResult {
  success: boolean;
  redirectUrl?: string;
  clientSecret?: string;
  depositId?: string;
  providerReference?: string;
  status?: "paid" | "pending" | "failed";
  error?: string;
}

export interface VerifyPaymentResult {
  status: "paid" | "pending" | "failed" | "expired" | "unknown";
  providerReference?: string;
  amount?: number;
  error?: string;
}

export interface RefundResult {
  success: boolean;
  refundId?: string;
  error?: string;
}

export interface PaymentProvider {
  key: PaymentProviderKey;
  createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult>;
  verifyPayment(reference: string): Promise<VerifyPaymentResult>;
  refundPayment(reference: string, amount?: number): Promise<RefundResult>;
  getSupportedCountries(): ("NO" | "CD")[];
}
