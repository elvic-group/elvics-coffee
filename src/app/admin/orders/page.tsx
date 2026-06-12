"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Search,
  Filter,
  ShoppingBag,
  CheckCircle,
  Clock,
  XCircle,
  Coffee,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { COUNTRY_CONFIGS, formatPrice } from "@/lib/country-config";
import type { CountryCode } from "@/lib/country-config";
import { cn } from "@/lib/utils";

const COUNTRY_FLAGS: Record<CountryCode, string> = { CD: "🇨🇩", NO: "🇳🇴" };

const ORDERS = [
  { id: "#ORD-1042", customer: "Marie Hansen", items: "Cappuccino, Espresso", total: 285, currency: "NOK", country: "NO", provider: "vipps", status: "completed", time: "2 min ago" },
  { id: "#ORD-1041", customer: "Jean Mbala", items: "Latte, Croissant", total: 4000, currency: "CDF", country: "CD", provider: "pawapay", status: "preparing", time: "5 min ago" },
  { id: "#ORD-1040", customer: "Ola Nordmann", items: "Americano", total: 195, currency: "NOK", country: "NO", provider: "stripe", status: "pending", time: "8 min ago" },
  { id: "#ORD-1039", customer: "Kofi Adama", items: "2x Mocha", total: 5400, currency: "CDF", country: "CD", provider: "pawapay", status: "completed", time: "12 min ago" },
  { id: "#ORD-1038", customer: "Ingrid Larsen", items: "Chai Latte", total: 250, currency: "NOK", country: "NO", provider: "stripe", status: "cancelled", time: "15 min ago" },
  { id: "#ORD-1037", customer: "David Mbuyi", items: "Cold Brew, Pain Chocolat", total: 4300, currency: "CDF", country: "CD", provider: "pawapay", status: "ready", time: "18 min ago" },
  { id: "#ORD-1036", customer: "Anna Berg", items: "Caramel Macchiato", total: 360, currency: "NOK", country: "NO", provider: "vipps", status: "completed", time: "25 min ago" },
];

const statusColors: Record<string, string> = {
  completed: "bg-green-100 text-green-800",
  preparing: "bg-amber-100 text-amber-800",
  ready: "bg-blue-100 text-blue-800",
  pending: "bg-purple-100 text-purple-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function AdminOrdersPage() {
  const router = useRouter();
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const setSelectedCountry = useAppStore((s) => s.setSelectedCountry);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = ORDERS.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (search && !o.id.toLowerCase().includes(search.toLowerCase()) && !o.customer.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const statuses = ["all", "pending", "preparing", "ready", "completed", "cancelled"];

  return (
    <div className="min-h-screen bg-espresso-50 pb-24 lg:pb-6">
      <div className="sticky top-0 z-20 bg-espresso-950 text-white shadow-lg">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/admin/dashboard")} className="p-1 text-amber-100/70 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="font-bold">Orders</h1>
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Filters */}
        <div className="mb-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-stone-400" />
              <input
                placeholder="Search orders or customers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 text-sm outline-none"
              />
            </div>
            {(Object.keys(COUNTRY_CONFIGS) as CountryCode[]).map((code) => (
              <button
                key={code}
                onClick={() => setSelectedCountry(code)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                  selectedCountry === code
                    ? "border-espresso-600 bg-espresso-600 text-white"
                    : "border-amber-200 bg-white text-stone-600 hover:border-amber-400"
                )}
              >
                {COUNTRY_FLAGS[code]} {COUNTRY_CONFIGS[code].name}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition-all",
                  statusFilter === s
                    ? "border-espresso-600 bg-espresso-600 text-white"
                    : "border-amber-200 bg-white text-stone-600 hover:border-amber-400"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Table */}
        <div className="rounded-2xl border border-amber-100 bg-white shadow-card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-amber-50 text-left text-xs font-medium text-stone-400">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id} className="border-b border-amber-50 text-sm transition hover:bg-amber-50/50">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-espresso-900">{order.id}</td>
                  <td className="px-4 py-3 text-stone-700">{order.customer}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-espresso-900">
                      {formatPrice(order.total, order.country as CountryCode)}
                    </div>
                    <div className="text-[10px] text-stone-400">{order.items}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <span>{COUNTRY_FLAGS[order.country as CountryCode]}</span>
                      <span className="text-xs capitalize text-stone-500">{order.provider}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", statusColors[order.status])}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-stone-400">{order.time}</td>
                  <td className="px-4 py-3">
                    <button className="text-xs font-medium text-espresso-600 hover:text-espresso-800">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-amber-200" />
            <p className="mt-4 text-lg font-semibold text-espresso-900">No orders found</p>
            <p className="mt-1 text-sm text-stone-500">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}