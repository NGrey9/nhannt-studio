# PressCraft — Dynamic Banner Ordering Page & No-Code Admin Panel

A production-ready wide-format **Dynamic Banner Configurator**, **Live No-Code Admin Panel**, and **PHP 8 / MySQL 8 REST API** built for print shops.

- **Live Interactive Demo (Customer + Admin Panel):** https://ngrey9.github.io/nhannt-studio/demos/banner-configurator/
- **Backend Stack:** PHP 8.1+ (strict types, PDO prepared statements) + MySQL 8.0+ (normalized InnoDB schema)
- **Frontend Stack:** Zero-build, dependency-free HTML5 / CSS3 / Vanilla ES2022 (works out-of-the-box on any shared host, cPanel, DreamHost, or VPS)

---

## Core Capabilities

1. **Interactive Customer Banner Configurator (Desktop + Mobile)**
   - **Custom Dimensions (`cm` / `m`):** Real-time validation against Admin-configured min/max bounds; blocks out-of-range checkouts with clear inline alerts.
   - **Scaled Print Studio Preview:** Live proportional banner canvas with architectural `cm`/`m` rulers, bleed & safe-zone guides, material surface sheen, stitched **Hemmed Edges**, top/bottom **Pole Pocket** sleeves, and proportionally spaced metallic **Brass Eyelets**.
   - **Dynamic Materials & Finishings:** Loaded directly from the Admin configuration (supports flat fees, per-perimeter-meter surcharges, and per-width-meter surcharges).
   - **Artwork Upload & DPI Check:** Drag-and-drop upload (`PNG, JPG, PDF, SVG, AI, EPS`) with live file-size & format validation, real-time artwork rendering onto the banner preview, effective DPI calculation, and expandable Artwork Guidelines.
   - **Transparent Pricing Engine:** Instant area (`W × H = m²`), base material cost, itemized finishing surcharges, quantity multiplier, and order cart / JSON payload preview.

2. **No-Code Admin Panel (Zero Code Edits Required)**
   - Add, edit, toggle, or delete **Materials** & `$/m²` pricing.
   - Add, edit, or toggle **Finishing Options** (including pre-built **Brass Eyelets / Grommets** toggleable in 1 click).
   - Adjust **Min/Max Width & Height**, **Max Upload Size (MB)**, and allowed file formats.
   - Export live **Config JSON** or dynamically generated **MySQL Seed SQL**.

3. **Authoritative PHP 8 / MySQL 8 Backend (`backend/`)**
   - `backend/schema.sql`: Normalized MySQL 8 tables (`banner_settings`, `banner_materials`, `banner_finishings`, `banner_orders`) with constraints, indexes, and seed data.
   - `backend/api.php`: Clean REST API (`GET /config`, `POST /admin/config`, `POST /orders`) with **server-side authoritative price recalculation** (never trusts client totals), PDO prepared statements, transactional admin saves, and `finfo` MIME validation for uploaded artwork.
   - `backend/.htaccess`: Clean URL routing + blocks script execution inside `/uploads/`.

---

## 5-Minute Deployment Guide (cPanel / DreamHost / VPS)

### 1. Create the MySQL Database & Import Schema
```bash
mysql -u root -p < backend/schema.sql
```
*(In cPanel: open **MySQL Databases**, create a database & user, then open **phpMyAdmin -> Import** and upload `backend/schema.sql`.)*

### 2. Configure Database Credentials & Admin Key
Copy `backend/config.example.php` to `backend/config.php`:
```bash
cp backend/config.example.php backend/config.php
```
Edit `backend/config.php` with your MySQL host, database name, user, password, and a random 64-character `admin_api_key`:
```bash
php -r "echo bin2hex(random_bytes(32)) . PHP_EOL;"
```

### 3. Upload Files & Set Permissions
Upload `public/index.html` and `backend/` to your web root (e.g. `public_html/banners/`):
```text
public_html/banners/
├── index.html
└── backend/
    ├── .htaccess
    ├── api.php
    ├── config.php        <-- chmod 640 (never public)
    └── uploads/          <-- chmod 750 (writable by PHP)
```

### 4. Connect Frontend to Live PHP API
In `index.html`, set the API base URL near the top of `<script>`:
```js
window.BANNER_API_BASE = './backend/api.php';
```
When `BANNER_API_BASE` is empty (`''`), the app runs seamlessly in standalone browser mode (`localStorage`) for instant demos. When pointed at `./backend/api.php`, it loads live config from MySQL, persists Admin updates via `X-Admin-Key`, and submits multipart artwork + orders to `POST /orders`.

---

## REST API Reference

| Method & Route | Auth | Description |
|---|---|---|
| `GET /backend/api.php?route=config` | Public | Returns active settings, materials, and finishings from MySQL. |
| `POST /backend/api.php?route=admin/config` | `X-Admin-Key` | Validates and transactionally updates settings, materials, and finishings. |
| `POST /backend/api.php?route=orders` | Public | Validates dimensions & artwork MIME/size, **authoritatively recalculates pricing from MySQL**, stores order snapshot, and returns HTTP `201` with `orderRef`. |
