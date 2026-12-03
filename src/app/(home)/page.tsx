import { ContentPage, contentMetadata } from '@/components/site/ContentPage'

export const dynamic = 'force-dynamic'

export const generateMetadata = () => contentMetadata('home')

export default function HomePage() {
  return <ContentPage slug="home" />
}
