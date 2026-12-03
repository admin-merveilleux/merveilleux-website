import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

const slug = 'contact'

export const generateMetadata = () => contentMetadata(slug)

export default function Page() {
  return <ContentPage slug={slug} />
}
