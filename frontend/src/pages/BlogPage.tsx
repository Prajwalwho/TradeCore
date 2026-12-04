import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { APP_NAME, CONTACT_EMAIL } from "../brand";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";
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
  new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

const submitLink = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("TradeCore blog submission")}`;

export function BlogPage() {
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
      <nav className="landing-nav">
        <Link to="/" className="brand">
          <Logo size={30} />
          <span>{APP_NAME}</span>
        </Link>
        <div className="landing-actions">
          <ThemeToggle />
          <Link to="/docs" className="btn btn-ghost">
            Docs
          </Link>
          <Link to="/login" className="btn btn-ghost">
            Log in
          </Link>
          <Link to="/register" className="btn btn-primary">
            <span className="hide-sm">Create free account</span>
            <span className="show-sm">Sign up</span>
          </Link>
        </div>
      </nav>

      <main className="docs-main blog-wrap">
        {!slug && (
          <>
            <h1>Blog</h1>
            <p className="docs-lead">Lessons, behind-the-scenes notes and beginner stories.</p>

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
              <h3>Write for us</h3>
              <p>
                Are you a trader or teacher who can explain something clearly? Or a beginner who made a mistake others can learn from? Send us your story and we may publish it with your name.
              </p>
              <ul>
                <li>Teach, explain or tell a real story. No stock tips, calls or promotions.</li>
                <li>Keep it under 700 words, in your own words.</li>
                <li>Tell us the name you want shown. We read every submission before anything goes live.</li>
              </ul>
              <a href={submitLink} className="btn btn-primary">
                Send us your post
              </a>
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

      <footer className="footer">{APP_NAME} is a learning project. Virtual money only. Not investment advice.</footer>
    </div>
  );
}