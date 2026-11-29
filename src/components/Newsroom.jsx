import { useEffect, useState } from "react";
import { articleBlocks, inlineParts } from "../articleBlocks.js";
import Site, { PageHead } from "./Site.jsx";
import "./Newsroom.css";

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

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
  return (
    <img
      src={article.cover_image}
      alt=""
      loading={eager ? "eager" : "lazy"}
      className="news-cover"
    />
  );
}

function Meta({ article }) {
  return (
    <div className="news-meta">
      <time dateTime={article.published_at}>
        {formatDate(article.published_at)}
      </time>
      {article.category && <span>{article.category}</span>}
    </div>
  );
}

export function LatestNews() {
  const { articles, loading, error } = useNews({ limit: 1 });
  const article = articles[0];

  if (!article) {
    return (
      <p className="at-latest-note" role={error ? "alert" : "status"}>
        {loading
          ? "Loading the latest update."
          : error
            ? "News didn't load. Visit the newsroom to try again."
            : "Our first official update is on the way."}
      </p>
    );
  }

  return (
    <a href={`/news/${article.slug}`} className="at-latest">
      {article.cover_image && <ArticleImage article={article} />}
      <time dateTime={article.published_at}>
        {formatDate(article.published_at)}
      </time>
      <h3>{article.title}</h3>
      <p>{article.excerpt}</p>
    </a>
  );
}

function Featured({ article }) {
  return (
    <a
      href={`/news/${article.slug}`}
      className={`news-featured ${
        article.cover_image ? "news-featured-with-image" : ""
      }`}
    >
      {article.cover_image && <ArticleImage article={article} eager />}
      <div>
        <Meta article={article} />
        <h2>{article.title}</h2>
        <p>{article.excerpt}</p>
        <span className="news-link">Read the story</span>
      </div>
    </a>
  );
}

function ArticleRow({ article }) {
  return (
    <a href={`/news/${article.slug}`} className="news-row">
      <Meta article={article} />
      <div>
        <h3>{article.title}</h3>
        <p>{article.excerpt}</p>
      </div>
    </a>
  );
}

export function NewsroomPage() {
  const { articles, loading, error } = useNews();
  const [featured, ...remaining] = articles;

  useEffect(() => {
    document.title = "Newsroom | MyLynkr";
  }, []);

  return (
    <Site>
      <PageHead
        title="The MyLynkr Newsroom."
        text="A closer look at the ideas, progress, and people shaping what's next for connected living."
      />

      <section className="news-paper">
        {loading ? (
          <p className="news-note" role="status">
            Loading the latest stories.
          </p>
        ) : error ? (
          <p className="news-note" role="alert">
            The newsroom didn't load. Refresh the page to try again.
          </p>
        ) : !featured ? (
          <p className="news-note">
            Our story is just beginning. Check back for the first official
            MyLynkr announcement.
          </p>
        ) : (
          <>
            <Featured article={featured} />
            {remaining.map((article) => (
              <ArticleRow key={article.id} article={article} />
            ))}
          </>
        )}
      </section>

      <section className="news-connect">
        <h2>The story is just beginning.</h2>
        <p>
          Follow MyLynkr's development, announcements, and future early-access
          opportunities.
        </p>
        <a className="at-button at-button-light" href="/#early-access">
          Follow the journey
        </a>
      </section>
    </Site>
  );
}

export function NewsArticlePage({ slug }) {
  const { articles, loading, error } = useNews({ slug, limit: 1 });
  const article = articles[0];

  useEffect(() => {
    document.title = article
      ? `${article.title} | MyLynkr`
      : "MyLynkr Newsroom";
  }, [article]);

  if (!article) {
    return (
      <Site>
        <PageHead
          title={
            loading
              ? "Loading the story."
              : error
                ? "The story didn't load."
                : "Story not found."
          }
          text={
            loading
              ? ""
              : error
                ? "Refresh the page to try again."
                : "It may have been moved or removed."
          }
        >
          <a className="at-inline-link" href="/news">
            Back to the newsroom
          </a>
        </PageHead>
      </Site>
    );
  }

  return (
    <Site>
      <article>
        <PageHead title={article.title} text={article.excerpt}>
          <Meta article={article} />
        </PageHead>

        <div className="news-paper">
          <div className="news-story">
            {article.cover_image && <ArticleImage article={article} eager />}

            {articleBlocks(article.content, article.title).map((block, i) => {
              const Block = block.heading ? "h2" : "p";
              return (
                <Block key={i}>
                  {inlineParts(block.text).map(({ tag: Tag, text }, k) => (
                    <Tag key={k}>{text}</Tag>
                  ))}
                </Block>
              );
            })}

            <a href="/news" className="news-link">
              More from the newsroom
            </a>
          </div>
        </div>
      </article>
    </Site>
  );
}
