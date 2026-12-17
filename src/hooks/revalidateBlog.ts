import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

/**
 * Les pages du blog sont gardées en cache (1 h) pour ne pas relire la base à chaque visite.
 * Quand un article, un auteur ou une catégorie change, on demande au site de refaire ces pages tout de suite.
 */
function refreshBlogPages() {
  try {
    revalidatePath('/fr/blog')
    revalidatePath('/en/blog')
    revalidatePath('/[locale]/blog/article/[slug]', 'page')
    revalidatePath('/[locale]/blog/auteur/[slug]', 'page')
    revalidatePath('/[locale]/blog/author/[slug]', 'page')
    revalidatePath('/sitemap.xml')
    revalidatePath('/llms.txt')
  } catch {
    // Hors du serveur Next (scripts, migrations) : rien à rafraîchir.
  }
}

/** Articles : on rafraîchit à la publication, à la modification d'un article publié et à sa dépublication. */
export const revalidateAfterArticleChange: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
  if (req.context?.disableRevalidate) return doc
  if (doc?._status === 'published' || previousDoc?._status === 'published') refreshBlogPages()
  return doc
}

export const revalidateAfterArticleDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context?.disableRevalidate) refreshBlogPages()
  return doc
}

/** Auteurs et catégories : affichés sur les cartes du blog. */
export const revalidateAfterRelatedChange: CollectionAfterChangeHook = ({ doc, req }) => {
  if (!req.context?.disableRevalidate) refreshBlogPages()
  return doc
}
