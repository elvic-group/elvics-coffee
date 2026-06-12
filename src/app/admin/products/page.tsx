"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Package,
  Plus,
  Pencil,
  Trash2,
  Search,
  Globe,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { COUNTRY_CONFIGS, formatPrice } from "@/lib/country-config";
import type { CountryCode } from "@/lib/country-config";
import { cn } from "@/lib/utils";

const COUNTRY_FLAGS: Record<CountryCode, string> = { CD: "🇨🇩", NO: "🇳🇴" };

export default function AdminProductsPage() {
  const router = useRouter();
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const setSelectedCountry = useAppStore((s) => s.setSelectedCountry);

  const [products] = useState([
    { id: "1", name: "Espresso", category: "Hot Coffee", priceNO: 45, priceCD: 1500, available: true },
    { id: "2", name: "Cappuccino", category: "Hot Coffee", priceNO: 55, priceCD: 2500, available: true },
    { id: "3", name: "Latte", category: "Hot Coffee", priceNO: 58, priceCD: 2800, available: true },
    { id: "4", name: "Iced Latte", category: "Cold Coffee", priceNO: 60, priceCD: 3000, available: true },
    { id: "5", name: "Chai Latte", category: "Tea", priceNO: 52, priceCD: 2500, available: true },
    { id: "6", name: "Croissant", category: "Pastry", priceNO: 35, priceCD: 1200, available: false },
  ]);

  const getPrice = (p: typeof products[0]) => selectedCountry === "CD" ? p.priceCD : p.priceNO;

  return (
    <div className="min-h-screen bg-espresso-50 pb-24 lg:pb-6">
      <div className="sticky top-0 z-20 bg-espresso-950 text-white shadow-lg">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/admin/dashboard")} className="p-1 text-amber-100/70 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="font-bold">Products</h1>
          </div>
          <button className="flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-2 text-xs font-bold text-espresso-900 hover:bg-amber-400">
            <Plus className="h-3.5 w-3.5" /> Add Product
          </button>
        </div>
      </div>

      <div className="p-4">
        {/* Filters */}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2 flex-1 max-w-xs">
            <Search className="h-4 w-4 text-stone-400" />
            <input placeholder="Search products..." className="flex-1 text-sm outline-none" />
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

        {/* Product Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="rounded-2xl border border-amber-100 bg-white p-4 shadow-card">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-espresso-900">{p.name}</h3>
                  <p className="text-xs text-stone-500">{p.category}</p>
                </div>
                <span className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-medium",
                  p.available ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                )}>
                  {p.available ? "Available" : "Disabled"}
                </span>
              </div>
              <div className="mb-3 flex gap-4">
                <div className="text-sm">
                  <span className="text-stone-400">🇳🇴</span>{" "}
                  <span className="font-bold text-espresso-900">{formatPrice(p.priceNO, "NO")}</span>
                </div>
                <div className="text-sm">
                  <span className="text-stone-400">🇨🇩</span>{" "}
                  <span className="font-bold text-espresso-900">{formatPrice(p.priceCD, "CD")}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="flex items-center gap-1 rounded-lg border border-amber-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-amber-50">
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}