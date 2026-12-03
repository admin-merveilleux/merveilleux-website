import type { CollectionConfig } from 'payload'

import { authenticated } from '@/access/authenticated'

/**
 * Rendez-vous réservés depuis le site. Les lignes sont créées par le serveur au moment
 * de la réservation (l'événement Google Agenda reste la référence pour l'agenda).
 * Données personnelles : lecture et modification réservées à l'équipe connectée.
 */
export const Reservations: CollectionConfig = {
  slug: 'reservations',
  labels: { singular: 'Réservation', plural: 'Réservations' },
  admin: {
    group: 'Réservations',
    useAsTitle: 'name',
    defaultColumns: ['startAt', 'host', 'name', 'email', 'company', 'meetLink'],
    description: 'Rendez-vous pris depuis la page Contact du site.',
  },
  defaultSort: '-startAt',
  // Pas d'historique de versions : des données de suivi, pas du contenu éditorial.
  versions: false,
  access: {
    read: authenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'startAt', type: 'date', label: 'Début', required: true, admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' }, width: '50%' } },
        { name: 'endAt', type: 'date', label: 'Fin', required: true, admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' }, width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', label: 'Nom', required: true, admin: { width: '50%' } },
        { name: 'email', type: 'email', label: 'E-mail', required: true, admin: { width: '50%' } },
      ],
    },
    { name: 'host', type: 'text', label: 'Rendez-vous avec', admin: { readOnly: true, description: 'Identifiant de la personne (celestin, jessy…).' } },
    { name: 'company', type: 'text', label: 'Entreprise ou produit' },
    {
      type: 'row',
      fields: [
        { name: 'situation', type: 'text', label: 'Situation', admin: { width: '50%' } },
        { name: 'budget', type: 'text', label: 'Budget envisagé', admin: { width: '50%' } },
      ],
    },
    { name: 'message', type: 'textarea', label: 'Projet' },
    {
      type: 'row',
      fields: [
        { name: 'meetLink', type: 'text', label: 'Lien visio (Meet)', admin: { width: '50%' } },
        { name: 'googleEventId', type: 'text', label: 'Identifiant de l’événement Google', admin: { width: '50%', readOnly: true } },
      ],
    },
  ],
}
