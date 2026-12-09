import React from 'react'
import Link from 'next/link'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { AUTHOR_AVATARS, AUTHOR_COLORS, authorName } from '@/lib/authors'

/** Carte d'article du blog (liste du blog et pages auteur). */
export function ArticleCard({ art, locale }: { art: any; locale: 'fr' | 'en' }) {
  const en = locale === 'en'
  const mainImg = typeof art.mainImage === 'object' && art.mainImage ? art.mainImage : null
  const imgUrl = getMediaUrl(mainImg?.url)
  const imgAlt = mainImg?.alt || art.title
  const category =
    Array.isArray(art.categories) && art.categories[0] && typeof art.categories[0] === 'object'
      ? art.categories[0].name
      : 'UX Design'
  const a = typeof art.author === 'object' && art.author ? art.author : null
  const author = a ? authorName(a.name, en) : 'merveilleUX'
  const authorAvatar = a ? AUTHOR_AVATARS[a.name] : undefined
  const authorColor = a ? AUTHOR_COLORS[a.name] : undefined
  const dateStr = art.publishDate
    ? new Date(art.publishDate).toLocaleDateString(en ? 'en-GB' : 'fr-FR', { year: 'numeric', month: 'short', day: 'numeric' })
    : null

  return (
    <Link href={`/${locale}/blog/article/${art.slug}`} className="article-card glass">
      <div className="card-img-wrapper">
        <img src={imgUrl} alt={imgAlt} className="card-img" loading="lazy" />
      </div>

      <div className="card-content">
        <div className="card-meta">
          <span className="card-category">{category}</span>
          {dateStr && <span>{dateStr}</span>}
        </div>

        <h2 className="card-title">{art.title}</h2>

        {art.intro && <p className="card-intro">{art.intro}</p>}

        <div className="card-footer">
          <span className="card-author">
            {authorAvatar && (
              <span
                className="author-photo author-photo--sm"
                style={{ '--c': authorColor ?? 'var(--highlight)' } as React.CSSProperties}
              >
                <img src={authorAvatar} alt="" width={28} height={28} />
              </span>
            )}
            {en ? 'By' : 'Par'} {author}
          </span>
          {art.readingTime && (
            <span className="card-time">
              <svg className="i"><use href="#i-clock" /></svg>
              {art.readingTime} min
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
