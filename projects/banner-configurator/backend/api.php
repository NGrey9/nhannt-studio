<?php
declare(strict_types=1);

/**
 * PressCraft Dynamic Banner Configurator — Production PHP 8 / MySQL 8 REST API
 *
 * Endpoints (via ?route=... or clean URL rewrites):
 *   GET  /config        -> Returns storefront settings, materials, and finishings
 *   POST /admin/config  -> Updates settings, materials, and finishings atomically (Admin auth required)
 *   POST /orders        -> Validates dimensions/artwork, recalculates prices server-side, stores order
 *
 * Security invariants:
 *   - 100% PDO prepared statements (EMULATE_PREPARES = false)
 *   - NEVER trusts client-supplied area, material cost, finishing cost, or grand total
 *   - Server-side MIME inspection via finfo + extension whitelist + byte-size ceiling
 *   - Transactional Admin configuration updates with strict schema validation
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    $configFile = __DIR__ . '/config.example.php';
}
/** @var array<string, mixed> $appConfig */
$appConfig = require $configFile;

applyCorsHeaders($appConfig['cors_origins'] ?? []);

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

try {
    $pdo = createPdoConnection($appConfig['db']);
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $route = resolveRoute();

    if ($method === 'GET' && $route === 'config') {
        handleGetConfig($pdo);
    } elseif ($method === 'POST' && $route === 'admin/config') {
        requireAdminAuth((string) ($appConfig['admin_api_key'] ?? ''));
        handleSaveAdminConfig($pdo);
    } elseif ($method === 'POST' && $route === 'orders') {
        handleCreateOrder($pdo, (string) ($appConfig['upload_dir'] ?? (__DIR__ . '/uploads')));
    } else {
        jsonResponse(404, [
            'ok' => false,
            'error' => 'Endpoint not found.',
            'routes' => ['GET /config', 'POST /admin/config', 'POST /orders'],
        ]);
    }
} catch (HttpValidationException $e) {
    jsonResponse($e->statusCode, [
        'ok' => false,
        'error' => $e->getMessage(),
        'field_errors' => $e->fieldErrors,
    ]);
} catch (Throwable $e) {
    error_log('[PressCraft API] ' . $e->getMessage());
    jsonResponse(500, [
        'ok' => false,
        'error' => 'Internal server error. Check server error logs for details.',
    ]);
}

// ============================================================================
// Route Handlers
// ============================================================================

function handleGetConfig(PDO $pdo): void
{
    $includeInactive = isset($_GET['include_inactive']) && $_GET['include_inactive'] === '1';
    jsonResponse(200, [
        'ok' => true,
        'data' => fetchFullConfig($pdo, $includeInactive),
    ]);
}

