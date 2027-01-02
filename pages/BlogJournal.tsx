import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { fanGuideRoutes } from '../utils/fanGuideRoutes.js';
import { normalizeSeoKeywords } from '../utils/seoKeywords.js';
import './BlogJournal.css';

export type JournalArticle = {
  href: string;
  title: string;
  category: string;
  description: string;
  keywords?: string[];
  standalone?: boolean;
  image?: string;
};

type BlogJournalProps = {
  articles: JournalArticle[];
  featuredImage: string;
  topics: { label: string; href: string; image?: string; description?: string }[];
};

const pageSize = 9;
const smartBandArticleSlugs = new Set([
  'ai-meal-photo-calorie-estimation-explained',
  'tfx-vital-ai-coach-explained',
  'what-is-an-ai-smart-band',
  'thefuturex-ai-smart-band-ai-assistant',
]);
const fanArticles = fanGuideRoutes.filter(({ listedInJournal }) => listedInJournal).map(({ path, label, description }) => ({
  href: path,
  title: label,
  description,
  category: 'Bladeless Fans',
  standalone: true,
}));

export function BlogJournal({ articles, featuredImage, topics }: BlogJournalProps) {
  const [topic, setTopic] = useState('All topics');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(pageSize);
  const libraryRef = useRef<HTMLElement | null>(null);
  const topicLabels = topics.map(({ label }) => label);
  const filters = ['All topics', ...topicLabels];
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  // Keep the journal focused on product categories represented in the shop.
  let shownSmartRingArticles = 0;
  let shownFanArticles = 0;
  const relevantArticles = articles.filter((article) => {
    if (!topicLabels.includes(article.category)) return false;
    if (article.category === 'Smart Rings') {
      shownSmartRingArticles += 1;
      return shownSmartRingArticles <= 3;
    }
    if (article.category === 'Smart Bands') {
      return smartBandArticleSlugs.has(article.href.split('/').filter(Boolean).pop() || '');
    }
    if (article.category === 'Bladeless Fans') {
      if (article.href === '/blog/bladeless-tower-fans-by-price') return true;
      shownFanArticles += 1;
      return shownFanArticles <= 2;
    }
    return true;
  });
  const visibleFanArticles = fanArticles.slice(0, 1);
  const library: JournalArticle[] = topic === 'Bladeless Fans' ? [...visibleFanArticles, ...relevantArticles] : [...relevantArticles, ...visibleFanArticles];
  const matchingArticles = library.filter((article) => {
    const searchable = [article.title, article.description, article.category, ...normalizeSeoKeywords(article.keywords)]
      .join(' ').toLowerCase();
    return (topic === 'All topics' || article.category === topic) && terms.every((term) => searchable.includes(term));
  });
  const articleCountForTopic = (label: string) => relevantArticles.filter((article) => article.category === label).length
    + (label === 'Bladeless Fans' ? visibleFanArticles.length : 0);

  return (
    <main className="blog-journal">
      <div className="blog-journal__wrap">
        <header className="blog-journal__intro">
          <p className="blog-journal__eyebrow">TheFutureX Journal</p>
          <h1>TheFutureX Journal</h1>
          <p>Thoughtful, practical guides to help you understand your devices, compare your options, and make more of the technology you use every day.</p>
        </header>

        <section className="blog-journal__topics" aria-labelledby="journal-topics-heading">
          <div className="blog-journal__topics-heading">
            <div>
              <p className="blog-journal__eyebrow">Browse the collection</p>
              <h2 id="journal-topics-heading">Find your next guide</h2>
            </div>
            <p>Explore clear explainers, considered comparisons, and useful everyday advice.</p>
          </div>
          <div className="blog-journal__topic-grid">
            {topics.map((item, index) => (
              <button
                className="blog-journal__topic-card"
                key={item.href}
                type="button"
                aria-pressed={topic === item.label}
                onClick={() => {
                  setTopic(item.label);
                  setLimit(pageSize);
                  libraryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                {item.image && <img src={item.image} alt="" loading="lazy" />}
                <span className="blog-journal__topic-card-shade" />
                <span className="blog-journal__topic-card-copy">
                  <span className="blog-journal__topic-card-index">0{index + 1}</span>
                  <strong>{item.label}</strong>
                  <span className="blog-journal__topic-card-bottom">
                    <span>{articleCountForTopic(item.label)} {articleCountForTopic(item.label) === 1 ? 'guide' : 'guides'}</span>
                    <span className="blog-journal__topic-card-cta">View guides <span aria-hidden="true">&rarr;</span></span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="blog-journal__library" aria-labelledby="article-library-heading" ref={libraryRef}>
          <div className="blog-journal__library-heading">
            <div>
              <p className="blog-journal__eyebrow">The guide library</p>
              <h2 id="article-library-heading">Explore all guides</h2>
            </div>
            <label className="blog-journal__search">
              <span>Search the journal</span>
              <input
                type="search"
                placeholder="Try battery life or sleep tracking"
                value={query}
                onChange={(event) => { setQuery(event.target.value); setLimit(pageSize); }}
              />
            </label>
          </div>

          <div className="blog-journal__filters" role="group" aria-label="Filter articles by topic">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={topic === filter}
                onClick={() => { setTopic(filter); setLimit(pageSize); }}
              >
                {filter}
              </button>
            ))}
          </div>

          <p className="blog-journal__results" role="status">
            {matchingArticles.length} {matchingArticles.length === 1 ? 'guide' : 'guides'}
          </p>

          {matchingArticles.length > 0 ? (
            <div className="blog-journal__grid">
              {matchingArticles.slice(0, limit).map((article) => (
                <Link key={article.href} to={article.href} reloadDocument={article.standalone} className="blog-journal__card">
                  <div className="blog-journal__card-image">
                    <img src={article.image || topics.find(({ label }) => label === article.category)?.image || featuredImage} alt="" loading="lazy" />
                  </div>
                  <div className="blog-journal__card-copy">
                    <p className="blog-journal__topic">{article.category}</p>
                    <h3>{article.title}</h3>
                    <p className="blog-journal__summary">{article.description}</p>
                    <span className="blog-journal__read-link" aria-hidden="true">Read guide <span>&rarr;</span></span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="blog-journal__empty">
              <h3>No guides found</h3>
              <p>Try another search or choose a different topic.</p>
              <button type="button" onClick={() => { setQuery(''); setTopic('All topics'); setLimit(pageSize); }}>
                Clear filters
              </button>
            </div>
          )}

          {matchingArticles.length > limit && (
            <div className="blog-journal__more">
              <button type="button" onClick={() => setLimit((current) => current + pageSize)}>Show more guides</button>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
