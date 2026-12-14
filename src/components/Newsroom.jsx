import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { articleBlocks, inlineParts } from "../articleBlocks.js";
import Site, { PageHead } from "./Site.jsx";
import "./Newsroom.css";

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

async function fetchNews({ slug, limit, signal }) {
  if (!URL || !KEY) {
    throw new Error("Supabase is not configured.");
  }

  const params = new URLSearchParams({
    select: slug
      ? "id,slug,title,excerpt,content,category,published_at"
      : "id,slug,title,excerpt,category,published_at",
    status: "eq.published",
    order: "published_at.desc",
  });

  if (slug) params.set("slug", `eq.${slug}`);
  if (limit) params.set("limit", String(limit));

  const response = await fetch(
    `${URL.replace(/\/$/, "")}/rest/v1/news_articles?${params}`,
    {
      signal,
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

function useNews({ slug, limit } = {}) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    fetchNews({ slug, limit, signal })
      .then((articles) => {
        if (!signal.aborted) setResult({ articles });
      })
      .catch(() => {
        if (!signal.aborted) setResult({ error: true });
      });

    return () => controller.abort();
  }, [slug, limit, attempt]);

  function retry() {
    setResult(null);
    setAttempt((count) => count + 1);
  }

  return {
    articles: result?.articles ?? [],
    loading: !result,
    error: result?.error,
    retry,
  };
}

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function Meta({ article }) {
  return (
    <div className="story-meta">
      {article.published_at && (
        <time dateTime={article.published_at}>
          {formatDate(article.published_at)}
        </time>
      )}
      {article.category && <span>{article.category}</span>}
    </div>
  );
}

function StoryRow({ article, compact }) {
  const Heading = compact ? "h3" : "h2";

  return (
    <a href={`/news/${article.slug}`} className="story-row">
      <Meta article={article} />
      <div className="story-copy">
        <Heading>{article.title}</Heading>
        {!compact && article.excerpt && <p>{article.excerpt}</p>}
      </div>
      <ArrowUpRight className="story-arrow" size={24} aria-hidden="true" />
    </a>
  );
}

function Stories({ articles, loading, error, retry, compact = false }) {
  if (!articles.length) {
    return (
      <p className="news-status" role={error ? "alert" : "status"}>
        {loading ? (
          "Loading news…"
        ) : error ? (
          <>
            We couldn’t load the latest news.{" "}
            <button type="button" className="text-link" onClick={retry}>
              Try again
            </button>
          </>
        ) : (
          "Our first product update will appear here."
        )}
      </p>
    );
  }

  return (
    <ol className={compact ? "story-list story-list-compact" : "story-list"} role="list">
      {articles.map((article) => (
        <li key={article.id}>
          <StoryRow article={article} compact={compact} />
        </li>
      ))}
    </ol>
  );
}

export function LatestNews() {
  const news = useNews({ limit: 3 });
  return <Stories {...news} compact />;
}

export function NewsroomPage() {
  const news = useNews();

  return (
    <Site>
      <PageHead
        title="Newsroom"
        text="Product announcements and notes from the team building the MyLynkr garage module."
      />

      <div className="wrap" data-tone="light">
        <Stories {...news} />
        <section className="news-connect">
          <h2>Get updates by email</h2>
          <a className="btn btn-ink" href="/#early-access">
            Join waitlist <ArrowRight size={18} aria-hidden="true" />
          </a>
        </section>
      </div>
    </Site>
  );
}

export function NewsArticlePage({ slug }) {
  const { articles, loading, error, retry } = useNews({ slug, limit: 1 });
  const article = articles[0];

  if (!article) {
    return (
      <Site>
        <PageHead
          title={
            loading
              ? "Loading story…"
              : error
                ? "We couldn’t load this story"
                : "Story not found"
          }
          text={!loading && !error ? "It may have moved or been removed." : ""}
        >
          {error && (
            <button type="button" className="btn btn-ink" onClick={retry}>
              Try again
            </button>
          )}
          <a className="text-link" href="/news">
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

        <div className="news-paper wrap" data-tone="light">
          <a className="story-back" href="/news">
            <ArrowLeft size={17} aria-hidden="true" /> Newsroom
          </a>
          <div className="story-text">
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

            <a href="/news" className="text-link">
              More from the newsroom
            </a>
          </div>
        </div>
      </article>
    </Site>
  );
}
