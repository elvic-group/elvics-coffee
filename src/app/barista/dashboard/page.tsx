"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, useAuth } from "@clerk/nextjs";
import {
  Coffee,
  CheckCircle,
  XCircle,
  Clock,
  ArrowLeft,
  LogOut,
  MapPin,
  TrendingUp,
  DollarSign,
  Power,
  PowerOff,
  QrCode,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatPrice } from "@/lib/country-config";
import type { CountryCode } from "@/lib/country-config";
import { cn } from "@/lib/utils";
import { MagicCard, BorderBeam, ShimmerButton } from "@/components/magic";

export const dynamic = "force-dynamic";

export default function BaristaDashboardPage() {
  const router = useRouter();
  const { user, isSignedIn } = useUser();
  const { signOut } = useAuth();
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const [isOnline, setIsOnline] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("active");

  const todayStats = {
    orders: 12,
    revenue: selectedCountry === "NO" ? 3420 : 23400,
    completed: 9,
    active: 3,
  };

  const activeOrders = [
    { id: "#ORD-1042", item: "2x Cappuccino", status: "preparing", time: "2 min ago", total: selectedCountry === "NO" ? 285 : 1950 },
    { id: "#ORD-1041", item: "1x Latte, 1x Espresso", status: "ready", time: "5 min ago", total: selectedCountry === "NO" ? 420 : 2800 },
  ];

  const completedOrders = [
    { id: "#ORD-1030", item: "1x Americano", status: "completed", time: "10 min ago", total: selectedCountry === "NO" ? 125 : 850 },
    { id: "#ORD-1028", item: "3x Cappuccino", status: "completed", time: "25 min ago", total: selectedCountry === "NO" ? 375 : 2550 },
    { id: "#ORD-1025", item: "2x Mocha", status: "completed", time: "1h ago", total: selectedCountry === "NO" ? 270 : 1800 },
  ];

  const statusColors: Record<string, string> = {
    preparing: "bg-amber-100 text-amber-800 border-amber-200",
    ready: "bg-green-100 text-green-800 border-green-200",
    completed: "bg-blue-100 text-blue-800 border-blue-200",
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
              <h1 className="text-lg font-bold">Barista Dashboard</h1>
              <p className="text-xs text-amber-100/50">Today's orders & sales</p>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-1 rounded-full bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20"
          >
            <LogOut className="h-3 w-3" />
            Exit
          </button>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-6">
        {/* Status Toggle & Stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Online/Offline Toggle with BorderBeam */}
          <div className="relative">
            {isOnline && <BorderBeam colorFrom="#16A34A" colorTo="#22C55E" duration={4} size={150} />}
            <button
              onClick={() => setIsOnline(!isOnline)}
              className={cn(
                "relative flex w-full items-center gap-4 rounded-2xl border p-5 shadow-card transition-all overflow-hidden",
                isOnline
                  ? "border-green-200 bg-green-50"
                  : "border-stone-200 bg-stone-50"
              )}
            >
              <div className={cn(
                "flex h-14 w-14 items-center justify-center rounded-full transition-all",
                isOnline ? "bg-green-500 text-white" : "bg-stone-300 text-stone-500"
              )}>
                {isOnline ? <Power className="h-7 w-7" /> : <PowerOff className="h-7 w-7" />}
              </div>
              <div className="text-left">
                <div className="text-lg font-bold text-espresso-900">
                  {isOnline ? "Online" : "Offline"}
                </div>
                <div className="flex items-center gap-1 text-xs text-stone-500">
                  <div className={cn("h-2 w-2 rounded-full", isOnline ? "bg-green-500 animate-pulse" : "bg-stone-400")} />
                  {isOnline ? "Accepting orders" : "Not accepting orders"}
                </div>
              </div>
            </button>
          </div>

          {/* Stats with MagicCard */}
          {[
            { label: "Today's Orders", value: todayStats.orders, icon: <Coffee className="h-5 w-5" />, color: "bg-espresso-600" },
            { label: "Revenue", value: formatPrice(todayStats.revenue, selectedCountry), icon: <DollarSign className="h-5 w-5" />, color: "bg-green-600" },
            { label: "Completed", value: todayStats.completed, icon: <CheckCircle className="h-5 w-5" />, color: "bg-blue-600" },
          ].map((stat) => (
            <MagicCard key={stat.label} className="p-5" spotlight>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-stone-500">{stat.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.color} text-white`}>
                  {stat.icon}
                </div>
              </div>
              <div className="text-2xl font-bold text-espresso-900">{stat.value}</div>
            </MagicCard>
          ))}
        </div>

        {/* Location Status with MagicCard */}
        <MagicCard className="mb-6 p-4" spotlight>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-espresso-900">Current Location</div>
              <div className="text-xs text-stone-500">
                {selectedCountry === "NO" ? "Oslo, Grünerløkka" : "Kinshasa, Gombe"} · Updated 2 min ago
              </div>
            </div>
            <ShimmerButton
              onClick={() => {}}
              className="ml-auto rounded-full px-4 py-2 text-xs"
              shimmerColor="rgba(255,255,255,0.15)"
            >
              Update Location
            </ShimmerButton>
          </div>
        </MagicCard>

        {/* Order Tabs */}
        <div className="mb-4 flex gap-2 border-b border-amber-100">
          {[
            { key: "active", label: `Active (${activeOrders.length})` },
            { key: "completed", label: `Completed (${completedOrders.length})` },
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

        {/* Order Lists with MagicCard */}
        <div className="space-y-3">
          {(activeTab === "active" ? activeOrders : completedOrders).map((order) => (
            <MagicCard key={order.id} className="p-4" spotlight>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-sm font-bold text-espresso-900">{order.id}</span>
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize", statusColors[order.status])}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-sm text-stone-700">{order.item}</p>
                  <div className="mt-1 flex items-center gap-3">
                    <span className="text-lg font-bold text-espresso-900">
                      {typeof order.total === "number" ? formatPrice(order.total, selectedCountry) : order.total}
                    </span>
                    <span className="text-xs text-stone-400">{order.time}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {order.status === "preparing" && (
                    <>
                      <button className="rounded-xl bg-green-600 px-4 py-2 text-xs font-bold text-white hover:bg-green-700 transition">
                        <CheckCircle className="mr-1 inline-block h-3 w-3" />
                        Mark Ready
                      </button>
                      <button className="rounded-xl border border-red-200 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition">
                        <XCircle className="mr-1 inline-block h-3 w-3" />
                        Reject
                      </button>
                    </>
                  )}
                  {order.status === "ready" && (
                    <button className="rounded-xl bg-espresso-600 px-4 py-2 text-xs font-bold text-white hover:bg-espresso-700 transition">
                      <QrCode className="mr-1 inline-block h-3 w-3" />
                      Mark Complete
                    </button>
                  )}
                  {order.status === "completed" && (
                    <span className="rounded-xl bg-blue-50 px-4 py-2 text-xs font-medium text-blue-600">
                      ✓ Done
                    </span>
                  )}
                </div>
              </div>
            </MagicCard>
          ))}

          {(activeTab === "active" ? activeOrders : completedOrders).length === 0 && (
            <div className="py-16 text-center">
              <Coffee className="mx-auto h-12 w-12 text-amber-200" />
              <p className="mt-4 text-lg font-semibold text-espresso-900">
                {activeTab === "active" ? "No active orders" : "No completed orders yet"}
              </p>
              <p className="mt-1 text-sm text-stone-500">
                {activeTab === "active"
                  ? "Go online to start receiving orders from nearby customers."
                  : "Orders you complete will show up here."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}