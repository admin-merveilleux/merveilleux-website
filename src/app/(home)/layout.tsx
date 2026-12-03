import React from 'react'
import { SiteDocument } from '@/components/site/SiteDocument'

/** Pages en français de France, servies à la racine du site. */
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument lang="fr">{children}</SiteDocument>
}
