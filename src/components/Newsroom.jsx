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

/* Stories without a cover show the module. */
const coverOf = (article) => article.cover_image || "/media/home/module-top.webp";

function Meta({ article }) {
  return (
    <div className="story-meta">
      <time dateTime={article.published_at}>
        {formatDate(article.published_at)}
      </time>
      {article.category && <span>{article.category}</span>}
    </div>
  );
}

function LeadStory({ article }) {
  return (
    <a href={`/news/${article.slug}`} className="story-lead">
      <span className="story-image">
        <img src={coverOf(article)} alt="" loading="lazy" />
      </span>
      <div>
        <Meta article={article} />
        <h3>{article.title}</h3>
        <p className="lead">{article.excerpt}</p>
        <span className="text-link">Read the story</span>
      </div>
    </a>
  );
}

function StoryRow({ article }) {
  return (
    <a href={`/news/${article.slug}`} className="story-row">
      <Meta article={article} />
      <div>
        <h3>{article.title}</h3>
        <p>{article.excerpt}</p>
      </div>
    </a>
  );
}

function Stories({ articles, loading, error }) {
  if (!articles.length) {
    return (
      <p className="lead" role={error ? "alert" : "status"}>
        {loading
          ? "Loading the latest stories."
          : error
            ? "The stories didn't load. Refresh the page to try again."
            : "Our story is just beginning. The first official update is on the way."}
      </p>
    );
  }

  const [lead, ...rest] = articles;
  return (
    <>
      <LeadStory article={lead} />
      {rest.map((article) => (
        <StoryRow key={article.id} article={article} />
      ))}
    </>
  );
}

export function LatestNews() {
  return <Stories {...useNews({ limit: 3 })} />;
}

export function NewsroomPage() {
  const news = useNews();

  useEffect(() => {
    document.title = "Newsroom | MyLynkr";
  }, []);

  return (
    <Site>
      <PageHead
        chip="Newsroom"
        title="Stories from the build."
        text="A closer look at the ideas, progress, and people shaping what's next for connected living."
      />

      <section className="news-paper" data-tone="light">
        <Stories {...news} />
      </section>

      <div className="news-connect-wrap">
        <section className="news-connect" data-tone="light">
          <h2>The story is just beginning.</h2>
          <p className="lead">
            Follow MyLynkr's development, announcements, and future early-access
            opportunities.
          </p>
          <a className="btn btn-light" href="/#early-access">
            Follow the journey
          </a>
        </section>
      </div>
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
        <PageHead
          title={article.title}
          text={article.excerpt}
          image={article.cover_image}
        >
          <Meta article={article} />
        </PageHead>

        <div className="news-paper" data-tone="light">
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
