import { getPaymentRouter } from "./payment-router";
import { StripeProvider } from "./stripe-provider";
import { VippsProvider } from "./vipps-provider";
import { PawaPayProvider } from "./pawapay-provider";

/**
 * Register all payment providers into the singleton PaymentRouter.
 * Call this once at app startup from your root layout or API handler.
 */
let _registered = false;

export function registerPaymentProviders(): void {
  if (_registered) return;
  _registered = true;

  const router = getPaymentRouter();

  if (process.env.STRIPE_SECRET_KEY) {
    router.register(new StripeProvider());
    console.log("✅ Stripe provider registered");
  }

  if (process.env.VIPPS_CLIENT_ID && process.env.VIPPS_CLIENT_SECRET) {
    router.register(new VippsProvider());
    console.log("✅ Vipps provider registered");
  }

  if (process.env.PAWAPAY_API_KEY) {
    router.register(new PawaPayProvider());
    console.log("✅ PawaPay provider registered");
  }
}
