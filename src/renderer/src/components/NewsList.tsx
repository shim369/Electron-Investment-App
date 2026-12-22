import { useEffect, useState, type ReactElement } from 'react'
import type { NewsArticle } from '../../../shared/api'
import { newsError } from '../lib/messages'

const timeText = (iso: string): string => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      })
}

const isHttps = (url: string): boolean => {
  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}

export default function NewsList(): ReactElement {
  const [articles, setArticles] = useState<NewsArticle[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    window.api
      .getNews()
      .then((result) => {
        if (!live) return
        if (result.ok) setArticles(result.value)
        else setError(newsError(result.error))
      })
      .catch(() => live && setError(newsError('network')))
    return (): void => {
      live = false
    }
  }, [])

  return (
    <section className="news">
      <h2>Latest news</h2>
      <ul>
        {error && <li>{error}</li>}
        {articles?.length === 0 && <li>No news right now.</li>}
        {articles?.slice(0, 5).map((a) => (
          <li key={a.url}>
            {isHttps(a.url) ? (
              <a href={a.url} target="_blank" rel="noopener noreferrer">
                {a.title}
              </a>
            ) : (
              a.title
            )}
            <time dateTime={a.publishedAt}>{timeText(a.publishedAt)}</time>
          </li>
        ))}
      </ul>
    </section>
  )
}