function handleSaveAdminConfig(PDO $pdo): void
{
    $payload = readJsonBody();

    $settingsIn = $payload['settings'] ?? null;
    $materialsIn = $payload['materials'] ?? null;
    $finishingsIn = $payload['finishings'] ?? null;

    if (!is_array($settingsIn) || !is_array($materialsIn) || !is_array($finishingsIn)) {
        throw new HttpValidationException(422, 'Payload must include settings, materials, and finishings.');
    }

    // Validate dimension & upload guardrails
    $minW = round((float) ($settingsIn['minWidthCm'] ?? $settingsIn['min_width_cm'] ?? 0), 2);
    $maxW = round((float) ($settingsIn['maxWidthCm'] ?? $settingsIn['max_width_cm'] ?? 0), 2);
    $minH = round((float) ($settingsIn['minHeightCm'] ?? $settingsIn['min_height_cm'] ?? 0), 2);
    $maxH = round((float) ($settingsIn['maxHeightCm'] ?? $settingsIn['max_height_cm'] ?? 0), 2);
    $maxUploadMb = (int) ($settingsIn['maxUploadMb'] ?? $settingsIn['max_upload_mb'] ?? 25);
    $eyeletsSpacingCm = max(15, min(200, (int) ($settingsIn['eyeletsSpacingCm'] ?? 50)));

    $errors = [];
    if ($minW <= 0 || $maxW <= $minW) {
        $errors['width_bounds'] = 'Max width must be strictly greater than Min width (> 0 cm).';
    }
    if ($minH <= 0 || $maxH <= $minH) {
        $errors['height_bounds'] = 'Max height must be strictly greater than Min height (> 0 cm).';
    }
    if ($maxUploadMb < 1 || $maxUploadMb > 500) {
        $errors['max_upload_mb'] = 'Max upload size must be between 1 MB and 500 MB.';
    }

    $allowedExtsRaw = $settingsIn['allowedExtensions'] ?? $settingsIn['allowed_extensions'] ?? ['png', 'jpg', 'jpeg', 'pdf', 'svg', 'ai', 'eps'];
    $safeWhitelist = ['png', 'jpg', 'jpeg', 'pdf', 'svg', 'ai', 'eps'];
    $allowedExts = array_values(array_unique(array_filter(
        array_map(static fn($ext): string => strtolower(trim((string) $ext, " .\t\n\r")), (array) $allowedExtsRaw),
        static fn(string $ext): bool => in_array($ext, $safeWhitelist, true)
    )));
    if (count($allowedExts) === 0) {
        $errors['allowed_extensions'] = 'At least one supported artwork format must be enabled.';
    }

    $activeMaterials = 0;
    foreach ($materialsIn as $idx => $mat) {
        $name = trim((string) ($mat['name'] ?? ''));
        $price = (float) ($mat['pricePerSqm'] ?? $mat['price_per_sqm'] ?? -1);
        if ($name === '') {
            $errors["materials.$idx.name"] = 'Material name is required.';
        }
        if ($price < 0 || $price > 10000) {
            $errors["materials.$idx.price"] = 'Material price per m² must be between 0 and 10,000.';
        }
        if (!empty($mat['active'] ?? $mat['is_active'] ?? true)) {
            $activeMaterials++;
        }
    }
    if ($activeMaterials < 1) {
        $errors['materials'] = 'At least one active banner material is required.';
    }

    $validPricingTypes = ['flat', 'per_perimeter_m', 'per_width_m'];
    $validOverlays = ['hem', 'pole_pockets', 'eyelets', 'none'];
    foreach ($finishingsIn as $idx => $fin) {
        $name = trim((string) ($fin['name'] ?? ''));
        $price = (float) ($fin['price'] ?? -1);
        $pType = (string) ($fin['pricingType'] ?? $fin['pricing_type'] ?? 'flat');
        $overlay = (string) ($fin['previewOverlay'] ?? $fin['preview_overlay'] ?? 'none');
        if ($name === '') {
            $errors["finishings.$idx.name"] = 'Finishing option name is required.';
        }
        if ($price < 0 || $price > 10000) {
            $errors["finishings.$idx.price"] = 'Finishing price must be non-negative.';
        }
        if (!in_array($pType, $validPricingTypes, true)) {
            $errors["finishings.$idx.pricing_type"] = 'Invalid finishing pricing type.';
        }
        if (!in_array($overlay, $validOverlays, true)) {
            $errors["finishings.$idx.preview_overlay"] = 'Invalid preview overlay type.';
        }
    }

    if (!empty($errors)) {
        throw new HttpValidationException(422, 'Configuration validation failed.', $errors);
    }

    $pdo->beginTransaction();
    try {
        // 1. Update singleton settings row
        $stmtSettings = $pdo->prepare(
            'UPDATE banner_settings
             SET min_width_cm = :min_w,
                 max_width_cm = :max_w,
                 min_height_cm = :min_h,
                 max_height_cm = :max_h,
                 max_upload_mb = :max_mb,
                 allowed_extensions = :exts,
                 eyelets_spacing_cm = :eyelet_spacing
             WHERE id = 1'
        );
        $stmtSettings->execute([
            ':min_w' => $minW,
            ':max_w' => $maxW,
            ':min_h' => $minH,
            ':max_h' => $maxH,
            ':max_mb' => $maxUploadMb,
            ':exts' => json_encode($allowedExts, JSON_THROW_ON_ERROR),
            ':eyelet_spacing' => $eyeletsSpacingCm,
        ]);

        // 2. Upsert materials & deactivate removed slugs (preserving foreign keys on historic orders)
        $seenMatSlugs = [];
        $stmtUpsertMat = $pdo->prepare(
            'INSERT INTO banner_materials
                (slug, name, spec_badge, description, texture_type, price_per_sqm, is_active, sort_order)
             VALUES
                (:slug, :name, :spec, :descr, :tex, :price, :active, :sort_order)
             ON DUPLICATE KEY UPDATE
                name = VALUES(name),
                spec_badge = VALUES(spec_badge),
                description = VALUES(description),
                texture_type = VALUES(texture_type),
                price_per_sqm = VALUES(price_per_sqm),
                is_active = VALUES(is_active),
                sort_order = VALUES(sort_order)'
        );

        foreach (array_values($materialsIn) as $idx => $mat) {
            $slug = sanitizeSlug((string) ($mat['slug'] ?? $mat['id'] ?? $mat['name']), 'mat-' . ($idx + 1));
            $seenMatSlugs[] = $slug;
            $texture = in_array((string) ($mat['textureType'] ?? $mat['texture_type'] ?? 'vinyl'), ['vinyl', 'matte', 'mesh', 'fabric'], true)
                ? (string) ($mat['textureType'] ?? $mat['texture_type'] ?? 'vinyl')
                : 'vinyl';

            $stmtUpsertMat->execute([
                ':slug' => $slug,
                ':name' => mb_substr(trim((string) $mat['name']), 0, 140),
                ':spec' => mb_substr(trim((string) ($mat['specBadge'] ?? $mat['spec_badge'] ?? '')), 0, 80),
                ':descr' => mb_substr(trim((string) ($mat['description'] ?? '')), 0, 255),
                ':tex' => $texture,
                ':price' => round((float) ($mat['pricePerSqm'] ?? $mat['price_per_sqm']), 2),
                ':active' => !empty($mat['active'] ?? $mat['is_active'] ?? true) ? 1 : 0,
                ':sort_order' => $idx + 1,
            ]);
        }

        deactivateMissingSlugs($pdo, 'banner_materials', $seenMatSlugs);

        // 3. Upsert finishings & deactivate removed slugs
        $seenFinSlugs = [];
        $stmtUpsertFin = $pdo->prepare(
            'INSERT INTO banner_finishings
                (slug, name, description, pricing_type, price, preview_overlay, is_active, default_selected, sort_order)
             VALUES
                (:slug, :name, :descr, :ptype, :price, :overlay, :active, :def_sel, :sort_order)
             ON DUPLICATE KEY UPDATE
                name = VALUES(name),
                description = VALUES(description),
                pricing_type = VALUES(pricing_type),
                price = VALUES(price),
                preview_overlay = VALUES(preview_overlay),
                is_active = VALUES(is_active),
                default_selected = VALUES(default_selected),
                sort_order = VALUES(sort_order)'
        );

        foreach (array_values($finishingsIn) as $idx => $fin) {
            $slug = sanitizeSlug((string) ($fin['slug'] ?? $fin['id'] ?? $fin['name']), 'fin-' . ($idx + 1));
            $seenFinSlugs[] = $slug;

            $stmtUpsertFin->execute([
                ':slug' => $slug,
                ':name' => mb_substr(trim((string) $fin['name']), 0, 120),
                ':descr' => mb_substr(trim((string) ($fin['description'] ?? '')), 0, 255),
                ':ptype' => (string) ($fin['pricingType'] ?? $fin['pricing_type'] ?? 'flat'),
                ':price' => round((float) $fin['price'], 2),
                ':overlay' => (string) ($fin['previewOverlay'] ?? $fin['preview_overlay'] ?? 'none'),
                ':active' => !empty($fin['active'] ?? $fin['is_active'] ?? true) ? 1 : 0,
                ':def_sel' => !empty($fin['defaultSelected'] ?? $fin['default_selected'] ?? false) ? 1 : 0,
                ':sort_order' => $idx + 1,
            ]);
        }

        deactivateMissingSlugs($pdo, 'banner_finishings', $seenFinSlugs);

        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }

    jsonResponse(200, [
        'ok' => true,
        'message' => 'Configuration saved to MySQL.',
        'data' => fetchFullConfig($pdo, true),
    ]);
}

