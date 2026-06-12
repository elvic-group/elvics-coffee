"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Globe, Settings, Shield, Bell, CreditCard, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "general", label: "General", icon: <Settings className="h-4 w-4" /> },
  { id: "countries", label: "Countries", icon: <Globe className="h-4 w-4" /> },
  { id: "payments", label: "Payments", icon: <CreditCard className="h-4 w-4" /> },
  { id: "permissions", label: "Permissions", icon: <Shield className="h-4 w-4" /> },
];

export default function AdminSettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("general");

  return (
    <div className="min-h-screen bg-espresso-50 pb-24 lg:pb-6">
      <div className="sticky top-0 z-20 bg-espresso-950 text-white shadow-lg">
        <div className="flex h-14 items-center gap-3 px-4">
          <button onClick={() => router.push("/admin/dashboard")} className="p-1 text-amber-100/70 hover:text-white">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="font-bold">Platform Settings</h1>
        </div>
      </div>

      <div className="flex">
        <aside className="hidden w-56 shrink-0 border-r border-amber-100 bg-white p-4 lg:block">
          <nav className="flex flex-col gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all",
                  activeTab === tab.id
                    ? "bg-espresso-100 text-espresso-900"
                    : "text-stone-600 hover:bg-amber-50"
                )}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-4 sm:p-6">
          {activeTab === "general" && (
            <div className="animate-fade-in-up space-y-6">
              <h2 className="text-lg font-bold text-espresso-900">General Settings</h2>
              <div className="rounded-2xl border border-amber-100 bg-white p-6 shadow-card">
                <label className="mb-2 block text-sm font-medium text-espresso-900">Platform Name</label>
                <input
                  defaultValue="Elvic's Coffee"
                  className="w-full rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-sm focus:border-espresso-600 focus:outline-none focus:ring-2 focus:ring-espresso-600/20"
                />
              </div>
              <div className="rounded-2xl border border-amber-100 bg-white p-6 shadow-card">
                <label className="mb-2 block text-sm font-medium text-espresso-900">Default Currency</label>
                <select className="w-full rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-sm focus:border-espresso-600 focus:outline-none focus:ring-2 focus:ring-espresso-600/20">
                  <option>NOK - Norwegian Krone</option>
                  <option>CDF - Congolese Franc</option>
                </select>
              </div>
              <button className="rounded-2xl bg-espresso-800 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:bg-espresso-700">
                Save Changes
              </button>
            </div>
          )}

          {activeTab === "countries" && (
            <div className="animate-fade-in-up space-y-6">
              <h2 className="text-lg font-bold text-espresso-900">Countries & Cities</h2>
              <div className="space-y-4">
                <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-card">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="text-xl">🇳🇴</span>
                    <h3 className="font-bold text-espresso-900">Norway</h3>
                    <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">Active</span>
                  </div>
                  <p className="text-sm text-stone-600">Currency: NOK · Tax: 25% · Payments: Stripe, Vipps</p>
                </div>
                <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-card">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="text-xl">🇨🇩</span>
                    <h3 className="font-bold text-espresso-900">DR Congo</h3>
                    <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">Active</span>
                  </div>
                  <p className="text-sm text-stone-600">Currency: CDF · Tax: 16% · Payments: PawaPay</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "payments" && (
            <div className="animate-fade-in-up space-y-6">
              <h2 className="text-lg font-bold text-espresso-900">Payment Configuration</h2>
              <div className="space-y-4">
                {["Stripe", "Vipps", "PawaPay"].map((provider) => (
                  <div key={provider} className="rounded-2xl border border-amber-100 bg-white p-5 shadow-card">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-espresso-900">{provider}</h3>
                        <p className="text-xs text-stone-500">
                          {provider === "Stripe" ? "Card payments for Norway" :
                           provider === "Vipps" ? "Mobile payments for Norway" :
                           "Mobile money for DR Congo"}
                        </p>
                      </div>
                      <span className="rounded-full bg-green-100 px-3 py-0.5 text-xs font-medium text-green-800">Configured</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "permissions" && (
            <div className="animate-fade-in-up space-y-6">
              <h2 className="text-lg font-bold text-espresso-900">Role Permissions</h2>
              <div className="rounded-2xl border border-amber-100 bg-white shadow-card overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-amber-50 text-left text-xs font-medium text-stone-400">
                      <th className="px-4 py-3">Permission</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Barista</th>
                      <th className="px-4 py-3">Admin</th>
                      <th className="px-4 py-3">Super Admin</th>
                    </tr>
                  </thead>
                  <tbody>
                    {["View Orders", "Manage Products", "View Revenue", "Manage Baristas", "Platform Settings"].map((perm) => (
                      <tr key={perm} className="border-b border-amber-50">
                        <td className="px-4 py-3 font-medium text-espresso-900">{perm}</td>
                        <td className="px-4 py-3">{perm === "View Orders" ? "✓" : "—"}</td>
                        <td className="px-4 py-3">{["View Orders"].includes(perm) ? "✓" : "—"}</td>
                        <td className="px-4 py-3">{perm !== "Platform Settings" ? "✓" : "—"}</td>
                        <td className="px-4 py-3">✓</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}