import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

const slug = 'creer-un-logiciel/logiciel-metier'

export const metadata = contentMetadata(slug)

export default function Page() {
  return <ContentPage slug={slug} />
}
