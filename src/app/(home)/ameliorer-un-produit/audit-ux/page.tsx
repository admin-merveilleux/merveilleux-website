import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

const slug = 'ameliorer-un-produit/audit-ux'

export const metadata = contentMetadata(slug)

export default function Page() {
  return <ContentPage slug={slug} />
}
