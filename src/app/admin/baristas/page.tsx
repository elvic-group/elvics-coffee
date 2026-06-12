"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, MapPin, Circle, CircleDot, Users, Search } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { COUNTRY_CONFIGS } from "@/lib/country-config";
import type { CountryCode } from "@/lib/country-config";
import { cn } from "@/lib/utils";

const COUNTRY_FLAGS: Record<CountryCode, string> = { CD: "🇨🇩", NO: "🇳🇴" };

const BARISTAS = [
  { id: "1", name: "Maria Olsen", country: "NO", city: "Oslo", status: "active", orders: 84, rating: "4.9" },
  { id: "2", name: "Thomas Berg", country: "NO", city: "Oslo", status: "offline", orders: 52, rating: "4.7" },
  { id: "3", name: "Jean Mbala", country: "CD", city: "Kinshasa", status: "active", orders: 96, rating: "4.8" },
  { id: "4", name: "Kofi Adama", country: "CD", city: "Kinshasa", status: "active", orders: 71, rating: "4.6" },
  { id: "5", name: "Ingrid Larsen", country: "NO", city: "Bergen", status: "offline", orders: 38, rating: "4.9" },
];

export default function AdminBaristasPage() {
  const router = useRouter();
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const setSelectedCountry = useAppStore((s) => s.setSelectedCountry);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = BARISTAS.filter((b) => {
    if (statusFilter !== "all" && b.status !== statusFilter) return false;
    if (search && !b.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-espresso-50 pb-24 lg:pb-6">
      <div className="sticky top-0 z-20 bg-espresso-950 text-white shadow-lg">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/admin/dashboard")} className="p-1 text-amber-100/70 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="font-bold">Baristas</h1>
          </div>
          <button className="flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-2 text-xs font-bold text-espresso-900 hover:bg-amber-400">
            <Plus className="h-3.5 w-3.5" /> Add Barista
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="mb-4 flex flex-wrap gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2 flex-1 max-w-xs">
            <Search className="h-4 w-4 text-stone-400" />
            <input placeholder="Search baristas..." value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1 text-sm outline-none" />
          </div>
          {(Object.keys(COUNTRY_CONFIGS) as CountryCode[]).map((code) => (
            <button
              key={code}
              onClick={() => setSelectedCountry(code)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
                selectedCountry === code ? "border-espresso-600 bg-espresso-600 text-white" : "border-amber-200 bg-white text-stone-600 hover:border-amber-400"
              )}
            >
              {COUNTRY_FLAGS[code]} {COUNTRY_CONFIGS[code].name}
            </button>
          ))}
          {["all", "active", "offline"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition-all",
                statusFilter === s ? "border-espresso-600 bg-espresso-600 text-white" : "border-amber-200 bg-white text-stone-600 hover:border-amber-400"
              )}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((b) => (
            <div key={b.id} className="rounded-2xl border border-amber-100 bg-white p-4 shadow-card">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-2xl">☕</div>
                <div>
                  <h3 className="font-semibold text-espresso-900">{b.name}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-stone-500">
                    <span>{COUNTRY_FLAGS[b.country as CountryCode]}</span>
                    {b.city}
                  </div>
                </div>
              </div>
              <div className="mb-3 flex gap-3 text-xs">
                <div className="rounded-lg bg-amber-50 px-3 py-1.5">
                  <span className="text-stone-400">Orders </span>
                  <span className="font-bold text-espresso-900">{b.orders}</span>
                </div>
                <div className="rounded-lg bg-amber-50 px-3 py-1.5">
                  <span className="text-stone-400">⭐ </span>
                  <span className="font-bold text-espresso-900">{b.rating}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className={cn(
                  "flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
                  b.status === "active" ? "bg-green-100 text-green-800" : "bg-stone-100 text-stone-600"
                )}>
                  {b.status === "active" ? <CircleDot className="h-3 w-3" /> : <Circle className="h-3 w-3" />}
                  {b.status}
                </span>
                <button className="text-xs font-medium text-espresso-600 hover:text-espresso-800">Manage</button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <Users className="mx-auto h-12 w-12 text-amber-200" />
            <p className="mt-4 text-lg font-semibold text-espresso-900">No baristas found</p>
          </div>
        )}
      </div>
    </div>
  );
}