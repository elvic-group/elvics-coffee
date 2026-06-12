"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useAuth } from "@clerk/nextjs";
import {
  Coffee,
  CheckCircle,
  XCircle,
  Clock,
  ArrowLeft,
  LogOut,
  QrCode,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/country-config";
import type { Database } from "@/types/supabase";
import type { CountryCode } from "@/lib/country-config";

export const dynamic = "force-dynamic";

type Order = Database["public"]["Tables"]["orders"]["Row"] & {
  order_items?: {
    id: string;
    quantity: number;
    menu_items?: { name: string } | null;
  }[];
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, isSignedIn, isLoaded } = useUser();
  const { signOut } = useAuth();
  const [activeOrders, setActiveOrders] = useState<Order[]>([]);
  const [completedOrders, setCompletedOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isBarista, setIsBarista] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      router.push("/");
      return;
    }
    fetchOrders();
  }, [isSignedIn, isLoaded]);

  async function fetchOrders() {
    if (!user) return;
    setLoading(true);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: profile } = await (supabase as any)
      .from("profiles")
      .select("id, role")
      .eq("clerk_id", user.id)
      .single();

    if (!profile) {
      setLoading(false);
      return;
    }

    setIsBarista(profile.role === "barista" || profile.role === "admin");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase as any)
      .from("orders")
      .select("*, order_items(*, menu_items(name))")
      .or(`barista_id.eq.${profile.id},barista_id.is.null`)
      .order("created_at", { ascending: false })
      .limit(50);

    const allOrders = (data || []) as Order[];
    setActiveOrders(
      allOrders.filter((o) =>
        ["pending", "confirmed", "preparing", "ready"].includes(o.status),
      ),
    );
    setCompletedOrders(
      allOrders.filter((o) => ["delivered", "cancelled"].includes(o.status)),
    );
    setLoading(false);
  }

  async function updateOrderStatus(orderId: string, newStatus: string) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from("orders").update({ status: newStatus }).eq("id", orderId);
    fetchOrders();
  }

  async function claimOrder(orderId: string) {
    if (!user) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: profile } = await (supabase as any)
      .from("profiles")
      .select("id")
      .eq("clerk_id", user.id)
      .single();

    if (!profile) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from("orders")
      .update({ barista_id: profile.id, status: "confirmed" })
      .eq("id", orderId);

    fetchOrders();
  }

  if (!isLoaded || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
      </div>
    );
  }

  if (!isSignedIn) return null;

  const getActionButton = (order: Order) => {
    if (!order.barista_id) {
      return (
        <button
          onClick={() => claimOrder(order.id)}
          className="flex items-center gap-1 rounded-xl bg-[#6F4E37] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#5A3D2C]"
        >
          <CheckCircle className="h-3 w-3" />
          Claim Order
        </button>
      );
    }

    switch (order.status) {
      case "confirmed":
        return (
          <button
            onClick={() => updateOrderStatus(order.id, "preparing")}
            className="flex items-center gap-1 rounded-xl bg-[#6F4E37] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#5A3D2C]"
          >
            <Coffee className="h-3 w-3" />
            Start Preparing
          </button>
        );
      case "preparing":
        return (
          <button
            onClick={() => updateOrderStatus(order.id, "ready")}
            className="flex items-center gap-1 rounded-xl bg-green-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-green-700"
          >
            <CheckCircle className="h-3 w-3" />
            Mark Ready
          </button>
        );
      case "ready":
        return (
          <button
            onClick={() => updateOrderStatus(order.id, "delivered")}
            className="flex items-center gap-1 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-700"
          >
            <QrCode className="h-3 w-3" />
            Mark Delivered
          </button>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FEFCF9] pb-safe">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-[#3B2314] px-4 py-3 text-white safe-top">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/")} className="rounded-full p-1">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold">
              {isBarista ? "Barista Dashboard" : "My Orders"}
            </h1>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-1 rounded-full bg-amber-600 px-3 py-1.5 text-xs font-medium transition hover:bg-amber-500"
          >
            <LogOut className="h-3 w-3" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="px-4 py-4">
        {/* Active Orders */}
        {activeOrders.length > 0 && (
          <div className="mb-6">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#3B2314]">
              <Clock className="h-5 w-5 text-amber-600" />
              Active Orders
            </h2>
            <div className="space-y-3">
              {activeOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-amber-100 bg-white p-4 shadow-sm"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-bold text-[#3B2314]">
                      {formatPrice(
                        order.total_amount,
                        order.country as CountryCode,
                      )}
                    </span>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                      {order.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="mb-2 text-xs text-stone-500">
                    {order.order_items?.map((item) => `${item.quantity}x ${item.menu_items?.name || "Item"}`).join(", ")}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-stone-400">
                      {new Date(order.created_at).toLocaleTimeString()}
                    </span>
                    {getActionButton(order)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Completed Orders */}
        {completedOrders.length > 0 && (
          <div>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#3B2314]">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Completed
            </h2>
            <div className="space-y-3">
              {completedOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-stone-100 bg-stone-50 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#3B2314]">
                      {formatPrice(
                        order.total_amount,
                        order.country as CountryCode,
                      )}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        order.status === "delivered"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {order.status === "delivered" ? (
                        <CheckCircle className="h-3 w-3" />
                      ) : (
                        <XCircle className="h-3 w-3" />
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeOrders.length === 0 && completedOrders.length === 0 && (
          <div className="py-20 text-center">
            <Coffee className="mx-auto h-12 w-12 text-amber-300" />
            <p className="mt-4 text-lg font-semibold text-[#3B2314]">
              {isBarista ? "No orders yet" : "No orders yet"}
            </p>
            <p className="mt-1 text-sm text-stone-500">
              {isBarista
                ? "Orders will appear here when customers place them"
                : "Place your first order to get started!"}
            </p>
            {!isBarista && (
              <button
                onClick={() => router.push("/")}
                className="mt-6 rounded-2xl bg-[#6F4E37] px-6 py-3 font-bold text-white"
              >
                Browse Menu
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}