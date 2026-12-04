'use client'

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePortfolioData } from '@/context/portfolio-data'
import { ARTICLE_CATEGORIES, type ArticleFilter } from '@/data/articles'

const filters: ArticleFilter[] = ['All', ...ARTICLE_CATEGORIES]

export default function BlogPage() {
  const { articles } = usePortfolioData()
  const [activeFilter, setActiveFilter] = useState<ArticleFilter>('All')

  const visibleArticles =
    activeFilter === 'All'
      ? articles
      : articles.filter((article) => article.category === activeFilter)

  return (
    <main className="blog-page">
      <section aria-labelledby="blog-page-heading" className="page-section">
        <div className="swiss-grid skills-hero-grid">
          <div className="skills-hero-copy">
            <p className="eyebrow">Notes & articles</p>
            <h1 className="page-heading" id="blog-page-heading">
              Notes & articles.
            </h1>
            <p className="page-intro">
              Things I learn while building software, configuring labs, and
              troubleshooting systems.
            </p>
          </div>

          <div
            aria-label="Filter articles by category"
            className="skills-filter-bar"
            role="group"
          >
            {filters.map((filter) => (
              <button
                aria-pressed={activeFilter === filter}
                className={`filter-chip${activeFilter === filter ? ' is-active' : ''}`}
                key={filter}
                onClick={() => setActiveFilter(filter)}
                type="button"
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Published articles" className="page-section band">
        <div className="swiss-grid">
          <div aria-live="polite" className="blog-grid">
            {visibleArticles.map((article) => (
              <article className="card blog-card" key={article.id}>
                <Link
                  aria-label={`Read ${article.title}`}
                  className="project-art"
                  to={`/blog/${article.slug}`}
                >
                  <img
                    alt={article.coverAlt}
                    decoding="async"
                    loading="lazy"
                    src={article.coverImage}
                  />
                </Link>

                <div className="project-meta">
                  <span className="project-category">{article.category}</span>
                  <span className="project-number">
                    {article.publishedAt} · {article.readingTime}
                  </span>
                </div>

                <h2 className="blog-card-title">
                  <Link className="project-title-link" to={`/blog/${article.slug}`}>
                    {article.title}
                  </Link>
                </h2>

                <p className="project-outcome">{article.excerpt}</p>

                <div className="blog-card-footer">
                  <Link className="text-link" to={`/blog/${article.slug}`}>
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
