import { Link, useParams } from 'react-router-dom'
import MarkdownContent from '@/components/blog/markdown-content'
import { usePortfolioData } from '@/context/portfolio-data'

export default function BlogDetailPage() {
  const { slug } = useParams()
  const { articles, getArticleBySlug } = usePortfolioData()
  const article = getArticleBySlug(slug)

  if (!article) {
    return (
      <main className="page-wrap page-hero">
        <p className="eyebrow">Article not found</p>
        <h1 className="page-heading">That article isn’t here.</h1>
        <div className="hero-actions">
          <Link className="button" to="/blog">
            ← Back to Articles
          </Link>
        </div>
      </main>
    )
  }

  const moreArticles = articles
    .filter((item) => item.id !== article.id)
    .slice(0, 2)

  return (
    <main className="blog-detail-page">
      <div className="detail-back-bar">
        <div className="swiss-container">
          <Link className="text-link" to="/blog">
            <span aria-hidden="true">←</span> Back to Articles
          </Link>
        </div>
      </div>

      <section aria-labelledby="article-heading" className="page-section">
        <div className="swiss-grid detail-hero-grid">
          <header className="detail-hero-header">
            <p className="eyebrow">
              {article.category} · {article.publishedAt} · {article.readingTime}
            </p>
            <h1 className="page-heading" id="article-heading">
              {article.title}
            </h1>
            <p className="page-intro">{article.excerpt}</p>
            <ul aria-label="Article tags" className="project-stack">
              {article.tags.map((tag) => (
                <li className="project-stack-item" key={tag}>
                  {tag}
                </li>
              ))}
            </ul>
          </header>

          <div className="detail-cover">
            <img
              alt={article.coverAlt}
              decoding="async"
              fetchPriority="high"
              src={article.coverImage}
            />
          </div>
        </div>
      </section>

      <section aria-label="Article body" className="page-section band">
        <div className="swiss-grid">
          <div className="article-body-wrap">
            <MarkdownContent content={article.content} />
          </div>
        </div>
      </section>

      <section aria-labelledby="more-articles-heading" className="page-section">
        <div className="swiss-grid">
          <div className="project-section-heading">
            <header className="section-heading">
              <p className="eyebrow">More articles</p>
              <h2 id="more-articles-heading">Keep reading.</h2>
            </header>
            <Link className="text-link" to="/blog">
              All Articles <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="blog-grid">
            {moreArticles.map((item) => (
              <article className="card blog-card" key={item.id}>
                <div className="project-meta">
                  <span className="project-category">{item.category}</span>
                  <span className="project-number">{item.publishedAt}</span>
                </div>
                <h3 className="blog-card-title">
                  <Link className="project-title-link" to={`/blog/${item.slug}`}>
                    {item.title}
                  </Link>
                </h3>
                <p className="project-outcome">{item.excerpt}</p>
                <div className="blog-card-footer">
                  <Link className="text-link" to={`/blog/${item.slug}`}>
                    Read Article <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