function handleCreateOrder(PDO $pdo, string $uploadDir): void
{
    $isMultipart = str_contains(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'multipart/form-data');
    $input = $isMultipart ? $_POST : readJsonBody();

    $config = fetchFullConfig($pdo, false);
    $settings = $config['settings'];

    // 1. Validate dimensions against authoritative MySQL limits
    $widthCm = round((float) ($input['widthCm'] ?? $input['width_cm'] ?? 0), 2);
    $heightCm = round((float) ($input['heightCm'] ?? $input['height_cm'] ?? 0), 2);
    $quantity = (int) ($input['quantity'] ?? 1);
    $materialKey = trim((string) ($input['materialSlug'] ?? $input['material_slug'] ?? $input['materialId'] ?? ''));

    $rawFinishings = $input['finishingSlugs'] ?? $input['finishings'] ?? [];
    if (is_string($rawFinishings)) {
        $decoded = json_decode($rawFinishings, true);
        $rawFinishings = is_array($decoded) ? $decoded : [];
    }
    $requestedFinishingSlugs = array_values(array_unique(array_map('strval', (array) $rawFinishings)));

    $fieldErrors = [];
    if ($widthCm < $settings['minWidthCm'] || $widthCm > $settings['maxWidthCm']) {
        $fieldErrors['widthCm'] = sprintf(
            'Width must be between %.0f cm and %.0f cm.',
            $settings['minWidthCm'],
            $settings['maxWidthCm']
        );
    }
    if ($heightCm < $settings['minHeightCm'] || $heightCm > $settings['maxHeightCm']) {
        $fieldErrors['heightCm'] = sprintf(
            'Height must be between %.0f cm and %.0f cm.',
            $settings['minHeightCm'],
            $settings['maxHeightCm']
        );
    }
    if ($quantity < 1 || $quantity > 500) {
        $fieldErrors['quantity'] = 'Quantity must be between 1 and 500.';
    }

    // 2. Lookup authoritative active material from MySQL
    $stmtMat = $pdo->prepare(
        'SELECT id, slug, name, price_per_sqm
         FROM banner_materials
         WHERE is_active = 1 AND (slug = :slug OR CAST(id AS CHAR) = :id_str)
         LIMIT 1'
    );
    $stmtMat->execute([':slug' => $materialKey, ':id_str' => $materialKey]);
    $material = $stmtMat->fetch();
    if (!$material) {
        $fieldErrors['material'] = 'Selected banner material is invalid or no longer active.';
    }

    // 3. Authoritative artwork upload validation (if a file is attached)
    $artworkMeta = [
        'original_name' => null,
        'stored_name' => null,
        'mime' => null,
        'size_bytes' => null,
    ];
    if ($isMultipart && isset($_FILES['artwork']) && $_FILES['artwork']['error'] !== UPLOAD_ERR_NO_FILE) {
        $artworkMeta = processUploadedArtwork(
            $_FILES['artwork'],
            (int) $settings['maxUploadMb'],
            $settings['allowedExtensions'],
            $uploadDir
        );
    }

    if (!empty($fieldErrors)) {
        throw new HttpValidationException(422, 'Order validation failed.', $fieldErrors);
    }

    // 4. Authoritative Server-Side Pricing Engine (NEVER trusts client totals!)
    $widthM = $widthCm / 100.0;
    $heightM = $heightCm / 100.0;
    $areaSqm = round($widthM * $heightM, 4);
    $perimeterM = round(2.0 * ($widthM + $heightM), 4);
    $doubleWidthM = round(2.0 * $widthM, 4);

    $materialRate = (float) $material['price_per_sqm'];
    $materialCost = round($areaSqm * $materialRate, 2);

    $finishingBreakdown = [];
    $finishingTotal = 0.0;

    if (count($requestedFinishingSlugs) > 0) {
        $placeholders = implode(',', array_fill(0, count($requestedFinishingSlugs), '?'));
        $stmtFin = $pdo->prepare(
            "SELECT id, slug, name, pricing_type, price
             FROM banner_finishings
             WHERE is_active = 1 AND slug IN ($placeholders)
             ORDER BY sort_order ASC"
        );
        $stmtFin->execute($requestedFinishingSlugs);
        $activeFinishings = $stmtFin->fetchAll();

        foreach ($activeFinishings as $fin) {
            $rate = (float) $fin['price'];
            $cost = match ($fin['pricing_type']) {
                'per_perimeter_m' => round($perimeterM * $rate, 2),
                'per_width_m'     => round($doubleWidthM * $rate, 2),
                default           => round($rate, 2),
            };
            $finishingTotal = round($finishingTotal + $cost, 2);
            $finishingBreakdown[] = [
                'slug' => $fin['slug'],
                'name' => $fin['name'],
                'pricingType' => $fin['pricing_type'],
                'rate' => $rate,
                'calculatedCost' => $cost,
            ];
        }
    }

    $unitTotal = round($materialCost + $finishingTotal, 2);
    $grandTotal = round($unitTotal * $quantity, 2);

    $orderRef = 'BNR-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
    $customerName = mb_substr(trim((string) ($input['customerName'] ?? $input['customer_name'] ?? '')), 0, 140);
    $customerEmail = mb_substr(trim((string) ($input['customerEmail'] ?? $input['customer_email'] ?? '')), 0, 190);
    $artworkNotes = mb_substr(trim((string) ($input['artworkNotes'] ?? $input['artwork_notes'] ?? '')), 0, 2000);

    // 5. Persist order snapshot via PDO prepared statement
    $stmtInsert = $pdo->prepare(
        'INSERT INTO banner_orders (
            order_ref, customer_name, customer_email,
            width_cm, height_cm, area_sqm, perimeter_m,
            material_id, material_name_snapshot, material_rate_snapshot,
            finishings_snapshot, quantity,
            material_cost, finishing_cost, unit_total, grand_total,
            artwork_original_name, artwork_stored_name, artwork_mime, artwork_size_bytes, artwork_notes
        ) VALUES (
            :ref, :cname, :cemail,
            :w_cm, :h_cm, :area, :perim,
            :mat_id, :mat_name, :mat_rate,
            :fin_json, :qty,
            :mat_cost, :fin_cost, :unit_total, :grand_total,
            :art_orig, :art_stored, :art_mime, :art_size, :art_notes
        )'
    );

    $stmtInsert->execute([
        ':ref' => $orderRef,
        ':cname' => $customerName,
        ':cemail' => $customerEmail,
        ':w_cm' => $widthCm,
        ':h_cm' => $heightCm,
        ':area' => $areaSqm,
        ':perim' => $perimeterM,
        ':mat_id' => (int) $material['id'],
        ':mat_name' => $material['name'],
        ':mat_rate' => $materialRate,
        ':fin_json' => json_encode($finishingBreakdown, JSON_THROW_ON_ERROR),
        ':qty' => $quantity,
        ':mat_cost' => $materialCost,
        ':fin_cost' => $finishingTotal,
        ':unit_total' => $unitTotal,
        ':grand_total' => $grandTotal,
        ':art_orig' => $artworkMeta['original_name'],
        ':art_stored' => $artworkMeta['stored_name'],
        ':art_mime' => $artworkMeta['mime'],
        ':art_size' => $artworkMeta['size_bytes'],
        ':art_notes' => $artworkNotes !== '' ? $artworkNotes : null,
    ]);

    jsonResponse(201, [
        'ok' => true,
        'order' => [
            'orderRef' => $orderRef,
            'status' => 'pending',
            'dimensions' => [
                'widthCm' => $widthCm,
                'heightCm' => $heightCm,
                'areaSqm' => round($areaSqm, 2),
                'perimeterM' => round($perimeterM, 2),
            ],
            'material' => [
                'slug' => $material['slug'],
                'name' => $material['name'],
                'ratePerSqm' => $materialRate,
                'cost' => $materialCost,
            ],
            'finishings' => $finishingBreakdown,
            'pricing' => [
                'currency' => $settings['currencyCode'],
                'materialCost' => $materialCost,
                'finishingCost' => $finishingTotal,
                'unitTotal' => $unitTotal,
                'quantity' => $quantity,
                'grandTotal' => $grandTotal,
                'authoritativeServerCalculated' => true,
            ],
            'artwork' => $artworkMeta['original_name'] !== null ? [
                'originalName' => $artworkMeta['original_name'],
                'mime' => $artworkMeta['mime'],
                'sizeBytes' => $artworkMeta['size_bytes'],
            ] : null,
        ],
    ]);
}

