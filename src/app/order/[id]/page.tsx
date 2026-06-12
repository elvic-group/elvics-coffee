"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Clock, Coffee, MapPin, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/country-config";
import type { Database } from "@/types/supabase";
import type { CountryCode } from "@/lib/country-config";

export const dynamic = "force-dynamic";

type Order = Database["public"]["Tables"]["orders"]["Row"];
type OrderItem = Database["public"]["Tables"]["order_items"]["Row"] & {
  menu_items?: { name: string } | null;
};

const STATUS_ORDER = ["pending", "confirmed", "preparing", "ready", "delivered"];

export default function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    async function fetchOrder() {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: orderData } = await (supabase as any)
        .from("orders")
        .select("*")
        .eq("id", id)
        .single();

      if (orderData) {
        setOrder(orderData);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: itemsData } = await (supabase as any)
          .from("order_items")
          .select("*, menu_items!inner(name)")
          .eq("order_id", orderData.id);

        setItems((itemsData || []) as unknown as OrderItem[]);
      }
      setLoading(false);
    }
    fetchOrder();

    const channel = supabase
      .channel(`order-${id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${id}`,
        },
        (payload) => {
          setOrder(payload.new as Order);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4">
        <span className="text-5xl">🔍</span>
        <h1 className="mt-4 text-xl font-bold text-[#3B2314]">Order Not Found</h1>
        <button
          onClick={() => router.push("/")}
          className="mt-6 rounded-2xl bg-[#6F4E37] px-6 py-3 font-semibold text-white"
        >
          Back to Menu
        </button>
      </div>
    );
  }

  const currentStep = STATUS_ORDER.indexOf(order.status);

  return (
    <div className="min-h-screen bg-[#FEFCF9] pb-safe">
      <div className="sticky top-0 z-30 bg-[#3B2314] px-4 py-3 text-white safe-top">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push("/")} className="rounded-full p-1">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-bold">
            {order.status === "delivered"
              ? "Enjoy Your Coffee! ☕"
              : "Order Status"}
          </h1>
        </div>
      </div>

      <div className="px-4 py-4">
        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-center text-lg font-bold text-[#3B2314]">
            {order.status === "pending" && "Order Placed ✨"}
            {order.status === "confirmed" && "Confirmed ✓"}
            {order.status === "preparing" && "Preparing Your Coffee ☕"}
            {order.status === "ready" && "Ready for Pickup! 🎉"}
            {order.status === "delivered" && "Delivered ✅"}
            {order.status === "cancelled" && "Order Cancelled"}
          </h2>

          <div className="flex items-center justify-between">
            {[
              { label: "Placed", icon: <Clock className="h-4 w-4" /> },
              { label: "Confirmed", icon: <CheckCircle className="h-4 w-4" /> },
              { label: "Preparing", icon: <Coffee className="h-4 w-4" /> },
              { label: "Ready", icon: <CheckCircle className="h-4 w-4" /> },
              { label: "Delivered", icon: <MapPin className="h-4 w-4" /> },
            ].map((step, idx) => {
              const isComplete = idx <= currentStep;
              const isCurrent = idx === currentStep;
              return (
                <div key={step.label} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-sm transition-all ${
                      isComplete
                        ? "bg-[#6F4E37] text-white"
                        : "bg-stone-100 text-stone-400"
                    } ${isCurrent ? "ring-4 ring-amber-300" : ""}`}
                  >
                    {step.icon}
                  </div>
                  <span
                    className={`text-[10px] font-medium ${
                      isComplete ? "text-[#6F4E37]" : "text-stone-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-amber-100 bg-white p-4 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-[#3B2314]">Order Details</h3>
          {items.map((item) => (
            <div key={item.id} className="mb-2 flex justify-between text-sm">
              <span className="text-stone-600">
                {item.quantity}x {item.menu_items?.name || "Item"}
              </span>
              <span className="font-medium text-[#3B2314]">
                {formatPrice(
                  item.unit_price * item.quantity,
                  order.country as CountryCode,
                )}
              </span>
            </div>
          ))}
          <hr className="my-2 border-amber-100" />
          <div className="flex justify-between text-lg font-bold text-[#3B2314]">
            <span>Total</span>
            <span>
              {formatPrice(order.total_amount, order.country as CountryCode)}
            </span>
          </div>
          <p className="mt-2 text-xs text-stone-400">
            Payment: {order.payment_method.toUpperCase()} ·{" "}
            {order.payment_status.toUpperCase()}
          </p>
        </div>

        {order.barista_id && (
          <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50 p-4">
            <p className="flex items-center gap-2 text-sm text-amber-800">
              <span className="text-xl">☕</span>
              Your barista is preparing your order!
            </p>
          </div>
        )}

        <button
          onClick={() => router.push("/")}
          className="mt-6 w-full rounded-2xl bg-[#6F4E37] py-3.5 text-base font-bold text-white shadow-lg transition-all hover:bg-[#5A3D2C]"
        >
          Order More Coffee
        </button>
      </div>
    </div>
  );
}