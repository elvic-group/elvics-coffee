"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, SignInButton } from "@clerk/nextjs";
import { ArrowLeft, CreditCard, Wallet, Smartphone, Shield } from "lucide-react";
import { useAppStore } from "@/lib/store";
import {
  getCountryConfig,
  formatPrice,
  getPaymentMethodLabel,
  type PaymentMethod,
} from "@/lib/country-config";
import { cn } from "@/lib/utils";

export default function CheckoutPage() {
  const router = useRouter();
  const { isSignedIn, user } = useUser();
  const cart = useAppStore((s) => s.cart);
  const cartTotal = useAppStore((s) => s.cartTotal);
  const clearCart = useAppStore((s) => s.clearCart);
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const selectedPaymentMethod = useAppStore((s) => s.selectedPaymentMethod);
  const setSelectedPaymentMethod = useAppStore((s) => s.setSelectedPaymentMethod);
  const selectedBaristaId = useAppStore((s) => s.selectedBaristaId);

  const countryConfig = getCountryConfig(selectedCountry);
  const [processing, setProcessing] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);

  const taxAmount = cartTotal() * countryConfig.taxRate;
  const grandTotal = cartTotal() + taxAmount;

  const PAYMENT_ICONS: Record<PaymentMethod, React.ReactNode> = {
    pawapay: <Smartphone className="h-5 w-5" />,
    stripe: <CreditCard className="h-5 w-5" />,
    vipps: <Wallet className="h-5 w-5" />,
  };

  async function handlePlaceOrder() {
    if (!selectedPaymentMethod) {
      setError("Please select a payment method");
      return;
    }
    if (cart.length === 0) {
      setError("Your cart is empty");
      return;
    }
    setProcessing(true);
    setError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          totalAmount: grandTotal,
          country: selectedCountry,
          currency: selectedCountry === "CD" ? "CDF" : "NOK",
          paymentMethod: selectedPaymentMethod,
          baristaId: selectedBaristaId,
          phoneNumber: phoneNumber || undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to create order");
      }

      setOrderId(result.orderId);

      // Handle redirect-based payments
      if (result.redirectUrl) {
        clearCart();
        window.location.href = result.redirectUrl;
        return;
      }

      // Handle Pawapay (wait for mobile money confirmation)
      if (selectedPaymentMethod === "pawapay" && result.depositId) {
        clearCart();
        router.push(`/order/${result.orderId}?depositId=${result.depositId}`);
        return;
      }

      clearCart();
      router.push(`/order/${result.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setProcessing(false);
    }
  }

  if (cart.length === 0 && !orderId) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4">
        <span className="text-5xl">🛒</span>
        <h1 className="mt-4 text-xl font-bold text-[#3B2314]">Empty Cart</h1>
        <p className="mt-1 text-sm text-stone-500">Your cart is empty</p>
        <button
          onClick={() => router.push("/")}
          className="mt-6 rounded-2xl bg-[#6F4E37] px-6 py-3 font-semibold text-white"
        >
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FEFCF9] pb-safe">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-[#3B2314] px-4 py-3 text-white safe-top">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="rounded-full p-1">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-bold">Checkout</h1>
        </div>
      </div>

      <div className="px-4 py-4">
        {/* Order Summary */}
        <div className="rounded-2xl border border-amber-100 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-bold text-[#3B2314]">Order Summary</h2>
          {cart.map((item) => (
            <div key={item.menuItemId} className="mb-2 flex justify-between text-sm">
              <span className="text-stone-600">
                {item.quantity}x {item.name}
              </span>
              <span className="font-medium text-[#3B2314]">
                {formatPrice(item.unitPrice * item.quantity, selectedCountry)}
              </span>
            </div>
          ))}
          <hr className="my-2 border-amber-100" />
          <div className="flex justify-between text-sm text-stone-500">
            <span>Tax ({(countryConfig.taxRate * 100).toFixed(0)}%)</span>
            <span>{formatPrice(taxAmount, selectedCountry)}</span>
          </div>
          <div className="mt-2 flex justify-between text-lg font-bold text-[#3B2314]">
            <span>Total</span>
            <span>{formatPrice(grandTotal, selectedCountry)}</span>
          </div>
        </div>

        {/* Payment Method Selection */}
        <div className="mt-4">
          <h2 className="mb-3 text-sm font-bold text-[#3B2314]">
            Payment Method
          </h2>
          <div className="space-y-2">
            {countryConfig.paymentMethods.map((method) => (
              <button
                key={method}
                onClick={() => setSelectedPaymentMethod(method)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-all",
                  selectedPaymentMethod === method
                    ? "border-[#6F4E37] bg-amber-50 shadow-sm ring-2 ring-[#6F4E37]/20"
                    : "border-amber-100 bg-white hover:border-amber-300",
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full",
                    selectedPaymentMethod === method
                      ? "bg-[#6F4E37] text-white"
                      : "bg-amber-100 text-amber-700",
                  )}
                >
                  {PAYMENT_ICONS[method]}
                </div>
                <span className="flex-1 text-sm font-semibold text-[#3B2314]">
                  {getPaymentMethodLabel(method)}
                </span>
                <div
                  className={cn(
                    "h-5 w-5 rounded-full border-2",
                    selectedPaymentMethod === method
                      ? "border-[#6F4E37] bg-[#6F4E37]"
                      : "border-stone-300",
                  )}
                >
                  {selectedPaymentMethod === method && (
                    <div className="flex h-full items-center justify-center">
                      <div className="h-2 w-2 rounded-full bg-white" />
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Phone Number Input (for Pawapay / Vipps) */}
        {selectedPaymentMethod && selectedPaymentMethod !== "stripe" && (
          <div className="mt-4">
            <label className="mb-1 block text-sm font-bold text-[#3B2314]">
              Phone Number
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder={selectedCountry === "CD" ? "+243 99xxxxxxxx" : "+47 9xxxxxxxx"}
              className="w-full rounded-xl border border-amber-200 bg-white px-4 py-3 text-sm focus:border-[#6F4E37] focus:outline-none focus:ring-2 focus:ring-[#6F4E37]/20"
            />
          </div>
        )}

        {/* Auth Gate */}
        {!isSignedIn ? (
          <div className="mt-4 rounded-2xl border border-amber-100 bg-white p-4 text-center shadow-sm">
            <Shield className="mx-auto h-8 w-8 text-amber-400" />
            <p className="mt-2 text-sm text-stone-600">
              Sign in to complete your order
            </p>
            <SignInButton mode="modal">
              <button className="mt-3 w-full rounded-2xl bg-[#6F4E37] py-3 font-bold text-white">
                Sign In to Order
              </button>
            </SignInButton>
          </div>
        ) : (
          <>
            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              onClick={handlePlaceOrder}
              disabled={processing || !selectedPaymentMethod}
              className="mt-4 w-full rounded-2xl bg-[#6F4E37] py-3.5 text-base font-bold text-white shadow-lg transition-all hover:bg-[#5A3D2C] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {processing ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Processing...
                </span>
              ) : (
                `Pay ${formatPrice(grandTotal, selectedCountry)}`
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}