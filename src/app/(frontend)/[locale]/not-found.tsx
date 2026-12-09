import type { Metadata } from 'next'
import { NotFoundContent } from '@/components/site/NotFoundContent'

export const metadata: Metadata = { title: 'Page introuvable | merveilleUX', robots: { index: false } }

// notFound() appelé par une page de ce groupe (article absent, marché inconnu…).
export default function NotFound() {
  return <NotFoundContent />
}
