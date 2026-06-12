"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  Coffee,
  MapPin,
  Package,
  Search,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatPrice } from "@/lib/country-config";
import type { CountryCode } from "@/lib/country-config";

const STATUS_STEPS = [
  { key: "created", label: "Placed", icon: <Clock className="h-5 w-5" /> },
  { key: "confirmed", label: "Confirmed", icon: <CheckCircle className="h-5 w-5" /> },
  { key: "preparing", label: "Preparing", icon: <Coffee className="h-5 w-5" /> },
  { key: "ready", label: "Ready", icon: <Package className="h-5 w-5" /> },
  { key: "completed", label: "Delivered", icon: <MapPin className="h-5 w-5" /> },
];

const STATUS_ORDER = ["created", "confirmed", "preparing", "ready", "completed"];

export default function TrackOrderPage() {
  const router = useRouter();
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const [orderId, setOrderId] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<{
    id: string;
    items: string;
    status: string;
    total: number;
    barista: string;
    time: string;
  } | null>(null);
  const [error, setError] = useState("");

  const demoOrder = {
    id: "#ORD-1042",
    items: "2x Cappuccino, 1x Croissant",
    status: "preparing",
    total: selectedCountry === "NO" ? 145 : 2000,
    barista: "Maria",
    time: "Ordered 8 min ago",
  };

  function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    const normalized = orderId.trim().toUpperCase().replace("#", "");
    if (!normalized) {
      setError("Please enter an order ID");
      return;
    }
    setError("");
    setTrackedOrder({ ...demoOrder, id: `#ORD-${normalized}` });
  }

  const currentStep = trackedOrder ? STATUS_ORDER.indexOf(trackedOrder.status) : 0;

  return (
    <div className="min-h-screen bg-[#FEFCF9] pb-safe">
      <div className="sticky top-0 z-30 bg-espresso-950 text-white safe-top">
        <div className="flex h-16 items-center gap-3 px-4">
          <button onClick={() => router.push("/")} className="rounded-lg p-1 text-amber-100/70 hover:text-white">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="text-2xl">☕</span>
          <h1 className="text-lg font-bold">Track Order</h1>
        </div>
      </div>

      <div className="mx-auto max-w-lg px-4 py-8">
        {/* Search */}
        <form onSubmit={handleTrack} className="mb-8 animate-fade-in-up">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={orderId}
                onChange={(e) => { setOrderId(e.target.value); setError(""); }}
                placeholder="Enter order ID (e.g. ORD-1042)"
                className="w-full rounded-2xl border border-amber-200 bg-white py-3 pl-10 pr-4 text-sm shadow-sm focus:border-espresso-600 focus:outline-none focus:ring-2 focus:ring-espresso-600/20"
              />
            </div>
            <button
              type="submit"
              className="rounded-2xl bg-espresso-800 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:bg-espresso-700"
            >
              Track
            </button>
          </div>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </form>

        {!trackedOrder && !error && (
          <div className="animate-fade-in-up py-16 text-center" style={{ animationDelay: "0.2s" }}>
            <Package className="mx-auto h-16 w-16 text-amber-200" />
            <h2 className="mt-4 text-xl font-bold text-espresso-900">Track Your Order</h2>
            <p className="mt-2 text-sm text-stone-500">
              Enter your order ID to see real-time updates from your barista.
            </p>
          </div>
        )}

        {trackedOrder && (
          <div className="space-y-6 animate-fade-in-up">
            {/* Status Timeline */}
            <div className="rounded-2xl border border-amber-100 bg-white p-6 shadow-card">
              <div className="mb-6 flex items-center justify-between">
                <span className="text-sm font-bold text-espresso-900">{trackedOrder.id}</span>
                <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-800 capitalize">
                  {trackedOrder.status}
                </span>
              </div>

              <div className="flex items-center justify-between">
                {STATUS_STEPS.map((step, idx) => {
                  const isComplete = idx <= currentStep;
                  const isCurrent = idx === currentStep;
                  return (
                    <div key={step.key} className="flex flex-1 flex-col items-center gap-2">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-full transition-all ${
                          isComplete
                            ? "bg-espresso-600 text-white shadow-md"
                            : "bg-stone-100 text-stone-400"
                        } ${isCurrent ? "ring-4 ring-amber-300 ring-offset-2" : ""}`}
                      >
                        {step.icon}
                      </div>
                      <span className={`text-[10px] font-medium ${isComplete ? "text-espresso-700" : "text-stone-400"}`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Order Details */}
            <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-card">
              <h3 className="mb-3 text-sm font-bold text-espresso-900">Order Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">Items</span>
                  <span className="font-medium text-espresso-900">{trackedOrder.items}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Total</span>
                  <span className="font-bold text-espresso-900">
                    {formatPrice(trackedOrder.total, selectedCountry)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Barista</span>
                  <span className="font-medium text-espresso-900">{trackedOrder.barista}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Time</span>
                  <span className="text-stone-600">{trackedOrder.time}</span>
                </div>
              </div>
            </div>

            {/* Barista Info */}
              <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
               <div className="flex items-center gap-3">
                 <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-200">
                   <Coffee className="h-5 w-5 text-amber-700" />
                 </div>
                <div>
                  <p className="text-sm font-semibold text-espresso-900">
                    {trackedOrder.status === "preparing" ? "Your barista is preparing your order" :
                     trackedOrder.status === "ready" ? "Your order is ready for pickup!" :
                     "Your barista will start soon"}
                  </p>
                  <p className="text-xs text-stone-500">Barista {trackedOrder.barista}</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => router.push("/")}
              className="w-full rounded-2xl bg-espresso-800 py-3.5 text-base font-bold text-white shadow-lg transition-all hover:bg-espresso-700"
            >
              Order More Coffee
            </button>
          </div>
        )}
      </div>
    </div>
  );
}