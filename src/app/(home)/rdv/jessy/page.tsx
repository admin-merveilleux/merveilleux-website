import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

const slug = 'rdv/jessy'

export const generateMetadata = () => contentMetadata(slug)

export default function Page() {
  return <ContentPage slug={slug} />
}
