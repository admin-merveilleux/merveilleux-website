import type { GlobalConfig, TextFieldSingleValidation } from 'payload'

import { authenticated } from '@/access/authenticated'
import { TIME_PATTERN } from '@/lib/booking/config'

const timeField =
  (label: string): TextFieldSingleValidation =>
  (value) =>
    typeof value === 'string' && TIME_PATTERN.test(value) ? true : `${label} : format attendu HH:MM (ex. 09:30).`

export const BookingSettings: GlobalConfig = {
  slug: 'booking-settings',
  label: 'Réglages des réservations',
  admin: {
    group: 'Réservations',
    description:
      'Horaires et durée des rendez-vous proposés sur le site. Les indisponibilités (vacances, réunions…) se gèrent directement dans Google Agenda : tout événement « Occupé » retire les créneaux concernés.',
  },
  versions: false,
  access: {
    // Les réglages ne sont lus que côté serveur : pas d'accès public.
    read: authenticated,
    update: authenticated,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'slotMinutes',
          type: 'number',
          label: 'Durée d’un créneau (minutes)',
          defaultValue: 30,
          required: true,
          min: 5,
          max: 240,
          admin: { step: 5, width: '50%', description: 'Ex. 30 pour des rendez-vous d’une demi-heure.' },
        },
        {
          name: 'hostName',
          type: 'text',
          label: 'Nom de la personne reçue',
          defaultValue: 'Célestin Lebéhot',
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'dayStart',
          type: 'text',
          label: 'Disponible à partir de',
          defaultValue: '10:00',
          required: true,
          validate: timeField('Début'),
          admin: { width: '50%', placeholder: '10:00', description: 'Format HH:MM, heure de Paris.' },
        },
        {
          name: 'dayEnd',
          type: 'text',
          label: 'Jusqu’à (fin du dernier créneau)',
          defaultValue: '17:00',
          required: true,
          validate: ((value, { siblingData }) => {
            const start = (siblingData as { dayStart?: string } | undefined)?.dayStart
            if (typeof value !== 'string' || !TIME_PATTERN.test(value)) return 'Fin : format attendu HH:MM (ex. 17:00).'
            if (typeof start === 'string' && TIME_PATTERN.test(start) && value <= start) {
              return 'L’heure de fin doit être après l’heure de début.'
            }
            return true
          }) as TextFieldSingleValidation,
          admin: { width: '50%', placeholder: '17:00', description: 'Le dernier rendez-vous se termine à cette heure.' },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Jours de la semaine proposés',
      admin: { initCollapsed: false },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'monday', type: 'checkbox', label: 'Lundi', defaultValue: true },
            { name: 'tuesday', type: 'checkbox', label: 'Mardi', defaultValue: true },
            { name: 'wednesday', type: 'checkbox', label: 'Mercredi', defaultValue: true },
            { name: 'thursday', type: 'checkbox', label: 'Jeudi', defaultValue: true },
            { name: 'friday', type: 'checkbox', label: 'Vendredi', defaultValue: true },
            { name: 'saturday', type: 'checkbox', label: 'Samedi', defaultValue: false },
            { name: 'sunday', type: 'checkbox', label: 'Dimanche', defaultValue: false },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'minNoticeHours',
          type: 'number',
          label: 'Délai minimum (heures)',
          defaultValue: 4,
          min: 0,
          max: 336,
          admin: { width: '50%', description: 'Pas de réservation à moins de X heures.' },
        },
        {
          name: 'horizonDays',
          type: 'number',
          label: 'Réservable jusqu’à (jours)',
          defaultValue: 30,
          min: 1,
          max: 180,
          admin: { width: '50%', description: 'Jusqu’à combien de jours à l’avance.' },
        },
      ],
    },
    {
      name: 'calendarOwner',
      type: 'email',
      label: 'Agenda Google qui reçoit les rendez-vous',
      defaultValue: 'celestin@merveilleux.design',
      admin: {
        description:
          'Adresse Google Workspace. Le compte de service du site agit au nom de cette personne : ses événements « Occupé » bloquent les créneaux.',
      },
    },
  ],
}
