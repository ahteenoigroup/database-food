-- Food Delivery Database - อาตี๋น้อย
-- PostgreSQL / Supabase
-- Run this file in Supabase SQL Editor or with psql.

DROP TABLE IF EXISTS order_status_history;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS order_item_options;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS addresses;
DROP TABLE IF EXISTS customization_options;
DROP TABLE IF EXISTS customization_groups;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS riders;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS restaurants;
DROP TABLE IF EXISTS categories;

CREATE TABLE categories (
  category_id VARCHAR(16) PRIMARY KEY,
  name_th VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  icon VARCHAR(255) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE restaurants (
  restaurant_id VARCHAR(16) PRIMARY KEY,
  category_id VARCHAR(16) NOT NULL,
  name VARCHAR(150) NOT NULL,
  rating DECIMAL(2,1) NOT NULL DEFAULT 0.0,
  image_url TEXT NULL,
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  delivery_min_minutes SMALLINT NOT NULL DEFAULT 20,
  delivery_max_minutes SMALLINT NOT NULL DEFAULT 30,
  distance_km DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_restaurants_category FOREIGN KEY (category_id)
    REFERENCES categories(category_id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_restaurants_rating CHECK (rating BETWEEN 0 AND 5),
  CONSTRAINT chk_restaurants_nonnegative CHECK (delivery_min_minutes >= 0 AND delivery_max_minutes >= 0 AND distance_km >= 0),
  CONSTRAINT chk_restaurants_delivery_time CHECK (delivery_max_minutes >= delivery_min_minutes)
);

CREATE TABLE customers (
  customer_id VARCHAR(16) PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(254) NULL UNIQUE,
  password_hash VARCHAR(255) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE riders (
  rider_id VARCHAR(16) PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  vehicle_type VARCHAR(50) NULL,
  license_plate VARCHAR(30) NULL UNIQUE,
  status VARCHAR(16) NOT NULL DEFAULT 'offline',
  current_latitude DECIMAL(10,7) NULL,
  current_longitude DECIMAL(10,7) NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_riders_latitude CHECK (current_latitude IS NULL OR current_latitude BETWEEN -90 AND 90),
  CONSTRAINT chk_riders_longitude CHECK (current_longitude IS NULL OR current_longitude BETWEEN -180 AND 180)
  ,CONSTRAINT chk_riders_status CHECK (status IN ('available', 'assigned', 'offline'))
);

CREATE TABLE menu_items (
  menu_item_id VARCHAR(16) PRIMARY KEY,
  restaurant_id VARCHAR(16) NOT NULL,
  name VARCHAR(180) NOT NULL,
  category VARCHAR(100) NOT NULL,
  base_price DECIMAL(10,2) NOT NULL,
  rating DECIMAL(2,1) NOT NULL DEFAULT 0.0,
  image_url TEXT NULL,
  is_popular BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_menu_items_restaurant FOREIGN KEY (restaurant_id)
    REFERENCES restaurants(restaurant_id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_menu_items_rating CHECK (rating BETWEEN 0 AND 5)
  ,CONSTRAINT chk_menu_items_base_price CHECK (base_price >= 0)
);

CREATE TABLE customization_groups (
  group_id VARCHAR(16) PRIMARY KEY,
  menu_item_id VARCHAR(16) NOT NULL,
  title VARCHAR(150) NOT NULL,
  selection_type VARCHAR(16) NOT NULL,
  is_required BOOLEAN NOT NULL DEFAULT FALSE,
  min_select SMALLINT NOT NULL DEFAULT 0,
  max_select SMALLINT NOT NULL DEFAULT 1,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT fk_customization_groups_menu_item FOREIGN KEY (menu_item_id)
    REFERENCES menu_items(menu_item_id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_customization_groups_range CHECK (max_select >= min_select)
  ,CONSTRAINT chk_customization_groups_selection_type CHECK (selection_type IN ('radio', 'checkbox'))
  ,CONSTRAINT chk_customization_groups_nonnegative CHECK (min_select >= 0 AND max_select >= 0 AND sort_order >= 0)
);

CREATE TABLE customization_options (
  option_id VARCHAR(16) PRIMARY KEY,
  group_id VARCHAR(16) NOT NULL,
  name VARCHAR(150) NOT NULL,
  extra_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT fk_customization_options_group FOREIGN KEY (group_id)
    REFERENCES customization_groups(group_id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_customization_options_nonnegative CHECK (extra_price >= 0 AND sort_order >= 0)
);

CREATE TABLE addresses (
  address_id VARCHAR(16) PRIMARY KEY,
  customer_id VARCHAR(16) NOT NULL,
  label VARCHAR(80) NOT NULL DEFAULT 'ที่อยู่จัดส่ง',
  recipient_name VARCHAR(150) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address_line TEXT NOT NULL,
  subdistrict VARCHAR(100) NULL,
  district VARCHAR(100) NULL,
  province VARCHAR(100) NOT NULL,
  postal_code VARCHAR(10) NULL,
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_addresses_customer FOREIGN KEY (customer_id)
    REFERENCES customers(customer_id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_addresses_latitude CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
  CONSTRAINT chk_addresses_longitude CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180)
);

CREATE TABLE orders (
  order_id VARCHAR(20) PRIMARY KEY,
  order_number VARCHAR(32) NOT NULL UNIQUE,
  customer_id VARCHAR(16) NOT NULL,
  restaurant_id VARCHAR(16) NOT NULL,
  address_id VARCHAR(16) NOT NULL,
  rider_id VARCHAR(16) NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  discount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total DECIMAL(12,2) NOT NULL,
  payment_method VARCHAR(32) NOT NULL,
  payment_status VARCHAR(16) NOT NULL DEFAULT 'pending',
  order_status VARCHAR(16) NOT NULL DEFAULT 'received',
  note TEXT NULL,
  ordered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id)
    REFERENCES customers(customer_id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_orders_restaurant FOREIGN KEY (restaurant_id)
    REFERENCES restaurants(restaurant_id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_orders_address FOREIGN KEY (address_id)
    REFERENCES addresses(address_id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_orders_rider FOREIGN KEY (rider_id)
    REFERENCES riders(rider_id) ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_orders_total CHECK (total = subtotal + delivery_fee - discount),
  CONSTRAINT chk_orders_discount CHECK (discount <= subtotal + delivery_fee)
  ,CONSTRAINT chk_orders_amounts_nonnegative CHECK (subtotal >= 0 AND delivery_fee >= 0 AND discount >= 0 AND total >= 0)
  ,CONSTRAINT chk_orders_payment_method CHECK (payment_method IN ('QR PromptPay', 'เงินสดปลายทาง'))
  ,CONSTRAINT chk_orders_payment_status CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded'))
  ,CONSTRAINT chk_orders_order_status CHECK (order_status IN ('received', 'preparing', 'delivering', 'delivered', 'cancelled'))
);

CREATE TABLE order_items (
  order_item_id VARCHAR(24) PRIMARY KEY,
  order_id VARCHAR(20) NOT NULL,
  menu_item_id VARCHAR(16) NULL,
  item_name_snapshot VARCHAR(180) NOT NULL,
  base_price_snapshot DECIMAL(10,2) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  quantity SMALLINT NOT NULL,
  line_total DECIMAL(12,2) NOT NULL,
  special_note TEXT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
    REFERENCES orders(order_id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_order_items_menu_item FOREIGN KEY (menu_item_id)
    REFERENCES menu_items(menu_item_id) ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_order_items_quantity CHECK (quantity > 0),
  CONSTRAINT chk_order_items_total CHECK (line_total = unit_price * quantity)
  ,CONSTRAINT chk_order_items_amounts_nonnegative CHECK (base_price_snapshot >= 0 AND unit_price >= 0 AND line_total >= 0)
);

CREATE TABLE order_item_options (
  order_item_option_id VARCHAR(28) PRIMARY KEY,
  order_item_id VARCHAR(24) NOT NULL,
  group_title_snapshot VARCHAR(150) NOT NULL,
  option_name_snapshot VARCHAR(150) NOT NULL,
  extra_price_snapshot DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  CONSTRAINT fk_order_item_options_item FOREIGN KEY (order_item_id)
    REFERENCES order_items(order_item_id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_order_item_options_price CHECK (extra_price_snapshot >= 0)
);

CREATE TABLE payments (
  payment_id VARCHAR(20) PRIMARY KEY,
  order_id VARCHAR(20) NOT NULL,
  method VARCHAR(32) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'pending',
  transaction_ref VARCHAR(150) NULL UNIQUE,
  paid_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payments_order FOREIGN KEY (order_id)
    REFERENCES orders(order_id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_payments_method CHECK (method IN ('QR PromptPay', 'เงินสดปลายทาง')),
  CONSTRAINT chk_payments_status CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  CONSTRAINT chk_payments_amount CHECK (amount >= 0)
);

CREATE TABLE order_status_history (
  history_id VARCHAR(28) PRIMARY KEY,
  order_id VARCHAR(20) NOT NULL,
  status VARCHAR(16) NOT NULL,
  changed_by_type VARCHAR(16) NOT NULL DEFAULT 'system',
  changed_by_id VARCHAR(32) NULL,
  note TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_status_history_order FOREIGN KEY (order_id)
    REFERENCES orders(order_id) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_order_status_history_status CHECK (status IN ('received', 'preparing', 'delivering', 'delivered', 'cancelled')),
  CONSTRAINT chk_order_status_history_actor CHECK (changed_by_type IN ('customer', 'restaurant', 'rider', 'admin', 'system'))
);

CREATE INDEX idx_categories_active ON categories (is_active);
CREATE INDEX idx_restaurants_category_active ON restaurants (category_id, is_active);
CREATE INDEX idx_restaurants_popular ON restaurants (is_popular);
CREATE INDEX idx_customers_active ON customers (is_active);
CREATE INDEX idx_riders_status ON riders (status);
CREATE INDEX idx_menu_items_restaurant_available ON menu_items (restaurant_id, is_available);
CREATE INDEX idx_menu_items_category ON menu_items (category);
CREATE INDEX idx_menu_items_popular ON menu_items (is_popular);
CREATE INDEX idx_customization_groups_menu ON customization_groups (menu_item_id, is_active, sort_order);
CREATE UNIQUE INDEX uq_customization_option_name ON customization_options (group_id, name);
CREATE INDEX idx_customization_options_group ON customization_options (group_id, is_active, sort_order);
CREATE INDEX idx_addresses_customer ON addresses (customer_id, is_default);
CREATE INDEX idx_orders_customer_date ON orders (customer_id, ordered_at);
CREATE INDEX idx_orders_restaurant_status ON orders (restaurant_id, order_status);
CREATE INDEX idx_orders_rider_status ON orders (rider_id, order_status);
CREATE INDEX idx_orders_payment_status ON orders (payment_status);
CREATE INDEX idx_orders_ordered_at ON orders (ordered_at);
CREATE INDEX idx_order_items_order ON order_items (order_id);
CREATE INDEX idx_order_items_menu_item ON order_items (menu_item_id);
CREATE INDEX idx_order_item_options_item ON order_item_options (order_item_id);
CREATE UNIQUE INDEX uq_payments_order ON payments (order_id);
CREATE INDEX idx_payments_status_created ON payments (status, created_at);
CREATE INDEX idx_order_status_history_order_date ON order_status_history (order_id, created_at);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  table_name TEXT;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['restaurants', 'customers', 'riders', 'menu_items', 'addresses', 'orders']
  LOOP
    EXECUTE format(
      'CREATE TRIGGER set_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()',
      table_name,
      table_name
    );
  END LOOP;
END;
$$;
-- ข้อมูลเริ่มต้นให้ตรงกับหน้าร้านใน React
INSERT INTO categories (category_id, name_th, slug, icon) VALUES
  ('CAT001', 'อาหารไทย', 'thai', 'fa-bowl-rice'),
  ('CAT002', 'อาหารญี่ปุ่น', 'japanese', 'fa-fish'),
  ('CAT003', 'อาหารตะวันตก', 'western', 'fa-burger'),
  ('CAT004', 'ของหวาน', 'dessert', 'fa-ice-cream');

INSERT INTO restaurants
  (restaurant_id, category_id, name, rating, image_url, is_popular,
   delivery_min_minutes, delivery_max_minutes, distance_km)
VALUES
  ('RES001', 'CAT001', 'กะเพราตาแตก', 4.8, 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=500&q=60', TRUE, 25, 30, 1.20),
  ('RES002', 'CAT002', 'ซูชิขั้นเทพ', 4.5, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=500&q=60', TRUE, 30, 40, 2.50),
  ('RES003', 'CAT001', 'เตี๋ยวเรือคลองห้า', 4.9, 'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=500&q=60', TRUE, 15, 20, 0.80),
  ('RES004', 'CAT003', 'เบอร์เกอร์พรีเมียม', 4.7, 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=60', TRUE, 20, 30, 1.50),
  ('RES005', 'CAT003', 'สเต็กริมทาง', 4.2, 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=60', FALSE, 30, 45, 3.20),
  ('RES006', 'CAT004', 'บิงซูหิมะ', 4.6, 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=500&q=60', TRUE, 20, 25, 1.10),
  ('RES007', 'CAT001', 'ตำมั่วซั่ว', 4.4, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=60', FALSE, 25, 35, 2.00),
  ('RES008', 'CAT002', 'ราเมงต้นตำรับ', 4.8, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=500&q=60', TRUE, 35, 45, 4.50);

INSERT INTO menu_items
  (menu_item_id, restaurant_id, name, category, base_price, rating, image_url, is_popular)
VALUES
  ('MENU101', 'RES001', 'ผัดกะเพราหมูสับตาแตก', 'rice', 60.00, 4.8, 'https://images.unsplash.com/photo-1626804475297-41609ea004bc?auto=format&fit=crop&w=500&q=60', TRUE),
  ('MENU102', 'RES001', 'ผัดกะเพราเนื้อโคขุนบดสับ', 'rice', 85.00, 4.9, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=60', TRUE),
  ('MENU103', 'RES001', 'ผัดกะเพราทะเลเดือด', 'rice', 90.00, 4.7, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=500&q=60', TRUE),
  ('MENU201', 'RES002', 'ซูชิเซ็ตรวมมหาเทพ (12 คำ)', 'sushi', 280.00, 4.9, 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=500&q=60', TRUE),
  ('MENU301', 'RES003', 'ก๋วยเตี๋ยวเรือหมูน้ำตกสะท้านฟ้า', 'noodle', 45.00, 4.9, 'https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=500&q=60', TRUE),
  ('MENU401', 'RES004', 'ดับเบิ้ลเบคอนชีสเบอร์เกอร์เนื้อแองกัส', 'burger', 189.00, 4.8, 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=60', TRUE),
  ('MENU501', 'RES005', 'สเต็กหมูพริกไทยดำกระทะร้อน', 'steak', 99.00, 4.6, 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=60', TRUE),
  ('MENU601', 'RES006', 'บิงซูสตรอว์เบอร์รีชีสพาย', 'dessert', 189.00, 4.9, 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=500&q=60', TRUE),
  ('MENU701', 'RES007', 'ส้มตำถาดทะเลแหก', 'somtum', 159.00, 4.8, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=60', TRUE),
  ('MENU801', 'RES008', 'ทงคัตสึชาริวราเมงซุปกระดูก', 'ramen', 149.00, 4.9, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=500&q=60', TRUE);

INSERT INTO customization_groups
  (group_id, menu_item_id, title, selection_type, is_required, min_select, max_select, sort_order)
VALUES
  ('GRP001', 'MENU101', 'ระดับความเผ็ด', 'radio', TRUE, 1, 1, 1),
  ('GRP002', 'MENU101', 'เลือกเพิ่มเติม', 'checkbox', FALSE, 0, 3, 2);

INSERT INTO customization_options
  (option_id, group_id, name, extra_price, sort_order)
VALUES
  ('OPT001', 'GRP001', 'ไม่เผ็ด', 0.00, 1),
  ('OPT002', 'GRP001', 'เผ็ดน้อย', 0.00, 2),
  ('OPT003', 'GRP001', 'เผ็ดกลาง', 0.00, 3),
  ('OPT004', 'GRP001', 'เผ็ดตาแตก', 5.00, 4),
  ('OPT005', 'GRP002', 'ไข่ดาว', 15.00, 1),
  ('OPT006', 'GRP002', 'ไข่เจียว', 20.00, 2),
  ('OPT007', 'GRP002', 'ข้าวเพิ่ม', 10.00, 3);

INSERT INTO riders
  (rider_id, full_name, phone, vehicle_type, license_plate, status)
VALUES
  ('RID000001', 'สมชาย ส่งไว', '0811111111', 'motorcycle', '1กข-1234', 'available'),
  ('RID000002', 'มานี ใจดี', '0822222222', 'motorcycle', '2ขค-5678', 'offline');
