import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { APP_NAME } from "../brand";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";
import { DOCS, type Block } from "./docs-content";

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

export function DocsPage() {
  const { slug } = useParams<{ slug: string }>();
  const doc = slug ? DOCS.find((d) => d.slug === slug) : null;

  // Give each docs page its own title and description for browser tabs and search results.
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const oldTitle = document.title;
    const oldDescription = meta?.content ?? "";
    document.title = doc ? `${doc.title} – ${APP_NAME} Docs` : `Docs – ${APP_NAME}`;
    if (meta) {
      meta.content = doc
        ? doc.summary
        : "Learn how TradeCore works: order types, order matching, profit and loss, and where prices come from.";
    }
    return () => {
      document.title = oldTitle;
      if (meta) meta.content = oldDescription;
    };
  }, [doc]);

  return (
    <div className="docs">
      <nav className="landing-nav">
        <Link to="/" className="brand">
          <Logo size={30} />
          <span>{APP_NAME}</span>
        </Link>
        <div className="landing-actions">
          <ThemeToggle />
          <Link to="/login" className="btn btn-ghost">
            Log in
          </Link>
          <Link to="/register" className="btn btn-primary">
            <span className="hide-sm">Create free account</span>
            <span className="show-sm">Sign up</span>
          </Link>
        </div>
      </nav>

      <div className="docs-body">
        <aside className="docs-side">
          <Link to="/docs" className={!slug ? "active" : ""}>
            Overview
          </Link>
          {DOCS.map((d) => (
            <Link key={d.slug} to={`/docs/${d.slug}`} className={d.slug === slug ? "active" : ""}>
              {d.title}
            </Link>
          ))}
        </aside>

        <main className="docs-main">
          {!slug && (
            <>
              <h1>Docs</h1>
              <p className="docs-lead">
                Everything about how {APP_NAME} works, in plain language.
              </p>
              <div className="docs-cards">
                {DOCS.map((d) => (
                  <Link key={d.slug} to={`/docs/${d.slug}`} className="card docs-card">
                    <h4>{d.title}</h4>
                    <p>{d.summary}</p>
                  </Link>
                ))}
              </div>
            </>
          )}

          {slug && !doc && (
            <>
              <h1>Page not found</h1>
              <p>
                <Link to="/docs">Back to the docs</Link>
              </p>
            </>
          )}

          {doc && (
            <article>
              <h1>{doc.title}</h1>
              <p className="docs-lead">{doc.summary}</p>
              {doc.blocks.map(renderBlock)}
              <p className="docs-back">
                <Link to="/docs">← All docs</Link>
              </p>
            </article>
          )}
        </main>
      </div>

      <footer className="footer">{APP_NAME} is a learning project. Virtual money only. Not investment advice.</footer>
    </div>
  );
}