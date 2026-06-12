"use client";

import { SignInButton, UserButton, useUser } from "@clerk/nextjs";
import { MapPin, ShoppingBag } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { getCountryConfig } from "@/lib/country-config";

export function AppHeader() {
  const { isSignedIn } = useUser();
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const cart = useAppStore((s) => s.cart);
  const setCartOpen = useAppStore((s) => s.setCartOpen);
  const countryConfig = getCountryConfig(selectedCountry);
  const itemCount = cart.reduce((t, i) => t + i.quantity, 0);

  return (
    <header className="sticky top-0 z-50 bg-[#3B2314] text-white shadow-lg safe-top">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl">☕</span>
          <div>
            <h1 className="text-lg font-bold leading-tight">Elvic's Coffee</h1>
            <p className="flex items-center gap-1 text-xs text-amber-200">
              <MapPin className="h-3 w-3" />
              {countryConfig.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCartOpen(true)}
            className="relative rounded-full bg-amber-600 p-2 transition hover:bg-amber-500"
            aria-label={`Open cart, ${itemCount} items`}
          >
            <ShoppingBag className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </button>

          {isSignedIn ? (
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "h-9 w-9 ring-2 ring-amber-400",
                  userButtonPopoverCard: "shadow-2xl",
                },
              }}
            />
          ) : (
            <SignInButton mode="modal">
              <button className="rounded-full bg-amber-600 px-4 py-2 text-sm font-semibold transition hover:bg-amber-500">
                Sign In
              </button>
            </SignInButton>
          )}
        </div>
      </div>
    </header>
  );
}