import { create } from "zustand";
import type { CountryCode, PaymentMethod } from "@/lib/country-config";

export interface CartItem {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface AppState {
  // Country selection
  selectedCountry: CountryCode;
  setSelectedCountry: (country: CountryCode) => void;

  // Cart
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (menuItemId: string) => void;
  updateCartItemQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: () => number;

  // Order flow
  selectedPaymentMethod: PaymentMethod | null;
  setSelectedPaymentMethod: (method: PaymentMethod) => void;

  // Barista map
  selectedBaristaId: string | null;
  setSelectedBaristaId: (id: string | null) => void;

  // UI
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Country
  selectedCountry: "CD",
  setSelectedCountry: (country) =>
    set({
      selectedCountry: country,
      selectedPaymentMethod: null,
      cart: [],
    }),

  // Cart
  cart: [],
  addToCart: (item) =>
    set((state) => {
      const existing = state.cart.find((i) => i.menuItemId === item.menuItemId);
      if (existing) {
        return {
          cart: state.cart.map((i) =>
            i.menuItemId === item.menuItemId
              ? { ...i, quantity: i.quantity + item.quantity }
              : i,
          ),
        };
      }
      return { cart: [...state.cart, item] };
    }),
  removeFromCart: (menuItemId) =>
    set((state) => ({
      cart: state.cart.filter((i) => i.menuItemId !== menuItemId),
    })),
  updateCartItemQuantity: (menuItemId, quantity) =>
    set((state) => {
      if (quantity <= 0) {
        return { cart: state.cart.filter((i) => i.menuItemId !== menuItemId) };
      }
      return {
        cart: state.cart.map((i) =>
          i.menuItemId === menuItemId ? { ...i, quantity } : i,
        ),
      };
    }),
  clearCart: () => set({ cart: [], selectedPaymentMethod: null }),
  cartTotal: () => get().cart.reduce((t, i) => t + i.unitPrice * i.quantity, 0),

  // Order
  selectedPaymentMethod: null,
  setSelectedPaymentMethod: (method) => set({ selectedPaymentMethod: method }),

  // Barista
  selectedBaristaId: null,
  setSelectedBaristaId: (id) => set({ selectedBaristaId: id }),

  // UI
  isCartOpen: false,
  setCartOpen: (open) => set({ isCartOpen: open }),
}));