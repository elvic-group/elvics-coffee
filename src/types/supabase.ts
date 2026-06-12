export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          clerk_id: string;
          role: "customer" | "barista" | "admin";
          display_name: string | null;
          phone: string | null;
          country: "CD" | "NO";
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          clerk_id: string;
          role?: "customer" | "barista" | "admin";
          display_name?: string | null;
          phone?: string | null;
          country?: "CD" | "NO";
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          clerk_id?: string;
          role?: "customer" | "barista" | "admin";
          display_name?: string | null;
          phone?: string | null;
          country?: "CD" | "NO";
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      menu_items: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          category: string;
          price_cdf: number;
          price_nok: number;
          image_url: string | null;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          category: string;
          price_cdf: number;
          price_nok: number;
          image_url?: string | null;
          active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          category?: string;
          price_cdf?: number;
          price_nok?: number;
          image_url?: string | null;
          active?: boolean;
          created_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          customer_id: string;
          barista_id: string | null;
          status: "pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled";
          country: "CD" | "NO";
          currency: "CDF" | "NOK";
          total_amount: number;
          payment_method: "pawapay" | "stripe" | "vipps";
          payment_status: "pending" | "paid" | "failed" | "refunded";
          payment_id: string | null;
          pickup_lat: number | null;
          pickup_lng: number | null;
          pickup_address: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          barista_id?: string | null;
          status?: "pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled";
          country: "CD" | "NO";
          currency: "CDF" | "NOK";
          total_amount: number;
          payment_method: "pawapay" | "stripe" | "vipps";
          payment_status?: "pending" | "paid" | "failed" | "refunded";
          payment_id?: string | null;
          pickup_lat?: number | null;
          pickup_lng?: number | null;
          pickup_address?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string;
          barista_id?: string | null;
          status?: "pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled";
          country?: "CD" | "NO";
          currency?: "CDF" | "NOK";
          total_amount?: number;
          payment_method?: "pawapay" | "stripe" | "vipps";
          payment_status?: "pending" | "paid" | "failed" | "refunded";
          payment_id?: string | null;
          pickup_lat?: number | null;
          pickup_lng?: number | null;
          pickup_address?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          menu_item_id: string;
          quantity: number;
          unit_price: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          menu_item_id: string;
          quantity: number;
          unit_price: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          menu_item_id?: string;
          quantity?: number;
          unit_price?: number;
          created_at?: string;
        };
      };
      barista_locations: {
        Row: {
          id: string;
          barista_id: string;
          lat: number;
          lng: number;
          is_active: boolean;
          last_updated: string;
        };
        Insert: {
          id?: string;
          barista_id: string;
          lat: number;
          lng: number;
          is_active?: boolean;
          last_updated?: string;
        };
        Update: {
          id?: string;
          barista_id?: string;
          lat?: number;
          lng?: number;
          is_active?: boolean;
          last_updated?: string;
        };
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
  };
}