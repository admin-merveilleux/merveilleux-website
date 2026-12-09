/**
 * Pages auteur du blog (/fr/blog/auteur/<slug>, /en/blog/author/<slug>).
 * Le nom, la photo et le LinkedIn viennent de Payload (collection Auteurs) ; la bio longue, les expertises
 * et le parcours sont écrits ici, en FR et en EN.
 * Célestin : parcours repris de son profil LinkedIn (export du 3 déc. 2026).
 * Jessy : parcours repris de son profil LinkedIn (/in/jessynankou-creation-de-siteweb, lu le 9 déc. 2026).
 */

type Item = { title: string; place: string; dates: string }
type Localized = {
  role: string
  location: string
  headline: string
  bio: string[]
  expertise: string[]
  career?: Item[]
  education?: Item[]
  languages?: string[]
}

export type AuthorProfile = {
  slug: string
  /** Nom tel que saisi dans Payload (avec accents). */
  name: string
  fr: Localized
  en: Localized
  /** Écoles, pour les données structurées (alumniOf). */
  alumniOf?: string[]
}

export const AUTHOR_PROFILES: AuthorProfile[] = [
  {
    slug: 'celestin-lebehot',
    name: 'Célestin Lebéhot',
    alumniOf: ['Burgundy School of Business', 'Westminster College', 'Université de Caen Normandie'],
    fr: {
      role: 'Associé · Stratégie, métier & rentabilité',
      location: 'Lyon',
      headline: 'Il va droit à ce qui compte.',
      bio: [
        'Célestin a cofondé merveilleUX avec Jessy en 2024. Il accompagne les éditeurs de logiciels B2B, de SaaS et de logiciels métiers quand leur produit devient difficile à utiliser, à vendre ou à faire évoluer.',
        'Il conçoit des interfaces depuis 2019 : d’abord web designer à Montréal puis à Salt Lake City, ensuite côté marketing et commercial chez Orange Business Services, Apple et Geolid. De ce double parcours, design et business, il garde une règle : chaque écran doit servir un résultat concret.',
        'Chez merveilleUX, il cadre les projets, audite les parcours, conçoit les écrans et les Design Systems, et suit le développement jusqu’à la mise en ligne.',
      ],
      expertise: [
        'Stratégie produit',
        'Audit UX et priorisation',
        'Parcours et interfaces complexes',
        'Design Systems (variables Figma, tokens, couleurs)',
        'Prototypage et tests utilisateurs',
        'Accessibilité numérique',
      ],
      career: [
        { title: 'Cofondateur', place: 'merveilleUX', dates: 'Depuis 2024' },
        { title: 'Assistant marketing', place: 'Geolid, Lyon', dates: '2022 – 2023' },
        { title: 'Spécialiste', place: 'Apple, Dijon', dates: '2021 – 2022' },
        { title: 'Animation commerciale et communication', place: 'Orange Business Services, Dijon', dates: '2021' },
        { title: 'Web designer', place: 'Westminster University, Salt Lake City', dates: '2019 – 2020' },
        { title: 'Web designer', place: 'Web by Craig, Montréal', dates: '2019' },
      ],
      education: [
        { title: 'Master en management, stratégie produit et branding', place: 'Burgundy School of Business', dates: '2020 – 2023' },
        { title: 'DUETI Design UX/UI et marketing', place: 'Westminster College, Salt Lake City', dates: '2019 – 2020' },
        { title: 'DUT Métiers du multimédia et de l’internet', place: 'Université de Caen Normandie', dates: '2017 – 2019' },
      ],
      languages: ['Français', 'Anglais (bilingue)'],
    },
    en: {
      role: 'Co-founder · Strategy, business & profitability',
      location: 'Lyon, France',
      headline: 'He goes straight to what matters.',
      bio: [
        'Celestin co-founded merveilleUX with Jessy in 2024. He works with B2B software publishers, SaaS companies and business-software teams when their product becomes hard to use, hard to sell or hard to evolve.',
        'He has been designing interfaces since 2019: first as a web designer in Montreal and Salt Lake City, then on the marketing and sales side at Orange Business Services, Apple and Geolid. From that mix of design and business he keeps one rule: every screen must serve a concrete outcome.',
        'At merveilleUX, he frames projects, audits user journeys, designs screens and Design Systems, and follows development all the way to launch.',
      ],
      expertise: [
        'Product strategy',
        'UX audit and prioritisation',
        'Complex journeys and interfaces',
        'Design Systems (Figma variables, tokens, colour)',
        'Prototyping and user testing',
        'Digital accessibility',
      ],
      career: [
        { title: 'Co-founder', place: 'merveilleUX', dates: 'Since 2024' },
        { title: 'Marketing assistant', place: 'Geolid, Lyon', dates: '2022 – 2023' },
        { title: 'Specialist', place: 'Apple, Dijon', dates: '2021 – 2022' },
        { title: 'Sales enablement and communication', place: 'Orange Business Services, Dijon', dates: '2021' },
        { title: 'Web designer', place: 'Westminster University, Salt Lake City', dates: '2019 – 2020' },
        { title: 'Web designer', place: 'Web by Craig, Montreal', dates: '2019' },
      ],
      education: [
        { title: 'Master’s in Management, product and brand strategy', place: 'Burgundy School of Business', dates: '2020 – 2023' },
        { title: 'Senior Exchange Student in UI/UX & Marketing (Bachelor’s degree)', place: 'Westminster College, Salt Lake City', dates: '2019 – 2020' },
        { title: 'Two-year degree in multimedia and web (DUT MMI)', place: 'Université de Caen Normandie', dates: '2017 – 2019' },
      ],
      languages: ['French', 'English (bilingual)'],
    },
  },
  {
    slug: 'jessy-nankou',
    name: 'Jessy Nankou',
    alumniOf: ['Ynov Paris', 'South East Technological University', 'IUT Cherbourg Manche'],
    fr: {
      role: 'Associé · Conception produit, DA & Design System',
      location: 'Paris',
      headline: 'Il rend chaque écran évident.',
      bio: [
        'Jessy a cofondé merveilleUX avec Célestin. Depuis Paris, il dirige la conception produit et la direction artistique des projets.',
        'Designer depuis 2019, il a commencé en agence en Guadeloupe, puis s’est occupé de la communication interne d’Enedis pendant son Mastère Direction artistique digitale à Ynov Paris. Depuis 2022, il mène aussi des missions de direction artistique en freelance.',
        'Il soigne chaque détail : des interfaces simples à utiliser, une direction artistique fidèle à votre univers, et un Design System qui fait durer votre produit. Il code aussi les interfaces (HTML, CSS, JavaScript), ce qui facilite le passage aux développeurs.',
      ],
      expertise: [
        'Conception produit (UX/UI)',
        'Direction artistique',
        'Design Systems',
        'Recherche utilisateur',
        'Prototypage et tests',
        'Intégration front-end (HTML, CSS, JS)',
        'Ateliers de conception',
      ],
      career: [
        { title: 'Cofondateur, création et stratégie UI/UX', place: 'merveilleUX', dates: 'Depuis 2024' },
        { title: 'Directeur artistique numérique (freelance)', place: 'jessy.studio', dates: 'Depuis 2022' },
        { title: 'Communication interne (alternance)', place: 'Enedis, Paris', dates: '2020 – 2022' },
        { title: 'Infographiste', place: 'Agence PBO, Guadeloupe', dates: '2019' },
      ],
      education: [
        { title: 'Mastère Direction artistique digitale', place: 'Ynov Paris', dates: '2020 – 2022' },
        { title: 'DUETI Design et communication visuelle', place: 'South East Technological University (Irlande)', dates: '2019 – 2020' },
        { title: 'DUT Métiers du multimédia et de l’internet', place: 'IUT Cherbourg Manche', dates: '2017 – 2019' },
      ],
      languages: ['Français', 'Créole', 'Anglais (professionnel)'],
    },
    en: {
      role: 'Co-founder · Product design, art direction & Design System',
      location: 'Paris, France',
      headline: 'He makes every screen obvious.',
      bio: [
        'Jessy co-founded merveilleUX with Celestin. From Paris, he leads product design and art direction on every project.',
        'A designer since 2019, he started in an agency in Guadeloupe, then ran internal communication for Enedis while completing a Mastère (master’s-level programme) in digital art direction at Ynov Paris. Since 2022 he has also worked as a freelance art director.',
        'He cares about every detail: interfaces that are simple to use, an art direction true to your brand, and a Design System that keeps your product consistent as it grows. He also codes interfaces (HTML, CSS, JavaScript), which makes the hand-off to developers smoother.',
      ],
      expertise: [
        'Product design (UX/UI)',
        'Art direction',
        'Design Systems',
        'User research',
        'Prototyping and testing',
        'Front-end development (HTML, CSS, JS)',
        'Design workshops',
      ],
      career: [
        { title: 'Co-founder, UI/UX creative and strategy lead', place: 'merveilleUX', dates: 'Since 2024' },
        { title: 'Digital art director (freelance)', place: 'jessy.studio', dates: 'Since 2022' },
        { title: 'Internal communication (work-study)', place: 'Enedis, Paris', dates: '2020 – 2022' },
        { title: 'Graphic designer', place: 'Agence PBO, Guadeloupe', dates: '2019' },
      ],
      education: [
        { title: 'Mastère in digital art direction', place: 'Ynov Paris', dates: '2020 – 2022' },
        { title: 'International university diploma, design and visual communication', place: 'South East Technological University (Ireland)', dates: '2019 – 2020' },
        { title: 'Two-year degree in multimedia and web (DUT MMI)', place: 'IUT Cherbourg Manche', dates: '2017 – 2019' },
      ],
      languages: ['French', 'Creole', 'English (professional)'],
    },
  },
]

export const authorSlug = (name: string) =>
  name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const authorPath = (locale: 'fr' | 'en', slug: string) => `/${locale}/blog/${locale === 'en' ? 'author' : 'auteur'}/${slug}`

export const profileByName = (name?: string | null) => AUTHOR_PROFILES.find((p) => p.name === name)
