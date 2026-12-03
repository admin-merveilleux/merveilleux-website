-- Réservations : collection `reservations` + global `booking-settings` (Payload).
-- Additif uniquement : 6 tables et 1 colonne nullable. Validé sur une branche Neon copiée de la production.
-- Le projet utilise `push: false` : ce schéma est à appliquer à la main (une seule fois par base).
BEGIN;

CREATE TABLE "reservations" (
  "id" serial PRIMARY KEY NOT NULL,
  "start_at" timestamp(3) with time zone NOT NULL,
  "end_at" timestamp(3) with time zone NOT NULL,
  "name" varchar NOT NULL,
  "email" varchar NOT NULL,
  "company" varchar,
  "situation" varchar,
  "budget" varchar,
  "message" varchar,
  "meet_link" varchar,
  "google_event_id" varchar,
  "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);
CREATE INDEX "reservations_updated_at_idx" ON "reservations" USING btree ("updated_at");
CREATE INDEX "reservations_created_at_idx" ON "reservations" USING btree ("created_at");

CREATE TABLE "reservations_rels" (
  "id" serial PRIMARY KEY NOT NULL,
  "order" integer,
  "parent_id" integer NOT NULL,
  "path" varchar NOT NULL,
  "users_id" integer
);
ALTER TABLE "reservations_rels" ADD CONSTRAINT "reservations_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "reservations"("id") ON DELETE CASCADE;
ALTER TABLE "reservations_rels" ADD CONSTRAINT "reservations_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "users"("id") ON DELETE CASCADE;
CREATE INDEX "reservations_rels_order_idx" ON "reservations_rels" USING btree ("order");
CREATE INDEX "reservations_rels_parent_idx" ON "reservations_rels" USING btree ("parent_id");
CREATE INDEX "reservations_rels_path_idx" ON "reservations_rels" USING btree ("path");
CREATE INDEX "reservations_rels_users_id_idx" ON "reservations_rels" USING btree ("users_id");

ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "reservations_id" integer;
ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reservations_fk" FOREIGN KEY ("reservations_id") REFERENCES "reservations"("id") ON DELETE CASCADE;
CREATE INDEX "payload_locked_documents_rels_reservations_id_idx" ON "payload_locked_documents_rels" USING btree ("reservations_id");

CREATE TABLE "booking_settings" (
  "id" serial PRIMARY KEY NOT NULL,
  "slot_minutes" numeric DEFAULT 30 NOT NULL,
  "host_name" varchar DEFAULT 'Célestin Lebéhot',
  "day_start" varchar DEFAULT '10:00' NOT NULL,
  "day_end" varchar DEFAULT '17:00' NOT NULL,
  "monday" boolean DEFAULT true,
  "tuesday" boolean DEFAULT true,
  "wednesday" boolean DEFAULT true,
  "thursday" boolean DEFAULT true,
  "friday" boolean DEFAULT true,
  "saturday" boolean DEFAULT false,
  "sunday" boolean DEFAULT false,
  "min_notice_hours" numeric DEFAULT 4,
  "horizon_days" numeric DEFAULT 30,
  "calendar_owner" varchar DEFAULT 'celestin@merveilleux.design',
  "updated_at" timestamp(3) with time zone,
  "created_at" timestamp(3) with time zone
);

CREATE TABLE "booking_settings_rels" (
  "id" serial PRIMARY KEY NOT NULL,
  "order" integer,
  "parent_id" integer NOT NULL,
  "path" varchar NOT NULL,
  "users_id" integer
);
ALTER TABLE "booking_settings_rels" ADD CONSTRAINT "booking_settings_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "booking_settings"("id") ON DELETE CASCADE;
ALTER TABLE "booking_settings_rels" ADD CONSTRAINT "booking_settings_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "users"("id") ON DELETE CASCADE;
CREATE INDEX "booking_settings_rels_order_idx" ON "booking_settings_rels" USING btree ("order");
CREATE INDEX "booking_settings_rels_parent_idx" ON "booking_settings_rels" USING btree ("parent_id");
CREATE INDEX "booking_settings_rels_path_idx" ON "booking_settings_rels" USING btree ("path");
CREATE INDEX "booking_settings_rels_users_id_idx" ON "booking_settings_rels" USING btree ("users_id");

COMMIT;
