
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { APP_NAME } from "../brand";
import { useAuth } from "../context/AuthContext";
import { PublicNav } from "../components/PublicNav";
import type { Block } from "./docs-content";
import { POSTS } from "./blog-content";

function renderBlock(b: Block, i: number) {
  if (b.type === "h") return <h3 key={i}>{b.text}</h3>;
  if (b.type === "ul")
    return (
      <ul key={i}>
        {b.items.map((t, j) => (
          <li key={j}>{t}</li>
        ))}
      </ul>
    );
  return <p key={i}>{b.text}</p>;
}

const fmtDate = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export function BlogPage() {
  const { isAuthenticated } = useAuth();
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? POSTS.find((p) => p.slug === slug) : null;

  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const oldTitle = document.title;
    const oldDescription = meta?.content ?? "";

    document.title = post ? `${post.title} – ${APP_NAME}` : `Blog – ${APP_NAME}`;

    if (meta) {
      meta.content = post
        ? post.summary
        : "Lessons, behind-the-scenes notes and beginner stories from the TradeCore paper trading community.";
    }

    return () => {
      document.title = oldTitle;
      if (meta) meta.content = oldDescription;
    };
  }, [post]);

  return (
    <div className="docs">
      <PublicNav />

      <main className="docs-main blog-wrap">
        {!slug && (
          <>
            <h1>Blog</h1>
            <p className="docs-lead">
              Lessons, behind-the-scenes notes and beginner stories.
            </p>

            <div className="blog-list">
              {POSTS.map((p) => (
                <Link key={p.slug} to={`/blog/${p.slug}`} className="card blog-card">
                  <span className="blog-tag">{p.tag}</span>
                  <h4>{p.title}</h4>
                  <p>{p.summary}</p>
                  <small>
                    {p.author} · {fmtDate(p.date)}
                  </small>
                </Link>
              ))}
            </div>

            <section className="card blog-write">
              <h3>Want to contribute?</h3>
              <p>
                Only signed-in members with a confirmed email can send us a blog
                post, a question or a solution. We read every submission before
                anything is published.
              </p>
              {isAuthenticated ? (
                <Link to="/contribute" className="btn btn-primary">
                  Write for us
                </Link>
              ) : (
                <Link to="/register" className="btn btn-primary">
                  Create a free account
                </Link>
              )}
            </section>
          </>
        )}

        {slug && !post && (
          <>
            <h1>Post not found</h1>
            <p>
              <Link to="/blog">Back to the blog</Link>
            </p>
          </>
        )}

        {post && (
          <article>
            <span className="blog-tag">{post.tag}</span>
            <h1>{post.title}</h1>
            <p className="docs-lead">
              {post.author} · {fmtDate(post.date)}
            </p>
            {post.blocks.map(renderBlock)}
            <p className="docs-back">
              <Link to="/blog">← All posts</Link>
            </p>
          </article>
        )}
      </main>

      <footer className="footer">
        {APP_NAME} is a learning project. Virtual money only. Not investment advice.
      </footer>
    </div>
  );
}
