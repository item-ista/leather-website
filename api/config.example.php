<?php
// Copy to config.local.php and set values from Hostinger hPanel. Never commit credentials.
return [
    'db_host' => 'localhost',
    'db_port' => 3306,
    'db_name' => 'u123456789_primejackets',
    'db_user' => 'u123456789_store',
    'db_password' => 'REPLACE_WITH_DATABASE_PASSWORD',
    'site_url' => 'https://your-domain.com',
    'mail_enabled' => false,
    'mail_from' => 'orders@your-domain.com',
    'session_name' => 'prime_jackets_session',
];
