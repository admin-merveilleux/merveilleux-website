import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

const slug = 'ameliorer-un-produit/demo-commerciale'

export const generateMetadata = () => contentMetadata(slug)

export default function Page() {
  return <ContentPage slug={slug} />
}
