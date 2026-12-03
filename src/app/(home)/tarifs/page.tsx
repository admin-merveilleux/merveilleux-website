import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

const slug = 'tarifs'

export const metadata = contentMetadata(slug)

export default function Page() {
  return <ContentPage slug={slug} />
}
