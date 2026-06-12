import type {
  PaymentProvider,
  PaymentProviderKey,
  CreatePaymentInput,
  CreatePaymentResult,
  VerifyPaymentResult,
  RefundResult,
} from "./types";

/**
 * Payment Router — resolves the correct payment provider based on country code.
 * This is the central adapter that prevents hardcoding Stripe everywhere.
 */
export function getAvailablePaymentProviders(countryCode: string): PaymentProviderKey[] {
  if (countryCode === "NO" || countryCode === "Norway") {
    return ["stripe", "vipps"];
  }
  if (countryCode === "CD" || countryCode === "COD" || countryCode === "DR Congo") {
    return ["pawapay"];
  }
  return [];
}

export function getDefaultPaymentProvider(countryCode: string): PaymentProviderKey | null {
  const providers = getAvailablePaymentProviders(countryCode);
  return providers.length > 0 ? providers[0] : null;
}

export class PaymentRouter {
  private providers: Map<PaymentProviderKey, PaymentProvider> = new Map();

  register(provider: PaymentProvider): void {
    this.providers.set(provider.key, provider);
  }

  getProvider(key: PaymentProviderKey): PaymentProvider {
    const provider = this.providers.get(key);
    if (!provider) {
      throw new Error(`Payment provider "${key}" is not registered`);
    }
    return provider;
  }

  async createPayment(key: PaymentProviderKey, input: CreatePaymentInput): Promise<CreatePaymentResult> {
    return this.getProvider(key).createPayment(input);
  }

  async verifyPayment(key: PaymentProviderKey, reference: string): Promise<VerifyPaymentResult> {
    return this.getProvider(key).verifyPayment(reference);
  }

  async refundPayment(key: PaymentProviderKey, reference: string, amount?: number): Promise<RefundResult> {
    return this.getProvider(key).refundPayment(reference, amount);
  }
}

// Singleton
let _router: PaymentRouter | null = null;

export function getPaymentRouter(): PaymentRouter {
  if (!_router) {
    _router = new PaymentRouter();
  }
  return _router;
}
