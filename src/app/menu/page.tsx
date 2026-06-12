"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  ArrowLeft,
  Coffee,
  ShoppingBag,
  MapPin,
  Plus,
  Minus,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { getCountryConfig, formatPrice, getPaymentMethodLabel, type PaymentMethod } from "@/lib/country-config";
import type { CountryCode } from "@/lib/country-config";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: "hot-coffee", label: "Hot Coffee", icon: "☕" },
  { id: "cold-coffee", label: "Cold Coffee", icon: "🧊" },
  { id: "tea", label: "Tea", icon: "🍵" },
  { id: "specialty", label: "Specialty", icon: "✨" },
  { id: "pastry", label: "Pastries", icon: "🥐" },
];

const MENU_ITEMS = [
  { id: "espresso", name: "Espresso", category: "hot-coffee", desc: "Rich and intense single shot", priceCD: 1500, priceNO: 45 },
  { id: "cappuccino", name: "Cappuccino", category: "hot-coffee", desc: "Espresso with steamed milk foam", priceCD: 2500, priceNO: 55 },
  { id: "latte", name: "Latte", category: "hot-coffee", desc: "Smooth espresso with creamy milk", priceCD: 2800, priceNO: 58 },
  { id: "americano", name: "Americano", category: "hot-coffee", desc: "Espresso with hot water", priceCD: 1800, priceNO: 42 },
  { id: "mocha", name: "Mocha", category: "hot-coffee", desc: "Chocolate espresso latte", priceCD: 3200, priceNO: 62 },
  { id: "iced-latte", name: "Iced Latte", category: "cold-coffee", desc: "Cold espresso with chilled milk", priceCD: 3000, priceNO: 60 },
  { id: "cold-brew", name: "Cold Brew", category: "cold-coffee", desc: "Slow-steeped smooth coffee", priceCD: 2800, priceNO: 55 },
  { id: "frappe", name: "Frappé", category: "cold-coffee", desc: "Blended iced coffee treat", priceCD: 3500, priceNO: 65 },
  { id: "chai-latte", name: "Chai Latte", category: "tea", desc: "Spiced tea with steamed milk", priceCD: 2500, priceNO: 52 },
  { id: "matcha-latte", name: "Matcha Latte", category: "tea", desc: "Japanese green tea latte", priceCD: 3000, priceNO: 58 },
  { id: "earl-grey", name: "Earl Grey", category: "tea", desc: "Classic bergamot black tea", priceCD: 1500, priceNO: 38 },
  { id: "caramel-macchiato", name: "Caramel Macchiato", category: "specialty", desc: "Vanilla latte with caramel drizzle", priceCD: 3800, priceNO: 68 },
  { id: "hazelnut-latte", name: "Hazelnut Latte", category: "specialty", desc: "Nutty espresso with milk", priceCD: 3500, priceNO: 65 },
  { id: "croissant", name: "Butter Croissant", category: "pastry", desc: "Freshly baked French pastry", priceCD: 1200, priceNO: 35 },
  { id: "pain-chocolat", name: "Pain au Chocolat", category: "pastry", desc: "Chocolate-filled pastry", priceCD: 1500, priceNO: 40 },
];

export default function MenuPage() {
  const router = useRouter();
  const { isSignedIn } = useUser();
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const setSelectedCountry = useAppStore((s) => s.setSelectedCountry);
  const cart = useAppStore((s) => s.cart);
  const cartTotal = useAppStore((s) => s.cartTotal);
  const addToCart = useAppStore((s) => s.addToCart);
  const removeFromCart = useAppStore((s) => s.removeFromCart);
  const updateCartItemQuantity = useAppStore((s) => s.updateCartItemQuantity);
  const setCartOpen = useAppStore((s) => s.setCartOpen);

  const [activeCategory, setActiveCategory] = useState("hot-coffee");
  const countryConfig = getCountryConfig(selectedCountry);

  const COUNTRY_FLAGS: Record<CountryCode, string> = {
    CD: "🇨🇩",
    NO: "🇳🇴",
  };

  function getPrice(priceCD: number, priceNO: number): number {
    return selectedCountry === "CD" ? priceCD : priceNO;
  }

  function getQty(itemId: string): number {
    return cart.find((i) => i.menuItemId === itemId)?.quantity || 0;
  }

  const filteredItems = MENU_ITEMS.filter((item) => item.category === activeCategory);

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
            <h1 className="text-lg font-bold">Menu</h1>
          </div>
          <button
            onClick={() => setCartOpen(true)}
            className="relative rounded-full bg-amber-600 p-2.5 transition hover:bg-amber-500"
          >
            <ShoppingBag className="h-5 w-5" />
            {cart.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold">
                {cart.reduce((t, i) => t + i.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Country Toggle */}
      <div className="border-b border-amber-100 bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-stone-500">Market:</span>
          {(Object.keys(countryConfig) as unknown as CountryCode[]).length > 0 &&
            (["CD", "NO"] as CountryCode[]).map((code) => {
              const config = getCountryConfig(code);
              const isSelected = selectedCountry === code;
              return (
                <button
                  key={code}
                  onClick={() => setSelectedCountry(code)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all",
                    isSelected
                      ? "border-espresso-600 bg-espresso-600 text-white shadow-sm"
                      : "border-amber-200 bg-amber-50 text-stone-600 hover:border-amber-400"
                  )}
                >
                  <span>{COUNTRY_FLAGS[code]}</span>
                  {config.name}
                </button>
              );
            })}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="sticky top-16 z-20 border-b border-amber-100 bg-white/95 backdrop-blur-sm">
        <div className="flex gap-1 overflow-x-auto px-4 py-3 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all",
                activeCategory === cat.id
                  ? "bg-espresso-600 text-white shadow-sm"
                  : "bg-amber-50 text-stone-600 hover:bg-amber-100"
              )}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items */}
      <div className="px-4 py-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const qty = getQty(item.id);
            const price = getPrice(item.priceCD, item.priceNO);
            return (
              <div
                key={item.id}
                className="animate-fade-in-up rounded-2xl border border-amber-100 bg-white p-4 shadow-card transition-shadow hover:shadow-md"
              >
                <div className="mb-2 flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-espresso-900">{item.name}</h3>
                    {item.desc && (
                      <p className="mt-0.5 text-xs text-stone-500">{item.desc}</p>
                    )}
                  </div>
                  {qty > 0 ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => qty === 1 ? removeFromCart(item.id) : updateCartItemQuantity(item.id, qty - 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-200 bg-white text-espresso-700 hover:bg-amber-50"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold text-espresso-900">{qty}</span>
                      <button
                        onClick={() => updateCartItemQuantity(item.id, qty + 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso-600 text-white hover:bg-espresso-700"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToCart({ menuItemId: item.id, name: item.name, quantity: 1, unitPrice: price })}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso-600 text-white text-lg font-bold transition-all hover:bg-espresso-700 active:scale-95"
                    >
                      +
                    </button>
                  )}
                </div>
                <p className="text-lg font-bold text-espresso-700">
                  {formatPrice(price, selectedCountry)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}