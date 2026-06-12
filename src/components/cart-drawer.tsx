"use client";

import { Fragment } from "react";
import { X, Minus, Plus, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { getCountryConfig, formatPrice } from "@/lib/country-config";

export function CartDrawer() {
  const router = useRouter();
  const isCartOpen = useAppStore((s) => s.isCartOpen);
  const setCartOpen = useAppStore((s) => s.setCartOpen);
  const cart = useAppStore((s) => s.cart);
  const cartTotal = useAppStore((s) => s.cartTotal);
  const removeFromCart = useAppStore((s) => s.removeFromCart);
  const updateCartItemQuantity = useAppStore((s) => s.updateCartItemQuantity);
  const selectedCountry = useAppStore((s) => s.selectedCountry);
  const countryConfig = getCountryConfig(selectedCountry);

  if (!isCartOpen) return null;

  function handleCheckout() {
    setCartOpen(false);
    router.push("/checkout");
  }

  return (
    <Fragment>
      {/* Backdrop */}
      <div
        onClick={() => setCartOpen(false)}
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer */}
      <div className="fixed bottom-0 left-0 right-0 z-50 max-h-[75vh] animate-slide-up rounded-t-3xl bg-white shadow-2xl safe-bottom">
        {/* Handle */}
        <div className="flex justify-center pt-3">
          <div className="h-1.5 w-12 rounded-full bg-stone-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3">
          <h3 className="flex items-center gap-2 text-lg font-bold text-[#3B2314]">
            <ShoppingBag className="h-5 w-5" />
            Your Order
          </h3>
          <button
            onClick={() => setCartOpen(false)}
            className="rounded-full p-1 hover:bg-stone-100"
          >
            <X className="h-5 w-5 text-stone-500" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="max-h-[40vh] overflow-y-auto px-5 py-3">
          {cart.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                <ShoppingBag className="h-8 w-8 text-amber-500" />
              </div>
              <p className="text-sm font-semibold text-espresso-900">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Add some coffee to get started!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.menuItemId}
                  className="flex items-center gap-3 rounded-xl border border-amber-100 bg-amber-50/50 p-3"
                >
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-[#3B2314]">
                      {item.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      {formatPrice(item.unitPrice, selectedCountry)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        updateCartItemQuantity(
                          item.menuItemId,
                          item.quantity - 1,
                        )
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-200 bg-white hover:bg-amber-50"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateCartItemQuantity(
                          item.menuItemId,
                          item.quantity + 1,
                        )
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6F4E37] text-white hover:bg-[#5A3D2C]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.menuItemId)}
                    className="rounded-full p-1 hover:bg-red-50"
                  >
                    <X className="h-4 w-4 text-stone-400" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Total + Checkout */}
        {cart.length > 0 && (
          <div className="border-t border-stone-100 px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-stone-500">Total</span>
              <span className="text-2xl font-bold text-[#3B2314]">
                {formatPrice(cartTotal(), selectedCountry)}
              </span>
            </div>
            <button
              onClick={handleCheckout}
              className="w-full rounded-2xl bg-[#6F4E37] py-3.5 text-base font-bold text-white shadow-lg transition-all hover:bg-[#5A3D2C] active:scale-[0.98]"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </Fragment>
  );
}