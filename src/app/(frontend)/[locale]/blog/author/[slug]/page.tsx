import type { Metadata } from 'next'
import { AuthorPage, authorMetadata, authorStaticParams } from '@/components/site/AuthorPage'

export const revalidate = 3600

type Params = { params: Promise<{ locale: string; slug: string }> }

export function generateStaticParams() {
  return authorStaticParams('author')
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = await params
  return authorMetadata(locale, 'author', slug)
}

export default async function Page({ params }: Params) {
  const { locale, slug } = await params
  return <AuthorPage locale={locale} segment="author" slug={slug} />
}
