import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

const slug = 'realisations/social-box'

export const metadata = contentMetadata(slug)

export default function Page() {
  return <ContentPage slug={slug} />
}
