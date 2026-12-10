-- Clés API utilisateurs (auth.useAPIKey sur `users`), utilisées par le serveur MCP /api/mcp.
-- Additif uniquement : 3 colonnes nullables sur `users` et sur son historique `_users_v`.
-- Le projet utilise `push: false` : ce schéma est à appliquer à la main (une seule fois par base),
-- AVANT de déployer le code qui active useAPIKey.
BEGIN;

ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "api_key" varchar;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "api_key_last4" varchar;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "api_key_index" varchar;

ALTER TABLE "_users_v" ADD COLUMN IF NOT EXISTS "version_api_key" varchar;
ALTER TABLE "_users_v" ADD COLUMN IF NOT EXISTS "version_api_key_last4" varchar;
ALTER TABLE "_users_v" ADD COLUMN IF NOT EXISTS "version_api_key_index" varchar;

COMMIT;
