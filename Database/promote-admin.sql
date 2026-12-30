-- Register your owner account on YOUR storefront first.
-- Replace the placeholder below with the exact owner email you control.
-- Run manually in your private Hostinger phpMyAdmin. This does not set a password.
UPDATE users
SET role = 'admin'
WHERE email = 'REPLACE_WITH_YOUR_REGISTERED_OWNER_EMAIL'
LIMIT 1;
