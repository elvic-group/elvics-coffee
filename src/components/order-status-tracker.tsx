"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Clock, CheckCircle, Coffee, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/country-config";
import type { Database } from "@/types/supabase";
import type { CountryCode } from "@/lib/country-config";

type Order = Database["public"]["Tables"]["orders"]["Row"];

const STATUS_STEPS: Record<string, { label: string; icon: React.ReactNode }> = {
  pending: { label: "Placed", icon: <Clock className="h-4 w-4" /> },
  confirmed: { label: "Confirmed", icon: <CheckCircle className="h-4 w-4" /> },
  preparing: { label: "Preparing", icon: <Coffee className="h-4 w-4" /> },
  ready: { label: "Ready", icon: <CheckCircle className="h-4 w-4" /> },
  delivered: { label: "Delivered", icon: <MapPin className="h-4 w-4" /> },
};

const STATUS_ORDER = ["pending", "confirmed", "preparing", "ready", "delivered"];

export function OrderStatusTracker() {
  const { user } = useUser();
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  const supabase = createClient();

  useEffect(() => {
    if (!user) return;

    async function fetchActiveOrder() {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: profile } = await (supabase as any)
        .from("profiles")
        .select("id")
        .eq("clerk_id", user?.id)
        .single();

      if (!profile) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase as any)
        .from("orders")
        .select("*")
        .eq("customer_id", profile.id)
        .in("status", ["pending", "confirmed", "preparing", "ready"])
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      setActiveOrder(data);
    }

    fetchActiveOrder();

    // Real-time subscription
    const channel = supabase
      .channel("order-updates")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
        },
        () => fetchActiveOrder(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  if (!activeOrder) return null;

  if (activeOrder.status === "delivered") return null;
  if (activeOrder.status === "cancelled") return null;

  const currentStep = STATUS_ORDER.indexOf(activeOrder.status);

  return (
    <div className="fixed bottom-24 left-4 right-4 z-30 animate-slide-up rounded-2xl border border-amber-200 bg-white p-4 shadow-xl">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-sm font-bold text-[#3B2314]">
          Your Order
        </h4>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
          {activeOrder.status.toUpperCase()}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-1 flex gap-1">
        {STATUS_ORDER.slice(0, -1).map((step, idx) => {
          const isComplete = idx <= currentStep;
          const isCurrent = idx === currentStep;
          return (
            <div
              key={step}
              className={`h-1.5 flex-1 rounded-full transition-all ${
                isComplete ? "bg-[#6F4E37]" : "bg-stone-200"
              } ${isCurrent ? "animate-pulse" : ""}`}
            />
          );
        })}
      </div>

      <p className="text-xs text-stone-500">
        {STATUS_STEPS[activeOrder.status]?.label || "Processing"}
        {" · "}
        {formatPrice(
          activeOrder.total_amount,
          activeOrder.country as CountryCode,
        )}
      </p>
    </div>
  );
}