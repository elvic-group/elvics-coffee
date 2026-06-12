"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search, CreditCard, Wallet, Smartphone, ArrowUpRight } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { COUNTRY_CONFIGS, formatPrice } from "@/lib/country-config";
import type { CountryCode } from "@/lib/country-config";
import { cn } from "@/lib/utils";

const COUNTRY_FLAGS: Record<CountryCode, string> = { CD: "🇨🇩", NO: "🇳🇴" };

const PAYMENTS = [
  { id: "PAY-1001", orderId: "#ORD-1042", provider: "vipps", country: "NO", amount: 285, currency: "NOK", status: "paid", time: "2 min ago" },
  { id: "PAY-1000", orderId: "#ORD-1041", provider: "pawapay", country: "CD", amount: 4000, currency: "CDF", status: "processing", time: "5 min ago" },
  { id: "PAY-0999", orderId: "#ORD-1040", provider: "stripe", country: "NO", amount: 195, currency: "NOK", status: "paid", time: "8 min ago" },
  { id: "PAY-0998", orderId: "#ORD-1039", provider: "pawapay", country: "CD", amount: 5400, currency: "CDF", status: "paid", time: "12 min ago" },
  { id: "PAY-0997", orderId: "#ORD-1038", provider: "stripe", country: "NO", amount: 250, currency: "NOK", status: "failed", time: "15 min ago" },
  { id: "PAY-0996", orderId: "#ORD-1037", provider: "pawapay", country: "CD", amount: 4300, currency: "CDF", status: "paid", time: "18 min ago" },
];

const providerIcons: Record<string, React.ReactNode> = {
  stripe: <CreditCard className="h-4 w-4" />,
  vipps: <Wallet className="h-4 w-4" />,
  pawapay: <Smartphone className="h-4 w-4" />,
};

const statusColors: Record<string, string> = {
  paid: "bg-green-100 text-green-800",
  processing: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-blue-100 text-blue-800",
};

export default function AdminPaymentsPage() {
  const router = useRouter();
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const setSelectedCountry = useAppStore((s) => s.setSelectedCountry);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = PAYMENTS.filter((p) => {
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (search && !p.id.toLowerCase().includes(search.toLowerCase()) && !p.orderId.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const statuses = ["all", "paid", "processing", "failed", "refunded"];

  return (
    <div className="min-h-screen bg-espresso-50 pb-24 lg:pb-6">
      <div className="sticky top-0 z-20 bg-espresso-950 text-white shadow-lg">
        <div className="flex h-14 items-center gap-3 px-4">
          <button onClick={() => router.push("/admin/dashboard")} className="p-1 text-amber-100/70 hover:text-white">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="font-bold">Payments</h1>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2 flex-1 max-w-sm">
              <Search className="h-4 w-4 text-stone-400" />
              <input
                placeholder="Search payments..."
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

        <div className="rounded-2xl border border-amber-100 bg-white shadow-card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-amber-50 text-left text-xs font-medium text-stone-400">
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-amber-50 text-sm transition hover:bg-amber-50/50">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-espresso-900">{p.id}</td>
                  <td className="px-4 py-3 text-espresso-700">{p.orderId}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {providerIcons[p.provider]}
                      <span className="capitalize">{p.provider}</span>
                      <span>{COUNTRY_FLAGS[p.country as CountryCode]}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-espresso-900">
                    {formatPrice(p.amount, p.country as CountryCode)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium capitalize", statusColors[p.status])}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-stone-400">{p.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <CreditCard className="mx-auto h-12 w-12 text-amber-200" />
            <p className="mt-4 text-lg font-semibold text-espresso-900">No payments found</p>
          </div>
        )}
      </div>
    </div>
  );
}