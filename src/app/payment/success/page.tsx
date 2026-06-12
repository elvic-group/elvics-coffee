"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, ArrowRight, Coffee, Download } from "lucide-react";

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") || "—";
  const amount = searchParams.get("amount") || "—";
  const provider = searchParams.get("provider") || "—";

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-espresso-950 via-espresso-900 to-espresso-950 px-4">
      <div className="w-full max-w-md text-center">
        {/* Animated success icon */}
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-500/20 ring-4 ring-green-500/30">
          <CheckCircle className="h-12 w-12 text-green-400 animate-fade-in-up" />
        </div>

        <div className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
          <h1 className="text-3xl font-bold text-white">Payment Successful!</h1>
          <p className="mt-2 text-amber-100/60">Your coffee is being prepared.</p>
        </div>

        <div className="mt-8 animate-fade-in-up rounded-2xl border border-amber-500/20 bg-white/5 p-6 backdrop-blur-sm" style={{ animationDelay: "0.4s" }}>
          <div className="space-y-4 text-left">
            <div className="flex justify-between">
              <span className="text-sm text-amber-100/50">Order ID</span>
              <span className="text-sm font-mono font-semibold text-amber-100">{orderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-amber-100/50">Amount</span>
              <span className="text-sm font-bold text-amber-400">{amount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-amber-100/50">Payment</span>
              <span className="text-sm font-semibold text-amber-100 capitalize">{provider}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-amber-100/50">Status</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-green-500/20 px-3 py-0.5 text-xs font-semibold text-green-300">
                <CheckCircle className="h-3 w-3" /> Paid
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 animate-fade-in-up" style={{ animationDelay: "0.6s" }}>
          <button
            onClick={() => router.push(`/order/${orderId}`)}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-8 py-4 text-base font-bold text-espresso-900 shadow-lg shadow-amber-500/25 transition-all hover:bg-amber-400"
          >
            Track Your Order
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </button>
          <button
            onClick={() => router.push("/")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-500/30 bg-white/5 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition-all hover:border-amber-500/50 hover:bg-white/10"
          >
            <Coffee className="h-5 w-5" />
            Order More Coffee
          </button>
        </div>

        <p className="mt-6 text-xs text-amber-100/30 animate-fade-in-up" style={{ animationDelay: "0.8s" }}>
          Need help? Contact support
        </p>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-espresso-950">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
      </div>
    }>
      <PaymentSuccessContent />
    </Suspense>
  );
}
