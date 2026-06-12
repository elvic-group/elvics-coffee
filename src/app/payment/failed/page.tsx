"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { XCircle, ArrowRight, Coffee, RefreshCw, HelpCircle } from "lucide-react";

function PaymentFailedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") || "—";
  const reason = searchParams.get("reason") || "Payment could not be processed";
  const provider = searchParams.get("provider") || "—";

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-espresso-950 via-espresso-900 to-espresso-950 px-4">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-500/20 ring-4 ring-red-500/30">
          <XCircle className="h-12 w-12 text-red-400 animate-fade-in-up" />
        </div>

        <div className="animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
          <h1 className="text-3xl font-bold text-white">Payment Failed</h1>
          <p className="mt-2 text-red-300/80">{reason}</p>
        </div>

        <div className="mt-8 animate-fade-in-up rounded-2xl border border-red-500/20 bg-white/5 p-6 backdrop-blur-sm" style={{ animationDelay: "0.4s" }}>
          <div className="space-y-4 text-left">
            <div className="flex justify-between">
              <span className="text-sm text-amber-100/50">Order ID</span>
              <span className="text-sm font-mono font-semibold text-amber-100">{orderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-amber-100/50">Payment Provider</span>
              <span className="text-sm font-semibold text-amber-100 capitalize">{provider}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-amber-100/50">Status</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-3 py-0.5 text-xs font-semibold text-red-300">
                <XCircle className="h-3 w-3" /> Failed
              </span>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-amber-500/10 bg-amber-500/5 p-4 text-left">
            <div className="flex items-start gap-2">
              <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <p className="text-sm font-medium text-amber-300">What could be wrong?</p>
                <ul className="mt-2 space-y-1 text-xs text-amber-100/60">
                  <li>• Insufficient funds in your account</li>
                  <li>• Card was declined by your bank</li>
                  <li>• Payment was interrupted or timed out</li>
                  <li>• Incorrect payment information entered</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 animate-fade-in-up" style={{ animationDelay: "0.6s" }}>
          <button
            onClick={() => router.push("/checkout")}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 px-8 py-4 text-base font-bold text-espresso-900 shadow-lg shadow-amber-500/25 transition-all hover:bg-amber-400"
          >
            <RefreshCw className="h-5 w-5" />
            Try Again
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
          Still having issues? <button className="underline hover:text-amber-300">Contact support</button>
        </p>
      </div>
    </div>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-espresso-950">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
      </div>
    }>
      <PaymentFailedContent />
    </Suspense>
  );
}
