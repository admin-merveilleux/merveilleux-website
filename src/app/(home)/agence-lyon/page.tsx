import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

const slug = 'agence-lyon'

export const generateMetadata = () => contentMetadata(slug)

export default function Page() {
  return <ContentPage slug={slug} />
}
