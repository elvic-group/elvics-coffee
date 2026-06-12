"use client";

import { useEffect, useState } from "react";
import { MapPin, Navigation, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAppStore } from "@/lib/store";
import type { Database } from "@/types/supabase";

type BaristaLocation = Database["public"]["Tables"]["barista_locations"]["Row"] & {
  profiles?: { display_name: string | null };
};

export function BaristaMap() {
  const [baristas, setBaristas] = useState<BaristaLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const selectedBaristaId = useAppStore((s) => s.selectedBaristaId);
  const setSelectedBaristaId = useAppStore((s) => s.setSelectedBaristaId);

  const supabase = createClient();

  useEffect(() => {
    async function fetchBaristas() {
      const { data } = await supabase
        .from("barista_locations")
        .select("*, profiles!inner(display_name)")
        .eq("is_active", true);

      const baristasData = (data || [])
        .map((b: Record<string, unknown>) => b as unknown as BaristaLocation)
        .filter((b) => b.lat && b.lng);

      setBaristas(baristasData);
      setLoading(false);
    }
    fetchBaristas();

    // Real-time subscription
    const channel = supabase
      .channel("barista-locations")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "barista_locations" },
        () => fetchBaristas(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <section className="px-4 pt-6">
        <h2 className="mb-3 text-xl font-bold text-[#3B2314]">
          Nearby Baristas
        </h2>
        <div className="flex items-center justify-center rounded-2xl bg-amber-50 py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 pt-6 pb-24">
      <h2 className="mb-3 text-xl font-bold text-[#3B2314]">
        Nearby Baristas
      </h2>

      {baristas.length === 0 ? (
        <div className="rounded-2xl bg-amber-50 py-8 text-center">
          <MapPin className="mx-auto mb-2 h-8 w-8 text-amber-400" />
          <p className="text-sm text-amber-800">No baristas online right now</p>
          <p className="mt-1 text-xs text-amber-600">
            Check back soon - they're probably making coffee!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {baristas.map((barista) => {
            const isSelected = selectedBaristaId === barista.barista_id;
            const name = barista.profiles?.display_name || "Barista";
            const minutesAgo = Math.floor(
              (Date.now() - new Date(barista.last_updated).getTime()) / 60000,
            );

            return (
              <button
                key={barista.id}
                onClick={() =>
                  setSelectedBaristaId(
                    isSelected ? null : barista.barista_id,
                  )
                }
                className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? "border-[#6F4E37] bg-amber-50 shadow-md ring-2 ring-[#6F4E37]/20"
                    : "border-amber-100 bg-white shadow-sm hover:shadow-md"
                }`}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-2xl">
                  ☕
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-[#3B2314]">{name}</p>
                  <p className="flex items-center gap-1 text-xs text-stone-500">
                    <Clock className="h-3 w-3" />
                    {minutesAgo < 1
                      ? "Just now"
                      : `${minutesAgo}m ago`}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-amber-700">
                    <MapPin className="h-3 w-3" />
                    {barista.lat.toFixed(4)}, {barista.lng.toFixed(4)}
                  </p>
                </div>
                <Navigation
                  className={`h-5 w-5 transition-colors ${
                    isSelected ? "text-[#6F4E37]" : "text-stone-300"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}