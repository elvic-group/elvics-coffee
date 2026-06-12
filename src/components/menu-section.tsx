"use client";

import { useEffect, useState } from "react";
import { Coffee, IceCream, CupSoda, Cookie } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAppStore } from "@/lib/store";
import { getCountryConfig, formatPrice } from "@/lib/country-config";
import { cn } from "@/lib/utils";
import type { Database } from "@/types/supabase";

type MenuItem = Database["public"]["Tables"]["menu_items"]["Row"];
type MenuCategory = MenuItem["category"];

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  "hot-coffee": <Coffee className="h-5 w-5" />,
  "cold-coffee": <IceCream className="h-5 w-5" />,
  tea: <CupSoda className="h-5 w-5" />,
  specialty: <Cookie className="h-5 w-5" />,
};

const CATEGORY_LABELS: Record<string, string> = {
  "hot-coffee": "Hot Coffee",
  "cold-coffee": "Cold Coffee",
  tea: "Tea",
  specialty: "Specialty",
};

export function MenuSection() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("hot-coffee");
  const [loading, setLoading] = useState(true);
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const addToCart = useAppStore((s) => s.addToCart);
  const cart = useAppStore((s) => s.cart);
  const countryConfig = getCountryConfig(selectedCountry);

  const supabase = createClient();

  useEffect(() => {
    async function fetchMenu() {
      setLoading(true);
      const { data } = await supabase
        .from("menu_items")
        .select("*")
        .eq("active", true)
        .order("category")
        .order("created_at");

      setMenuItems(data || []);
      setLoading(false);
    }
    fetchMenu();
  }, []);

  const categories = [...new Set(menuItems.map((i) => i.category))];
  const filteredItems = menuItems.filter((i) => i.category === activeCategory);

  function getPrice(item: MenuItem): number {
    return selectedCountry === "CD" ? item.price_cdf : item.price_nok;
  }

  function getQuantityInCart(itemId: string): number {
    const item = cart.find((i) => i.menuItemId === itemId);
    return item?.quantity || 0;
  }

  return (
    <section className="px-4 pt-4">
      <h2 className="mb-3 text-xl font-bold text-[#3B2314]">Menu</h2>

      {/* Category tabs */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-all",
              activeCategory === cat
                ? "border-[#6F4E37] bg-[#6F4E37] text-white"
                : "border-amber-200 bg-white text-amber-900 hover:border-amber-400",
            )}
          >
            {CATEGORY_ICONS[cat]}
            {CATEGORY_LABELS[cat] || cat}
          </button>
        ))}
      </div>

      {/* Menu items */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-2xl border border-amber-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex-1">
                <h3 className="font-semibold text-[#3B2314]">{item.name}</h3>
                {item.description && (
                  <p className="mt-0.5 text-xs text-stone-500">{item.description}</p>
                )}
                <p className="mt-1.5 text-lg font-bold text-[#6F4E37]">
                  {formatPrice(getPrice(item), selectedCountry)}
                </p>
              </div>
              <button
                onClick={() =>
                  addToCart({
                    menuItemId: item.id,
                    name: item.name,
                    quantity: 1,
                    unitPrice: getPrice(item),
                  })
                }
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#6F4E37] text-white transition-all hover:bg-[#5A3D2C] active:scale-95"
              >
                {getQuantityInCart(item.id) > 0 ? (
                  <span className="text-sm font-bold">
                    {getQuantityInCart(item.id)}
                  </span>
                ) : (
                  <span className="text-xl font-bold">+</span>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}