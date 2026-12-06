<?php
declare(strict_types=1);

/**
 * PressCraft Banner Configurator — Environment Configuration Example
 *
 * Copy this file to `config.php` and fill in your MySQL credentials & Admin key.
 * Never commit `config.php` to version control.
 */

return [
    'db' => [
        'host'    => getenv('BANNER_DB_HOST') ?: '127.0.0.1',
        'port'    => (int) (getenv('BANNER_DB_PORT') ?: 3306),
        'name'    => getenv('BANNER_DB_NAME') ?: 'banner_configurator',
        'user'    => getenv('BANNER_DB_USER') ?: 'banner_app',
        'pass'    => getenv('BANNER_DB_PASS') ?: 'REPLACE_WITH_STRONG_PASSWORD',
        'charset' => 'utf8mb4',
    ],

    // Used in X-Admin-Key header for POST /admin/config updates.
    // Generate a 64-char hex secret via: php -r "echo bin2hex(random_bytes(32));"
    'admin_api_key' => getenv('BANNER_ADMIN_KEY') ?: 'CHANGE_ME_BEFORE_PRODUCTION_64_HEX_CHARS',

    // Store uploaded customer artwork OUTSIDE public execution paths where possible.
    'upload_dir' => __DIR__ . '/uploads',

    // Allowed frontend origins for CORS (set your exact domain in production).
    'cors_origins' => [
        'http://localhost:8080',
        'http://127.0.0.1:8080',
        'https://yourdomain.com',
    ],
];
