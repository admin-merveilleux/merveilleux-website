import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Supprime les tables que la configuration ne connaît plus : études de cas et services
 * (collections retirées), ancien global de réservation et sessions Payload (désactivées).
 * Sans effet sur une base neuve.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels"
      DROP COLUMN IF EXISTS "case_studies_id",
      DROP COLUMN IF EXISTS "services_id";

    DROP TABLE IF EXISTS
      "_case_studies_v_version_metrics_locales", "_case_studies_v_version_metrics",
      "_case_studies_v_version_screens_locales", "_case_studies_v_version_screens",
      "_case_studies_v_locales", "_case_studies_v_rels", "_case_studies_v",
      "case_studies_metrics_locales", "case_studies_metrics",
      "case_studies_screens_locales", "case_studies_screens",
      "case_studies_locales", "case_studies_rels", "case_studies",
      "_services_v_version_benefits", "_services_v_version_deliverables",
      "_services_v_locales", "_services_v_rels", "_services_v",
      "services_benefits", "services_deliverables", "services_locales", "services_rels", "services",
      "booking_settings_rels", "booking_settings",
      "_users_v_version_sessions", "users_sessions";
  `)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Les tables supprimées ne se recréent pas : restaurer une sauvegarde si nécessaire.
  throw new Error('Cette suppression ne peut pas être annulée.')
}
