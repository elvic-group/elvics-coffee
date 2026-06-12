"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  CreditCard,
  Settings,
  TrendingUp,
  Coffee,
  MapPin,
  DollarSign,
  ArrowUpRight,
  ArrowLeft,
  LogOut,
  Globe,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { COUNTRY_CONFIGS } from "@/lib/country-config";
import type { CountryCode } from "@/lib/country-config";
import { cn } from "@/lib/utils";
import { MagicCard, BorderBeam } from "@/components/magic";

export const dynamic = "force-dynamic";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, isSignedIn } = useUser();
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const setSelectedCountry = useAppStore((s) => s.setSelectedCountry);
  const [activeTab, setActiveTab] = useState<string>("overview");

  const COUNTRY_FLAGS: Record<CountryCode, string> = {
    CD: "🇨🇩",
    NO: "🇳🇴",
  };

  const statCards = [
    { title: "Total Revenue", value: selectedCountry === "NO" ? "47,280 kr" : "312,500 FC", change: "+12.5%", icon: <DollarSign className="h-5 w-5" />, color: "bg-green-500" },
    { title: "Orders Today", value: "156", change: "+8.2%", icon: <ShoppingBag className="h-5 w-5" />, color: "bg-blue-500" },
    { title: "Active Baristas", value: "24", change: "+2", icon: <Users className="h-5 w-5" />, color: "bg-purple-500" },
    { title: "Avg Order Value", value: selectedCountry === "NO" ? "303 kr" : "2,003 FC", change: "+5.7%", icon: <TrendingUp className="h-5 w-5" />, color: "bg-amber-500" },
  ];

  const recentOrders = [
    { id: "#ORD-1042", customer: "Marie Hansen", amount: selectedCountry === "NO" ? "285 kr" : "1,950 FC", status: "completed", time: "2 min ago" },
    { id: "#ORD-1041", customer: "Jean Mbala", amount: selectedCountry === "NO" ? "420 kr" : "2,800 FC", status: "preparing", time: "5 min ago" },
    { id: "#ORD-1040", customer: "Ola Nordmann", amount: selectedCountry === "NO" ? "195 kr" : "1,300 FC", status: "pending", time: "8 min ago" },
    { id: "#ORD-1039", customer: "Kofi Adama", amount: selectedCountry === "NO" ? "360 kr" : "2,400 FC", status: "completed", time: "12 min ago" },
    { id: "#ORD-1038", customer: "Ingrid Larsen", amount: selectedCountry === "NO" ? "250 kr" : "1,700 FC", status: "cancelled", time: "15 min ago" },
  ];

  const paymentProviders = [
    { name: "Stripe", country: "NO", status: "active", txCount: 84 },
    { name: "Vipps", country: "NO", status: "active", txCount: 42 },
    { name: "PawaPay", country: "CD", status: "active", txCount: 30 },
  ];

  const tabs = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "products", label: "Products", icon: <Package className="h-4 w-4" /> },
    { id: "orders", label: "Orders", icon: <ShoppingBag className="h-4 w-4" /> },
    { id: "baristas", label: "Baristas", icon: <Users className="h-4 w-4" /> },
    { id: "payments", label: "Payments", icon: <CreditCard className="h-4 w-4" /> },
  ];

  const statusColors: Record<string, string> = {
    completed: "bg-green-100 text-green-800",
    preparing: "bg-amber-100 text-amber-800",
    pending: "bg-blue-100 text-blue-800",
    cancelled: "bg-red-100 text-red-800",
  };

  return (
    <div className="min-h-screen bg-espresso-50">
      {/* Top Nav */}
      <div className="sticky top-0 z-30 bg-espresso-950 shadow-lg">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/")} className="rounded-lg p-1 text-amber-100/70 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span className="text-2xl">☕</span>
            <div>
              <h1 className="text-lg font-bold text-white">Admin Dashboard</h1>
              <p className="text-xs text-amber-100/50">Elvic's Coffee Platform</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200 sm:flex">
              <Globe className="h-3.5 w-3.5" />
              {COUNTRY_CONFIGS[selectedCountry].name}
            </div>
            <button
              onClick={() => router.push("/")}
              className="flex items-center gap-1 rounded-full bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20"
            >
              <LogOut className="h-3 w-3" />
              Exit
            </button>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-amber-100 bg-white lg:block">
          <nav className="flex flex-col gap-1 p-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all",
                  activeTab === tab.id
                    ? "bg-espresso-100 text-espresso-900"
                    : "text-stone-600 hover:bg-amber-50"
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="border-t border-amber-100 p-4">
            <h4 className="mb-2 text-xs font-semibold uppercase text-stone-400">Country Filter</h4>
            {(Object.keys(COUNTRY_CONFIGS) as CountryCode[]).map((code) => (
              <button
                key={code}
                onClick={() => setSelectedCountry(code)}
                className={cn(
                  "mb-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-all",
                  selectedCountry === code
                    ? "bg-amber-100 text-amber-900"
                    : "text-stone-600 hover:bg-amber-50"
                )}
              >
                <span>{COUNTRY_FLAGS[code]}</span>
                {COUNTRY_CONFIGS[code].name}
              </button>
            ))}
          </div>
        </aside>

        {/* Mobile tabs */}
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-amber-200 bg-white safe-bottom lg:hidden">
          <div className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex flex-1 flex-col items-center gap-1 px-2 py-2 text-xs font-medium transition-all",
                  activeTab === tab.id ? "text-espresso-800" : "text-stone-400"
                )}
              >
                {tab.icon}
                <span className="text-[10px]">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 pb-24 lg:pb-6 sm:px-6 lg:px-8">
          {/* Country Selector */}
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-stone-600">Viewing:</span>
            {(Object.keys(COUNTRY_CONFIGS) as CountryCode[]).map((code) => (
              <button
                key={code}
                onClick={() => setSelectedCountry(code)}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all",
                  selectedCountry === code
                    ? "border-espresso-600 bg-espresso-600 text-white shadow-sm"
                    : "border-amber-200 bg-white text-stone-600 hover:border-amber-400"
                )}
              >
                <span>{COUNTRY_FLAGS[code]}</span>
                {COUNTRY_CONFIGS[code].name}
              </button>
            ))}
          </div>

          {/* Stat Cards with MagicCard */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat, idx) => (
              <MagicCard key={stat.title} className="p-5" spotlight>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-stone-500">{stat.title}</span>
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.color} text-white`}>
                    {stat.icon}
                  </div>
                </div>
                <div className="text-2xl font-bold text-espresso-900">{stat.value}</div>
                <div className="mt-1 flex items-center gap-1 text-xs font-medium text-green-600">
                  <ArrowUpRight className="h-3 w-3" />
                  {stat.change}
                </div>
              </MagicCard>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Recent Orders */}
            <MagicCard className="lg:col-span-2" spotlight>
              <div className="flex items-center justify-between border-b border-amber-50 p-5">
                <h3 className="text-sm font-bold text-espresso-900">Recent Orders</h3>
                <button className="text-xs font-medium text-espresso-600 hover:text-espresso-800">
                  View All →
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-amber-50 text-left text-xs font-medium text-stone-400">
                      <th className="px-5 py-3">Order</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Amount</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-amber-50 text-sm transition hover:bg-amber-50/50">
                        <td className="px-5 py-3 font-mono font-semibold text-espresso-900">{order.id}</td>
                        <td className="px-5 py-3 text-stone-700">{order.customer}</td>
                        <td className="px-5 py-3 font-semibold text-espresso-900">{order.amount}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusColors[order.status]}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-stone-400">{order.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </MagicCard>

            {/* Payment Providers & Quick Stats */}
            <div className="space-y-6">
              <MagicCard className="p-5" spotlight>
                <h3 className="mb-4 text-sm font-bold text-espresso-900">Payment Providers</h3>
                <div className="space-y-3">
                  {paymentProviders.map((pp) => (
                    <div key={pp.name} className="flex items-center justify-between rounded-xl border border-amber-50 bg-amber-50/30 p-3">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${pp.country === "NO" ? "bg-blue-100" : "bg-green-100"}`}>
                          <span className="text-sm">{COUNTRY_FLAGS[pp.country as CountryCode]}</span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-espresso-900">{pp.name}</div>
                          <div className="text-xs text-stone-500">{pp.txCount} transactions</div>
                        </div>
                      </div>
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 capitalize">
                        {pp.status}
                      </span>
                    </div>
                  ))}
                </div>
              </MagicCard>

              <MagicCard className="p-5" spotlight>
                <h3 className="mb-4 text-sm font-bold text-espresso-900">Revenue by Country</h3>
                <div className="space-y-4">
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-stone-600">🇳🇴 Norway</span>
                      <span className="font-semibold text-espresso-900">47,280 kr</span>
                    </div>
                    <div className="h-2 rounded-full bg-amber-100">
                      <div className="h-2 w-[65%] rounded-full bg-espresso-600" />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-stone-600">🇨🇩 DR Congo</span>
                      <span className="font-semibold text-espresso-900">312,500 FC</span>
                    </div>
                    <div className="h-2 rounded-full bg-amber-100">
                      <div className="h-2 w-[35%] rounded-full bg-caramel-600" />
                    </div>
                  </div>
                </div>
              </MagicCard>

              <div className="relative rounded-2xl border border-amber-100 bg-espresso-800 p-5 shadow-card text-white overflow-hidden">
                <BorderBeam colorFrom="#C9843E" colorTo="#6F4E37" duration={6} />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <Coffee className="h-4 w-4 text-amber-400" />
                    <span className="text-sm font-semibold">Quick Actions</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { label: "Add Product", icon: <Package className="h-3.5 w-3.5" />, href: "/admin/products" },
                      { label: "View All Orders", icon: <ShoppingBag className="h-3.5 w-3.5" />, href: "/admin/orders" },
                      { label: "Manage Baristas", icon: <Users className="h-3.5 w-3.5" />, href: "/admin/baristas" },
                    ].map((action) => (
                      <button
                        key={action.label}
                        onClick={() => router.push(action.href)}
                        className="flex w-full items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium hover:bg-white/20 transition"
                      >
                        {action.icon}
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}