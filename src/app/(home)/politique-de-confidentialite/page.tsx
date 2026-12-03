import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

const slug = 'politique-de-confidentialite'

export const metadata = contentMetadata(slug)

export default function Page() {
  return <ContentPage slug={slug} />
}
