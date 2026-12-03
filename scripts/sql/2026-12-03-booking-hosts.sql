-- Personnes reçues (collection `booking-hosts`) + colonne `host` sur les réservations.
-- Additif uniquement. Remplace le global `booking-settings` (jamais rempli : ses tables restent, inutilisées).
-- Le projet utilise `push: false` : ce schéma est à appliquer à la main (une seule fois par base).
BEGIN;

CREATE TABLE "booking_hosts" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" varchar NOT NULL,
  "slug" varchar NOT NULL,
  "calendar_owner" varchar NOT NULL,
  "active" boolean DEFAULT true,
  "slot_minutes" numeric DEFAULT 30 NOT NULL,
  "min_notice_hours" numeric DEFAULT 4,
  "horizon_days" numeric DEFAULT 30,
  "day_start" varchar DEFAULT '10:00' NOT NULL,
  "day_end" varchar DEFAULT '17:00' NOT NULL,
  "monday" boolean DEFAULT true,
  "tuesday" boolean DEFAULT true,
  "wednesday" boolean DEFAULT true,
  "thursday" boolean DEFAULT true,
  "friday" boolean DEFAULT true,
  "saturday" boolean DEFAULT false,
  "sunday" boolean DEFAULT false,
  "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX "booking_hosts_slug_idx" ON "booking_hosts" USING btree ("slug");
CREATE INDEX "booking_hosts_updated_at_idx" ON "booking_hosts" USING btree ("updated_at");
CREATE INDEX "booking_hosts_created_at_idx" ON "booking_hosts" USING btree ("created_at");

CREATE TABLE "booking_hosts_rels" (
  "id" serial PRIMARY KEY NOT NULL,
  "order" integer,
  "parent_id" integer NOT NULL,
  "path" varchar NOT NULL,
  "users_id" integer
);
ALTER TABLE "booking_hosts_rels" ADD CONSTRAINT "booking_hosts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "booking_hosts"("id") ON DELETE CASCADE;
ALTER TABLE "booking_hosts_rels" ADD CONSTRAINT "booking_hosts_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "users"("id") ON DELETE CASCADE;
CREATE INDEX "booking_hosts_rels_order_idx" ON "booking_hosts_rels" USING btree ("order");
CREATE INDEX "booking_hosts_rels_parent_idx" ON "booking_hosts_rels" USING btree ("parent_id");
CREATE INDEX "booking_hosts_rels_path_idx" ON "booking_hosts_rels" USING btree ("path");
CREATE INDEX "booking_hosts_rels_users_id_idx" ON "booking_hosts_rels" USING btree ("users_id");

ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "booking_hosts_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_booking_hosts_fk" FOREIGN KEY ("booking_hosts_id") REFERENCES "booking_hosts"("id") ON DELETE CASCADE;
CREATE INDEX "payload_locked_documents_rels_booking_hosts_id_idx" ON "payload_locked_documents_rels" USING btree ("booking_hosts_id");

ALTER TABLE "reservations" ADD COLUMN "host" varchar;
UPDATE "reservations" SET "host" = 'celestin' WHERE "host" IS NULL;

INSERT INTO "booking_hosts" ("name", "slug", "calendar_owner") VALUES
  ('Célestin Lebéhot', 'celestin', 'celestin@merveilleux.design'),
  ('Jessy Nankou', 'jessy', 'jessy@merveilleux.design');

COMMIT;
