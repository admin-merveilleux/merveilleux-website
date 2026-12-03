import { redirect } from 'next/navigation'

/** /rdv seul : le lien historique mène à Célestin. */
export default function Page() {
  redirect('/rdv-celestin')
}
