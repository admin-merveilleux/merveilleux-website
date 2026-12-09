import type { Metadata } from 'next'
import { SiteDocument } from '@/components/site/SiteDocument'
import { NotFoundContent } from '@/components/site/NotFoundContent'

// Adresses qui ne correspondent à aucune page (activé par experimental.globalNotFound).
export const metadata: Metadata = { title: 'Page introuvable | merveilleUX', robots: { index: false } }

export default function GlobalNotFound() {
  return (
    <SiteDocument lang="fr">
      <NotFoundContent />
    </SiteDocument>
  )
}
