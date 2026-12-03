import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

const slug = 'outils/e-book-gestion-couleurs-saas'

export const generateMetadata = () => contentMetadata(slug)

export default function Page() {
  return <ContentPage slug={slug} />
}
