"use client";

import { useAppStore } from "@/lib/store";
import { COUNTRY_CONFIGS } from "@/lib/country-config";
import type { CountryCode } from "@/lib/country-config";
import { cn } from "@/lib/utils";
import { Flag } from "lucide-react";

const COUNTRY_FLAGS: Record<CountryCode, string> = {
  CD: "🇨🇩",
  NO: "🇳🇴",
};

export function CountrySelector() {
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const setSelectedCountry = useAppStore((s) => s.setSelectedCountry);

  return (
    <div className="bg-amber-50 px-4 py-3">
      <div className="flex items-center gap-2">
        <Flag className="h-4 w-4 text-amber-700" />
        <span className="text-sm font-medium text-amber-900">Select market:</span>
        <div className="flex gap-2">
          {(Object.keys(COUNTRY_CONFIGS) as CountryCode[]).map((code) => {
            const config = COUNTRY_CONFIGS[code];
            const isSelected = selectedCountry === code;
            return (
              <button
                key={code}
                onClick={() => setSelectedCountry(code)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-all",
                  isSelected
                    ? "border-amber-600 bg-amber-600 text-white shadow-sm"
                    : "border-amber-200 bg-white text-amber-800 hover:border-amber-400",
                )}
              >
                <span className="text-base">{COUNTRY_FLAGS[code]}</span>
                <span>{code === "CD" ? "RDC" : "Norge"}</span>
                <span className="text-xs opacity-70">{config.currencySymbol}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}