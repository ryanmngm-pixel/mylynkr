
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Layers3,
  Menu,
  Newspaper,
  X,
} from "lucide-react";

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const LOGO = "/images/mylynkr-logo.png";

async function fetchNews({ slug, limit } = {}) {
  if (!URL || !KEY) {
    throw new Error("Supabase is not configured.");
  }

  const params = new URLSearchParams({
    select:
      "id,slug,title,excerpt,content,cover_image,category,published_at",
    status: "eq.published",
    order: "published_at.desc",
  });

  if (slug) params.set("slug", `eq.${slug}`);
  if (limit) params.set("limit", String(limit));

  const response = await fetch(
    `${URL.replace(/\/$/, "")}/rest/v1/news_articles?${params}`,
    {
      headers: {
        apikey: KEY,
        Authorization: `Bearer ${KEY}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Unable to load newsroom articles.");
  }

  return response.json();
}

function useNews(options = {}) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { slug, limit } = options;

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");

    fetchNews({ slug, limit })
      .then((data) => {
        if (active) setArticles(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, limit]);

  return { articles, loading, error };
}

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function ArticleImage({ article, eager = false }) {
  if (!article.cover_image) {
    return (
      <div className="news-cover-placeholder">
        <div className="news-placeholder-symbol">
          <Newspaper size={38} strokeWidth={1.25} />
        </div>
        <span>MYLYNKR / JOURNAL</span>
      </div>
    );
  }

  return (
    <img
      src={article.cover_image}
      alt=""
      loading={eager ? "eager" : "lazy"}
      className="news-cover"
    />
  );
}

function NewsBrand() {
  return (
    <a href="/" className="news-site-brand" aria-label="MyLynkr home">
      <img src={LOGO} alt="" />
      <span>mylynkr</span>
    </a>
  );
}

/* =========================================
   FLOATING NEWSROOM NAVIGATION
========================================= */

function NewsNavbar() {
  const [compact, setCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let frame = null;

    const update = () => {
      if (frame !== null) return;

      frame = requestAnimationFrame(() => {
        setCompact(window.scrollY > 75);
        frame = null;
      });
    };

    update();

    window.addEventListener("scroll", update, { passive: true });

    return () => {
      window.removeEventListener("scroll", update);

      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className={`news-site-header ${
        compact ? "news-header-compact" : ""
      }`}
    >
      <div className="news-nav-glass">
        <NewsBrand />

        <nav
          id="news-primary-navigation"
          className={`news-navigation ${
            menuOpen ? "news-navigation-open" : ""
          }`}
          aria-label="Main navigation"
        >
          <a href="/#garage" onClick={() => setMenuOpen(false)}>
            The Garage
          </a>

          <a href="/#vision" onClick={() => setMenuOpen(false)}>
            Our Vision
          </a>

          <a
            href="/news"
            className="news-nav-current"
            aria-current="page"
            onClick={() => setMenuOpen(false)}
          >
            Newsroom
          </a>

          <a
            href="/#early-access"
            className="news-mobile-connect"
            onClick={() => setMenuOpen(false)}
          >
            Stay Connected
          </a>
        </nav>

        <a className="news-header-cta" href="/#early-access">
          Stay Connected
          <ArrowUpRight size={16} />
        </a>

        <button
          type="button"
          className="news-menu-toggle"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-controls="news-primary-navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </header>
  );
}

function NewsFooter() {
  return (
    <footer className="news-page-footer">
      <div className="news-footer-top">
        <div>
          <NewsBrand />
          <p>Connecting what matters.</p>
        </div>

        <a href="/#early-access" className="news-footer-cta">
          Follow the Journey
          <ArrowUpRight size={17} />
        </a>
      </div>

      <div className="news-footer-bottom">
        <span>
          © {new Date().getFullYear()} MyLynkr. All rights reserved.
        </span>

        <nav aria-label="Footer navigation">
          <a href="/">Home</a>
          <a href="/news">Newsroom</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="/email-preferences">Email Preferences</a>
        </nav>
      </div>
    </footer>
  );
}

function NewsLayout({ children }) {
  return (
    <div className="news-page">
      <div className="news-background-glow" aria-hidden="true" />

      <NewsNavbar />

      <main className="news-page-inner">{children}</main>

      <NewsFooter />
    </div>
  );
}

function NewsSectionLabel({ number, children }) {
  return (
    <div className="news-section-label">
      <span>{number}</span>
      <span>{children}</span>
    </div>
  );
}

function NewsStatus({ children, error = false }) {
  return (
    <div
      className="news-empty-state"
      role={error ? "alert" : "status"}
    >
      <div className="news-empty-icon">
        <Newspaper size={29} strokeWidth={1.25} />
      </div>
      <p>{children}</p>
    </div>
  );
}

/* =========================================
   HOMEPAGE LATEST NEWS
========================================= */

export function LatestNews() {
  const { articles, loading, error } = useNews({ limit: 1 });
  const article = articles[0];

  return (
    <aside className="latest-news-panel">
      <div className="latest-news-header">
        <span>MYLYNKR / NEWSROOM</span>

        <span className="news-live">
          <span className="news-live-dot" />
          LATEST NEWS
        </span>
      </div>

      {loading ? (
        <div className="latest-news-empty">
          Loading latest updates...
        </div>
      ) : error ? (
        <div className="latest-news-empty" role="alert">
          News is temporarily unavailable.
        </div>
      ) : article ? (
        <a
          href={`/news/${article.slug}`}
          className="latest-news-feature"
        >
          <div className="latest-news-image-wrap">
            <ArticleImage article={article} />

            <span className="latest-news-image-label">
              THE LATEST FROM MYLYNKR
            </span>
          </div>

          <div className="latest-news-content">
            <span className="news-meta">
              {article.category || "UPDATE"}
              {" · "}
              {formatDate(article.published_at)}
            </span>

            <h2>{article.title}</h2>
            <p>{article.excerpt}</p>

            <span className="news-read-link">
              Read the story
              <ArrowUpRight size={17} />
            </span>
          </div>
        </a>
      ) : (
        <div className="latest-news-empty">
          <Newspaper size={32} strokeWidth={1.2} />
          <h3>Something is coming.</h3>
          <p>Our first official update is on the way.</p>
        </div>
      )}

      <div className="latest-news-footer">
        <span>THE MYLYNKR JOURNAL</span>

        <a href="/news">
          ALL NEWS
          <ArrowUpRight size={15} />
        </a>
      </div>
    </aside>
  );
}

/* =========================================
   ARTICLE CARDS
========================================= */

function FeaturedArticle({ article }) {
  return (
    <a
      href={`/news/${article.slug}`}
      className="news-featured-article"
    >
      <div className="news-featured-image">
        <ArticleImage article={article} eager />

        <div className="news-featured-image-shade" />

        <div className="news-featured-badge">
          <span className="news-live-dot" />
          FEATURED STORY
        </div>
      </div>

      <div className="news-featured-content">
        <span className="news-meta">
          {article.category || "UPDATE"}
          {" / "}
          {formatDate(article.published_at)}
        </span>

        <h2>{article.title}</h2>

        <p>{article.excerpt}</p>

        <span className="news-featured-read">
          Explore the Story
          <ArrowUpRight size={18} />
        </span>
      </div>
    </a>
  );
}

function ArticleCard({ article, index }) {
  return (
    <a
      className="news-article-card"
      href={`/news/${article.slug}`}
    >
      <div className="news-card-image">
        <ArticleImage article={article} />
      </div>

      <div className="news-article-card-body">
        <div className="news-card-topline">
          <span className="news-meta">
            {article.category || "UPDATE"}
          </span>

          <span className="news-card-number">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <h2>{article.title}</h2>

        <p>{article.excerpt}</p>

        <div className="news-card-bottom">
          <span>{formatDate(article.published_at)}</span>

          <span className="news-card-arrow">
            <ArrowUpRight size={18} />
          </span>
        </div>
      </div>
    </a>
  );
}

/* =========================================
   NEWSROOM PAGE
========================================= */

export function NewsroomPage() {
  const { articles, loading, error } = useNews();

  const featured = articles[0];
  const remaining = articles.slice(1);

  useEffect(() => {
    document.title = "Newsroom | MyLynkr";
  }, []);

  return (
    <NewsLayout>
      <section className="news-hero-foundation">
        <div className="news-foundation-light" aria-hidden="true" />

        <div className="news-hero-layout">
          <div className="news-hero-copy">
            <div className="news-hero-eyebrow">
              <span className="news-live-dot" />
              THE MYLYNKR JOURNAL
            </div>

            <div className="news-hero-title-layer">
              <h1>
                The MyLynkr
                <span>Newsroom.</span>
              </h1>
            </div>

            <div className="news-hero-description-layer">
              <p>
                A closer look at the ideas, progress, and people
                shaping what's next for connected living.
              </p>
            </div>

            <a className="news-hero-discover" href="#news-stories">
              Explore the latest
              <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="news-hero-art" aria-hidden="true">
            <div className="news-hero-art-back" />
            <div className="news-hero-art-middle" />

            <div className="news-hero-art-front">
              <div className="news-art-top">
                <span>MYLYNKR / JOURNAL</span>
                <Layers3 size={18} />
              </div>

              <div className="news-art-center">
                <div className="news-art-logo">
                  <img src={LOGO} alt="" />
                </div>

                <span>IDEAS. PROGRESS. POSSIBILITY.</span>
                <strong>What's next.</strong>
              </div>

              <div className="news-art-bottom">
                <span>STORIES FROM THE FUTURE</span>
                <span className="news-live-dot" />
              </div>
            </div>

            <div className="news-art-floating-tag">
              <Newspaper size={15} />
              The journey, documented.
            </div>
          </div>
        </div>

        <div className="news-hero-bottom">
          <span>THE NEXT CHAPTER STARTS HERE</span>

          <a href="#news-stories">
            DISCOVER STORIES
            <ChevronDown size={16} />
          </a>
        </div>
      </section>

      <section id="news-stories" className="news-stories-foundation">
        <NewsSectionLabel number="01">
          THE LATEST FROM MYLYNKR
        </NewsSectionLabel>

        <div className="news-stories-heading">
          <div className="news-stories-title-layer">
            <span className="news-kicker">THE JOURNEY CONTINUES</span>
            <h2>
              Stories worth
              <br />
              <span>following.</span>
            </h2>
          </div>

          <p>
            Every update is another step toward building something
            better.
          </p>
        </div>

        {loading ? (
          <NewsStatus>Loading the latest stories...</NewsStatus>
        ) : error ? (
          <NewsStatus error>
            We couldn't load the newsroom right now.
          </NewsStatus>
        ) : articles.length === 0 ? (
          <div className="news-empty-state">
            <div className="news-empty-icon">
              <Newspaper size={32} strokeWidth={1.2} />
            </div>
            <h2>Our story is just beginning.</h2>
            <p>
              Check back for the first official MyLynkr announcement.
            </p>
          </div>
        ) : (
          <>
            <FeaturedArticle article={featured} />

            {remaining.length > 0 && (
              <div className="news-article-grid">
                {remaining.map((article, index) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    index={index + 1}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <section className="news-connect-foundation">
        <div className="news-connect-inner">
          <div className="news-connect-kicker">
            <span className="news-live-dot" />
            STAY IN THE LOOP
          </div>

          <h2>
            The story is
            <br />
            <span>just beginning.</span>
          </h2>

          <p>
            Follow MyLynkr's development, announcements,
            and future early-access opportunities.
          </p>

          <a href="/#early-access" className="news-connect-button">
            Follow the Journey
            <ArrowUpRight size={18} />
          </a>
        </div>
      </section>
    </NewsLayout>
  );
}

/* =========================================
   INDIVIDUAL ARTICLE PAGE
========================================= */

export function NewsArticlePage({ slug }) {
  const { articles, loading, error } = useNews({
    slug,
    limit: 1,
  });

  const article = articles[0];

  useEffect(() => {
    document.title = article
      ? `${article.title} | MyLynkr`
      : "MyLynkr Newsroom";
  }, [article]);

  return (
    <NewsLayout>
      <section className="news-article-foundation">
        <div className="news-article-topbar">
          <a href="/news" className="news-back">
            <ArrowLeft size={17} />
            Back to Newsroom
          </a>

          <span>MYLYNKR / JOURNAL</span>
        </div>

        {loading ? (
          <NewsStatus>Loading article...</NewsStatus>
        ) : error ? (
          <NewsStatus error>
            This article couldn't be loaded.
          </NewsStatus>
        ) : !article ? (
          <div className="news-empty-state">
            <h1>Article not found.</h1>
            <p>The story you're looking for isn't available.</p>
            <a href="/news" className="news-read-link">
              Return to Newsroom <ArrowRight size={16} />
            </a>
          </div>
        ) : (
          <article className="news-full-article">
            <header className="news-article-heading">
              <div className="news-article-heading-kicker">
                <span className="news-live-dot" />
                {article.category || "UPDATE"}
                <span className="news-meta-divider">/</span>
                {formatDate(article.published_at)}
              </div>

              <h1>{article.title}</h1>

              {article.excerpt && (
                <p className="news-article-excerpt">
                  {article.excerpt}
                </p>
              )}
            </header>

            <div className="news-article-cover-frame">
              <ArticleImage article={article} eager />

              <div className="news-article-cover-caption">
                <span>THE MYLYNKR JOURNAL</span>
                <span>{formatDate(article.published_at)}</span>
              </div>
            </div>

            <div className="news-reading-foundation">
              <div className="news-reading-topline">
                <span>THE STORY</span>
                <span>MYLYNKR / OFFICIAL UPDATE</span>
              </div>

              <div className="news-article-content">
                {(article.content || "")
                  .split(/\n\s*\n/)
                  .filter(Boolean)
                  .map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
              </div>

              <div className="news-reading-end">
                <span>END OF ARTICLE</span>
                <span className="news-live-dot" />
              </div>
            </div>

            <div className="news-article-after">
              <a href="/news" className="news-back-button">
                <ArrowLeft size={17} />
                More from the Newsroom
              </a>

              <a href="/#early-access" className="news-after-connect">
                Stay Connected
                <ArrowUpRight size={17} />
              </a>
            </div>
          </article>
        )}
      </section>
    </NewsLayout>
  );
}
