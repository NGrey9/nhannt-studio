-- ============================================================================
-- PressCraft Wide-Format Banner Ordering System
-- Production MySQL 8.0+ Schema & Seed Data
-- Engine: InnoDB | Charset: utf8mb4_unicode_ci
-- ============================================================================

CREATE DATABASE IF NOT EXISTS banner_configurator
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE banner_configurator;

-- ----------------------------------------------------------------------------
-- 1. Global Validation & Storefront Settings (Singleton Row id = 1)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS banner_settings (
  id TINYINT UNSIGNED NOT NULL PRIMARY KEY DEFAULT 1,
  store_name VARCHAR(120) NOT NULL DEFAULT 'PressCraft Print Studio',
  currency_code CHAR(3) NOT NULL DEFAULT 'USD',
  currency_symbol VARCHAR(8) NOT NULL DEFAULT '$',
  min_width_cm DECIMAL(8,2) NOT NULL DEFAULT 30.00,
  max_width_cm DECIMAL(8,2) NOT NULL DEFAULT 500.00,
  min_height_cm DECIMAL(8,2) NOT NULL DEFAULT 30.00,
  max_height_cm DECIMAL(8,2) NOT NULL DEFAULT 300.00,
  max_upload_mb SMALLINT UNSIGNED NOT NULL DEFAULT 25,
  allowed_extensions JSON NOT NULL,
  eyelets_spacing_cm SMALLINT UNSIGNED NOT NULL DEFAULT 50,
  bleed_mm SMALLINT UNSIGNED NOT NULL DEFAULT 30,
  safe_zone_mm SMALLINT UNSIGNED NOT NULL DEFAULT 50,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_singleton_row CHECK (id = 1),
  CONSTRAINT chk_width_bounds CHECK (min_width_cm > 0 AND max_width_cm > min_width_cm),
  CONSTRAINT chk_height_bounds CHECK (min_height_cm > 0 AND max_height_cm > min_height_cm),
  CONSTRAINT chk_upload_mb CHECK (max_upload_mb >= 1 AND max_upload_mb <= 500)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Editable Banner Materials & Per-Square-Meter Rates
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS banner_materials (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(140) NOT NULL,
  spec_badge VARCHAR(80) NOT NULL DEFAULT '',
  description VARCHAR(255) NOT NULL DEFAULT '',
  texture_type ENUM('vinyl', 'matte', 'mesh', 'fabric') NOT NULL DEFAULT 'vinyl',
  price_per_sqm DECIMAL(10,2) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_material_price CHECK (price_per_sqm >= 0),
  INDEX idx_materials_active_sort (is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Editable Finishing Options (Flat, Per-Perimeter-m, or Per-Width-m)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS banner_finishings (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(255) NOT NULL DEFAULT '',
  pricing_type ENUM('flat', 'per_perimeter_m', 'per_width_m') NOT NULL DEFAULT 'flat',
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  preview_overlay ENUM('hem', 'pole_pockets', 'eyelets', 'none') NOT NULL DEFAULT 'none',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  default_selected TINYINT(1) NOT NULL DEFAULT 0,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_finishing_price CHECK (price >= 0),
  INDEX idx_finishings_active_sort (is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Customer Banner Orders (Immutable Server-Calculated Snapshots)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS banner_orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_ref VARCHAR(32) NOT NULL UNIQUE,
  customer_name VARCHAR(140) NOT NULL DEFAULT '',
  customer_email VARCHAR(190) NOT NULL DEFAULT '',
  width_cm DECIMAL(8,2) NOT NULL,
  height_cm DECIMAL(8,2) NOT NULL,
  area_sqm DECIMAL(10,4) NOT NULL,
  perimeter_m DECIMAL(10,4) NOT NULL,
  material_id INT UNSIGNED NOT NULL,
  material_name_snapshot VARCHAR(140) NOT NULL,
  material_rate_snapshot DECIMAL(10,2) NOT NULL,
  finishings_snapshot JSON NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  material_cost DECIMAL(10,2) NOT NULL,
  finishing_cost DECIMAL(10,2) NOT NULL,
  unit_total DECIMAL(10,2) NOT NULL,
  grand_total DECIMAL(10,2) NOT NULL,
  artwork_original_name VARCHAR(255) DEFAULT NULL,
  artwork_stored_name VARCHAR(128) DEFAULT NULL,
  artwork_mime VARCHAR(120) DEFAULT NULL,
  artwork_size_bytes INT UNSIGNED DEFAULT NULL,
  artwork_notes TEXT DEFAULT NULL,
  status ENUM('pending', 'artwork_review', 'in_production', 'shipped', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_material FOREIGN KEY (material_id) REFERENCES banner_materials(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_order_qty CHECK (quantity >= 1 AND quantity <= 500),
  INDEX idx_orders_status_created (status, created_at DESC),
  INDEX idx_orders_email (customer_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Seed Default Storefront Configuration
-- ============================================================================
INSERT INTO banner_settings (
  id, store_name, currency_code, currency_symbol,
  min_width_cm, max_width_cm, min_height_cm, max_height_cm,
  max_upload_mb, allowed_extensions, eyelets_spacing_cm, bleed_mm, safe_zone_mm
) VALUES (
  1, 'PressCraft Print Studio', 'USD', '$',
  30.00, 500.00, 30.00, 300.00,
  25, JSON_ARRAY('png', 'jpg', 'jpeg', 'pdf', 'svg', 'ai', 'eps'), 50, 30, 50
)
ON DUPLICATE KEY UPDATE
  updated_at = CURRENT_TIMESTAMP;

INSERT INTO banner_materials (slug, name, spec_badge, description, texture_type, price_per_sqm, is_active, sort_order)
VALUES
  ('pvc-440-frontlit', '440gsm PVC Frontlit Vinyl', '440gsm · Outdoor Standard', 'Weather-resistant gloss/satin vinyl for storefronts, events, and promotional signage.', 'vinyl', 18.00, 1, 1),
  ('pvc-510-matte', '510gsm Heavy-Duty Matte PVC', '510gsm · Blockout Matte', 'Anti-glare reinforced blockout PVC ideal for bright lighting, photography, and long-term outdoor use.', 'matte', 24.00, 1, 2),
  ('mesh-340-wind', '340gsm Wind-Resistant Mesh', '340gsm · Micro-Perforated', 'Air-permeable micro-mesh engineered for fencing, scaffolding, and high-wind outdoor sites.', 'mesh', 26.50, 1, 3),
  ('fabric-260-tension', '260gsm Fabric Tension Display', '260gsm · Wrinkle-Free Indoor', 'Soft-knit dye-sublimated polyester fabric for trade shows, retail backdrops, and galleries.', 'fabric', 32.00, 1, 4)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  spec_badge = VALUES(spec_badge),
  description = VALUES(description),
  texture_type = VALUES(texture_type),
  price_per_sqm = VALUES(price_per_sqm),
  is_active = VALUES(is_active),
  sort_order = VALUES(sort_order);

INSERT INTO banner_finishings (slug, name, description, pricing_type, price, preview_overlay, is_active, default_selected, sort_order)
VALUES
  ('hemmed-edges', 'Hemmed Edges', 'Heat-welded reinforced 2.5 cm perimeter hem for tear resistance.', 'per_perimeter_m', 1.50, 'hem', 1, 1, 1),
  ('pole-pockets', 'Pole Pockets', 'Top & bottom 8 cm sleeves stitched for display rods and hanging rails.', 'flat', 15.00, 'pole_pockets', 1, 0, 2),
  ('brass-eyelets', 'Brass Eyelets / Grommets', 'Rust-proof 12 mm brass rings spaced every 50 cm around the perimeter.', 'per_perimeter_m', 1.25, 'eyelets', 1, 0, 3)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description),
  pricing_type = VALUES(pricing_type),
  price = VALUES(price),
  preview_overlay = VALUES(preview_overlay),
  is_active = VALUES(is_active),
  default_selected = VALUES(default_selected),
  sort_order = VALUES(sort_order);
