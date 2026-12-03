import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

const slug = 'creer-un-logiciel/remplacer-excel'

export const generateMetadata = () => contentMetadata(slug)

export default function Page() {
  return <ContentPage slug={slug} />
}
