-- ============================================
-- Elvic's Coffee - Supabase Database Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES TABLE
-- Linked to Clerk auth users
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  clerk_id TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'barista', 'admin')),
  display_name TEXT,
  phone TEXT,
  country TEXT NOT NULL DEFAULT 'CD' CHECK (country IN ('CD', 'NO')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_clerk_id ON profiles(clerk_id);
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_country ON profiles(country);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- MENU ITEMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS menu_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  price_cdf DECIMAL(10,2) NOT NULL DEFAULT 0,
  price_nok DECIMAL(10,2) NOT NULL DEFAULT 0,
  image_url TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_menu_items_category ON menu_items(category);
CREATE INDEX idx_menu_items_active ON menu_items(active);

-- Seed menu data
INSERT INTO menu_items (name, description, category, price_cdf, price_nok) VALUES
  ('Espresso Congo', 'Rich single-origin espresso from Kivu', 'hot-coffee', 3500, 35),
  ('Double Espresso', 'Double shot of our signature roast', 'hot-coffee', 5000, 48),
  ('Cappuccino', 'Espresso with steamed milk and foam', 'hot-coffee', 6500, 55),
  ('Latte', 'Smooth espresso with velvety steamed milk', 'hot-coffee', 7000, 58),
  ('Mocha', 'Espresso with chocolate and steamed milk', 'hot-coffee', 8000, 65),
  ('Americano', 'Espresso with hot water', 'hot-coffee', 4500, 42),
  ('Iced Latte', 'Chilled espresso with cold milk', 'cold-coffee', 7500, 55),
  ('Cold Brew', '18-hour steeped cold brew', 'cold-coffee', 7000, 58),
  ('Iced Mocha', 'Cold chocolate coffee blend', 'cold-coffee', 8500, 65),
  ('Chai Tea Latte', 'Spiced chai with steamed milk', 'tea', 6000, 52),
  ('Matcha Latte', 'Japanese green tea with milk', 'tea', 7500, 62),
  ('Hot Chocolate', 'Rich Belgian chocolate drink', 'specialty', 5500, 48)
ON CONFLICT DO NOTHING;

-- ============================================
-- ORDERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  customer_id UUID REFERENCES profiles(id) NOT NULL,
  barista_id UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled')),
  country TEXT NOT NULL CHECK (country IN ('CD', 'NO')),
  currency TEXT NOT NULL CHECK (currency IN ('CDF', 'NOK')),
  total_amount DECIMAL(10,2) NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('pawapay', 'stripe', 'vipps')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_id TEXT,
  pickup_lat DECIMAL(10,7),
  pickup_lng DECIMAL(10,7),
  pickup_address TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_barista ON orders(barista_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ORDER ITEMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS order_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  menu_item_id UUID REFERENCES menu_items(id) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_order_items_order ON order_items(order_id);

-- ============================================
-- BARISTA LOCATIONS TABLE (real-time tracking)
-- ============================================
CREATE TABLE IF NOT EXISTS barista_locations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  barista_id UUID REFERENCES profiles(id) UNIQUE NOT NULL,
  lat DECIMAL(10,7) NOT NULL,
  lng DECIMAL(10,7) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_barista_locations_active ON barista_locations(is_active);

CREATE TRIGGER update_barista_locations_updated_at BEFORE UPDATE ON barista_locations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE barista_locations ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read their own profile; baristas are visible to customers
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT USING (clerk_id = auth.jwt() ->> 'sub');

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (clerk_id = auth.jwt() ->> 'sub');

CREATE POLICY "Anyone can read barista profiles" ON profiles
  FOR SELECT USING (role = 'barista');

CREATE POLICY "Anyone can insert own profile" ON profiles
  FOR INSERT WITH CHECK (clerk_id = auth.jwt() ->> 'sub');

-- Menu items: readable by everyone
CREATE POLICY "Menu items are readable by all" ON menu_items
  FOR SELECT USING (TRUE);

-- Orders: customers see their own, baristas see assigned
CREATE POLICY "Customers can read own orders" ON orders
  FOR SELECT USING (customer_id IN (SELECT id FROM profiles WHERE clerk_id = auth.jwt() ->> 'sub'));

CREATE POLICY "Baristas can read assigned orders" ON orders
  FOR SELECT USING (
    barista_id IN (SELECT id FROM profiles WHERE clerk_id = auth.jwt() ->> 'sub')
    OR barista_id IS NULL
  );

CREATE POLICY "Customers can insert orders" ON orders
  FOR INSERT WITH CHECK (customer_id IN (SELECT id FROM profiles WHERE clerk_id = auth.jwt() ->> 'sub'));

CREATE POLICY "Baristas can update assigned orders" ON orders
  FOR UPDATE USING (barista_id IN (SELECT id FROM profiles WHERE clerk_id = auth.jwt() ->> 'sub'));

-- Order items: readable along with orders
CREATE POLICY "Customers can read own order items" ON order_items
  FOR SELECT USING (order_id IN (
    SELECT id FROM orders WHERE customer_id IN (SELECT id FROM profiles WHERE clerk_id = auth.jwt() ->> 'sub')
  ));

CREATE POLICY "Baristas can read assigned order items" ON order_items
  FOR SELECT USING (order_id IN (
    SELECT id FROM orders WHERE barista_id IN (SELECT id FROM profiles WHERE clerk_id = auth.jwt() ->> 'sub')
  ));

CREATE POLICY "Customers can insert order items" ON order_items
  FOR INSERT WITH CHECK (order_id IN (
    SELECT id FROM orders WHERE customer_id IN (SELECT id FROM profiles WHERE clerk_id = auth.jwt() ->> 'sub')
  ));

-- Barista locations: readable by all
CREATE POLICY "Barista locations readable by all" ON barista_locations
  FOR SELECT USING (TRUE);

CREATE POLICY "Baristas can update own location" ON barista_locations
  FOR UPDATE USING (barista_id IN (SELECT id FROM profiles WHERE clerk_id = auth.jwt() ->> 'sub'));

CREATE POLICY "Baristas can insert own location" ON barista_locations
  FOR INSERT WITH CHECK (barista_id IN (SELECT id FROM profiles WHERE clerk_id = auth.jwt() ->> 'sub'));

-- ============================================
-- REALTIME SUBSCRIPTIONS (for barista tracking + orders)
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE barista_locations;
ALTER PUBLICATION supabase_realtime ADD TABLE orders;