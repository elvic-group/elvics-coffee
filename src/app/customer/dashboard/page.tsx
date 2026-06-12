"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useAuth } from "@clerk/nextjs";
import {
  Coffee,
  ArrowLeft,
  LogOut,
  Clock,
  CheckCircle,
  ShoppingBag,
  MapPin,
  User,
  Settings,
  Clock3,
  XCircle,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatPrice } from "@/lib/country-config";
import type { CountryCode } from "@/lib/country-config";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default function CustomerDashboardPage() {
  const router = useRouter();
  const { user, isSignedIn } = useUser();
  const { signOut } = useAuth();
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const [activeTab, setActiveTab] = useState<string>("active");

  const activeOrders = [
    { id: "#ORD-1042", items: "Cappuccino, Espresso", status: "preparing", time: "2 min ago", total: selectedCountry === "NO" ? 285 : 1950, barista: "Maria" },
    { id: "#ORD-1040", items: "Latte", status: "ready", time: "8 min ago", total: selectedCountry === "NO" ? 195 : 1300, barista: "Thomas" },
  ];

  const pastOrders = [
    { id: "#ORD-1020", items: "Americano", status: "completed", time: "Yesterday", total: selectedCountry === "NO" ? 125 : 850 },
    { id: "#ORD-1015", items: "2x Cappuccino", status: "completed", time: "2 days ago", total: selectedCountry === "NO" ? 270 : 1800 },
    { id: "#ORD-1010", items: "Mocha, Croissant", status: "cancelled", time: "3 days ago", total: selectedCountry === "NO" ? 180 : 1200 },
  ];

  const statusColors: Record<string, string> = {
    preparing: "bg-amber-100 text-amber-800 border-amber-200",
    ready: "bg-green-100 text-green-800 border-green-200",
    completed: "bg-blue-100 text-blue-800 border-blue-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
  };

  const statusIcons: Record<string, React.ReactNode> = {
    preparing: <Clock3 className="h-4 w-4" />,
    ready: <CheckCircle className="h-4 w-4" />,
    completed: <CheckCircle className="h-4 w-4" />,
    cancelled: <XCircle className="h-4 w-4" />,
  };

  return (
    <div className="min-h-screen bg-[#FEFCF9] pb-safe">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-espresso-950 text-white safe-top">
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/")} className="rounded-lg p-1 text-amber-100/70 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span className="text-2xl">☕</span>
            <div>
              <h1 className="text-lg font-bold">My Orders</h1>
              <p className="text-xs text-amber-100/50">Welcome back{user?.firstName ? `, ${user.firstName}` : ""}!</p>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-1 rounded-full bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20"
          >
            <LogOut className="h-3 w-3" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-6">
        {/* Quick Actions */}
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <button
            onClick={() => router.push("/?order=1")}
            className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 shadow-sm transition hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-espresso-600 text-white">
              <Coffee className="h-5 w-5" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-espresso-900">Order Coffee</div>
              <div className="text-xs text-stone-500">Find a barista near you</div>
            </div>
          </button>
          <button className="flex items-center gap-3 rounded-2xl border border-amber-100 bg-white p-4 shadow-sm transition hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white">
              <Clock className="h-5 w-5" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-espresso-900">Order History</div>
              <div className="text-xs text-stone-500">View all past orders</div>
            </div>
          </button>
          <button className="flex items-center gap-3 rounded-2xl border border-amber-100 bg-white p-4 shadow-sm transition hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-white">
              <Settings className="h-5 w-5" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold text-espresso-900">Settings</div>
              <div className="text-xs text-stone-500">Profile & preferences</div>
            </div>
          </button>
        </div>

        {/* Order Tabs */}
        <div className="mb-4 flex gap-2 border-b border-amber-100">
          {[
            { key: "active", label: `Active (${activeOrders.length})` },
            { key: "past", label: `Past Orders (${pastOrders.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "rounded-t-xl px-5 py-3 text-sm font-semibold transition-all",
                activeTab === tab.key
                  ? "border-b-2 border-espresso-600 text-espresso-900 bg-white"
                  : "text-stone-400 hover:text-stone-600"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Orders */}
        {(activeTab === "active" ? activeOrders : []).length > 0 && (
          <div className="space-y-3">
            {(activeTab === "active" ? activeOrders : pastOrders).map((order) => (
              <button
                key={order.id}
                onClick={() => router.push(`/order/${order.id.replace("#", "")}`)}
                className="block w-full rounded-2xl border border-amber-100 bg-white p-4 shadow-card text-left transition hover:shadow-md"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="font-mono text-sm font-bold text-espresso-900">{order.id}</span>
                  <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize inline-flex items-center gap-1", statusColors[order.status])}>
                    {statusIcons[order.status]}
                    {order.status}
                  </span>
                </div>
                <p className="text-sm text-stone-700">{order.items}</p>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-espresso-900">
                      {typeof order.total === "number" ? formatPrice(order.total, selectedCountry) : order.total}
                    </span>
                    <span className="text-xs text-stone-400">{order.time}</span>
                  </div>
                  {order.status === "ready" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      <MapPin className="h-3 w-3" />
                      Ready for pickup!
                    </span>
                  )}
                </div>
                {"barista" in order && (
                  <p className="mt-1 text-xs text-stone-500">
                    Barista: {(order as typeof activeOrders[number] & { barista: string }).barista}
                  </p>
                )}
              </button>
            ))}
          </div>
        )}

        {activeTab === "active" && activeOrders.length === 0 && (
          <div className="py-16 text-center">
            <Coffee className="mx-auto h-12 w-12 text-amber-200" />
            <p className="mt-4 text-lg font-semibold text-espresso-900">No active orders</p>
            <p className="mt-1 text-sm text-stone-500">Place your first order to get started!</p>
            <button
              onClick={() => router.push("/?order=1")}
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-espresso-800 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:bg-espresso-700"
            >
              <Coffee className="h-4 w-4" />
              Browse Menu
            </button>
          </div>
        )}
      </div>
    </div>
  );
}