// ============================================================================
// Helpers & Security Utilities
// ============================================================================

/**
 * @param array<string, mixed> $file
 * @param list<string> $allowedExtensions
 * @return array{original_name:string, stored_name:string, mime:string, size_bytes:int}
 */
function processUploadedArtwork(array $file, int $maxUploadMb, array $allowedExtensions, string $uploadDir): array
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new HttpValidationException(422, 'Artwork upload failed with PHP upload error code ' . (int) $file['error'], [
            'artwork' => 'Upload failed or exceeded server upload_max_filesize.',
        ]);
    }

    $sizeBytes = (int) ($file['size'] ?? 0);
    $maxBytes = $maxUploadMb * 1024 * 1024;
    if ($sizeBytes <= 0 || $sizeBytes > $maxBytes) {
        throw new HttpValidationException(422, "Artwork exceeds maximum allowed size of {$maxUploadMb} MB.", [
            'artwork' => "File size must be under {$maxUploadMb} MB.",
        ]);
    }

    $originalName = basename((string) ($file['name'] ?? 'artwork'));
    $ext = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));
    if (!in_array($ext, $allowedExtensions, true)) {
        throw new HttpValidationException(422, 'Unsupported artwork format.', [
            'artwork' => 'Allowed formats: ' . strtoupper(implode(', ', $allowedExtensions)),
        ]);
    }

    $tmpPath = (string) ($file['tmp_name'] ?? '');
    if (!is_uploaded_file($tmpPath)) {
        throw new HttpValidationException(400, 'Invalid upload payload.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $detectedMime = (string) $finfo->file($tmpPath);

    $allowedMimesByExt = [
        'png'  => ['image/png'],
        'jpg'  => ['image/jpeg'],
        'jpeg' => ['image/jpeg'],
        'pdf'  => ['application/pdf'],
        'svg'  => ['image/svg+xml', 'text/plain', 'text/xml', 'application/xml'],
        'ai'   => ['application/pdf', 'application/postscript', 'application/octet-stream'],
        'eps'  => ['application/postscript', 'image/x-eps', 'text/plain', 'application/octet-stream'],
    ];

    $validMimes = $allowedMimesByExt[$ext] ?? [];
    if (!in_array($detectedMime, $validMimes, true)) {
        throw new HttpValidationException(422, 'File MIME type does not match its extension.', [
            'artwork' => "File content ({$detectedMime}) is not valid for .{$ext}.",
        ]);
    }

    if (!is_dir($uploadDir) && !mkdir($uploadDir, 0750, true) && !is_dir($uploadDir)) {
        throw new RuntimeException('Unable to create artwork upload directory.');
    }

    $storedName = date('Ymd_His') . '_' . bin2hex(random_bytes(12)) . '.' . $ext;
    $destination = rtrim($uploadDir, '/\\') . DIRECTORY_SEPARATOR . $storedName;

    if (!move_uploaded_file($tmpPath, $destination)) {
        throw new RuntimeException('Failed to store uploaded artwork.');
    }

    return [
        'original_name' => mb_substr($originalName, 0, 255),
        'stored_name' => $storedName,
        'mime' => $detectedMime,
        'size_bytes' => $sizeBytes,
    ];
}

/**
 * @return array<string, mixed>
 */
function fetchFullConfig(PDO $pdo, bool $includeInactive): array
{
    $settingsRow = $pdo->query('SELECT * FROM banner_settings WHERE id = 1')->fetch();
    if (!$settingsRow) {
        throw new RuntimeException('banner_settings table is not seeded.');
    }

    $matSql = 'SELECT id, slug, name, spec_badge, description, texture_type, price_per_sqm, is_active, sort_order
               FROM banner_materials' . ($includeInactive ? '' : ' WHERE is_active = 1') . '
               ORDER BY sort_order ASC, id ASC';
    $finSql = 'SELECT id, slug, name, description, pricing_type, price, preview_overlay, is_active, default_selected, sort_order
               FROM banner_finishings' . ($includeInactive ? '' : ' WHERE is_active = 1') . '
               ORDER BY sort_order ASC, id ASC';

    $materials = array_map(static fn(array $r): array => [
        'id' => (int) $r['id'],
        'slug' => $r['slug'],
        'name' => $r['name'],
        'specBadge' => $r['spec_badge'],
        'description' => $r['description'],
        'textureType' => $r['texture_type'],
        'pricePerSqm' => (float) $r['price_per_sqm'],
        'active' => (bool) $r['is_active'],
        'sortOrder' => (int) $r['sort_order'],
    ], $pdo->query($matSql)->fetchAll());

    $finishings = array_map(static fn(array $r): array => [
        'id' => (int) $r['id'],
        'slug' => $r['slug'],
        'name' => $r['name'],
        'description' => $r['description'],
        'pricingType' => $r['pricing_type'],
        'price' => (float) $r['price'],
        'previewOverlay' => $r['preview_overlay'],
        'active' => (bool) $r['is_active'],
        'defaultSelected' => (bool) $r['default_selected'],
        'sortOrder' => (int) $r['sort_order'],
    ], $pdo->query($finSql)->fetchAll());

    $allowedExts = json_decode((string) $settingsRow['allowed_extensions'], true);
    if (!is_array($allowedExts)) {
        $allowedExts = ['png', 'jpg', 'jpeg', 'pdf', 'svg', 'ai', 'eps'];
    }

    return [
        'settings' => [
            'storeName' => $settingsRow['store_name'],
            'currencyCode' => $settingsRow['currency_code'],
            'currencySymbol' => $settingsRow['currency_symbol'],
            'minWidthCm' => (float) $settingsRow['min_width_cm'],
            'maxWidthCm' => (float) $settingsRow['max_width_cm'],
            'minHeightCm' => (float) $settingsRow['min_height_cm'],
            'maxHeightCm' => (float) $settingsRow['max_height_cm'],
            'maxUploadMb' => (int) $settingsRow['max_upload_mb'],
            'allowedExtensions' => $allowedExts,
            'eyeletsSpacingCm' => (int) $settingsRow['eyelets_spacing_cm'],
            'bleedMm' => (int) $settingsRow['bleed_mm'],
            'safeZoneMm' => (int) $settingsRow['safe_zone_mm'],
        ],
        'materials' => $materials,
        'finishings' => $finishings,
    ];
}

/**
 * @param list<string> $keepSlugs
 */
function deactivateMissingSlugs(PDO $pdo, string $table, array $keepSlugs): void
{
    if (!in_array($table, ['banner_materials', 'banner_finishings'], true)) {
        throw new InvalidArgumentException('Invalid table name.');
    }
    if (count($keepSlugs) === 0) {
        $pdo->exec("UPDATE {$table} SET is_active = 0");
        return;
    }
    $placeholders = implode(',', array_fill(0, count($keepSlugs), '?'));
    $stmt = $pdo->prepare("UPDATE {$table} SET is_active = 0 WHERE slug NOT IN ({$placeholders})");
    $stmt->execute($keepSlugs);
}

/**
 * @param array<string, mixed> $db
 */
function createPdoConnection(array $db): PDO
{
    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=%s',
        $db['host'],
        (int) $db['port'],
        $db['name'],
        $db['charset'] ?? 'utf8mb4'
    );

    return new PDO($dsn, (string) $db['user'], (string) $db['pass'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
}

function requireAdminAuth(string $expectedKey): void
{
    $provided = (string) ($_SERVER['HTTP_X_ADMIN_KEY'] ?? '');
    if ($expectedKey === '' || $provided === '' || !hash_equals($expectedKey, $provided)) {
        throw new HttpValidationException(401, 'Unauthorized: valid X-Admin-Key header is required.');
    }
}

function resolveRoute(): string
{
    if (!empty($_GET['route'])) {
        return trim((string) $_GET['route'], '/');
    }
    $pathInfo = trim((string) ($_SERVER['PATH_INFO'] ?? ''), '/');
    if ($pathInfo !== '') {
        return $pathInfo;
    }
    return 'config';
}

/**
 * @return array<string, mixed>
 */
function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        throw new HttpValidationException(400, 'Malformed JSON request body.');
    }
    return $decoded;
}

function sanitizeSlug(string $value, string $fallback): string
{
    $slug = strtolower(trim(preg_replace('/[^a-zA-Z0-9]+/', '-', $value) ?? '', '-'));
    return $slug !== '' ? substr($slug, 0, 64) : $fallback;
}

/**
 * @param list<string> $allowedOrigins
 */
function applyCorsHeaders(array $allowedOrigins): void
{
    $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
        header("Access-Control-Allow-Origin: {$origin}");
        header('Vary: Origin');
    }
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-Admin-Key');
}

/**
 * @param array<string, mixed> $body
 */
function jsonResponse(int $statusCode, array $body): void
{
    http_response_code($statusCode);
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    exit;
}

final class HttpValidationException extends RuntimeException
{
    /**
     * @param array<string, string> $fieldErrors
     */
    public function __construct(
        public readonly int $statusCode,
        string $message,
        public readonly array $fieldErrors = []
    ) {
        parent::__construct($message);
    }
}
