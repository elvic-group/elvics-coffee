"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Clock, Coffee, HelpCircle, Smartphone } from "lucide-react";

function PaymentPendingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") || "—";
  const amount = searchParams.get("amount") || "—";
  const provider = searchParams.get("provider") || "—";

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-espresso-950 via-espresso-900 to-espresso-950 px-4">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-warning/20 ring-4 ring-warning/30">
          <Clock className="h-12 w-12 text-warning animate-pulse" />
        </div>

        <div className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
          <h1 className="text-3xl font-bold text-white">Payment Pending</h1>
          <p className="mt-2 text-amber-100/60">Waiting for payment confirmation.</p>
        </div>

        <div className="mt-8 animate-fade-in-up rounded-2xl border border-warning/20 bg-white/5 p-6 backdrop-blur-sm" style={{ animationDelay: "0.4s" }}>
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
              <span className="text-sm text-amber-100/50">Payment Method</span>
              <span className="text-sm font-semibold text-amber-100 capitalize">{provider}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-amber-100/50">Status</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-warning/20 px-3 py-0.5 text-xs font-semibold text-warning animate-pulse">
                <Clock className="h-3 w-3" /> Pending
              </span>
            </div>
          </div>

          {provider === "pawapay" && (
            <div className="mt-4 rounded-xl border border-amber-500/10 bg-amber-500/5 p-4 text-left">
              <div className="flex items-start gap-2">
                <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <p className="text-sm font-medium text-amber-300">Mobile Money Payment</p>
                  <p className="mt-1 text-xs text-amber-100/60">
                    A payment request has been sent to your phone. Please check your phone and enter your PIN to complete the payment.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3 animate-fade-in-up" style={{ animationDelay: "0.6s" }}>
          <button
            onClick={() => router.push(`/order/${orderId}`)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-8 py-4 text-base font-bold text-espresso-900 shadow-lg shadow-amber-500/25 transition-all hover:bg-amber-400"
          >
            Check Order Status
          </button>
          <button
            onClick={() => router.push("/")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-500/30 bg-white/5 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition-all hover:border-amber-500/50 hover:bg-white/10"
          >
            <Coffee className="h-5 w-5" />
            Back to Menu
          </button>
        </div>

        <p className="mt-6 text-xs text-amber-100/30 animate-fade-in-up" style={{ animationDelay: "0.8s" }}>
          This page will update when payment is confirmed.
        </p>
      </div>
    </div>
  );
}

export default function PaymentPendingPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-espresso-950">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
      </div>
    }>
      <PaymentPendingContent />
    </Suspense>
  );
}
