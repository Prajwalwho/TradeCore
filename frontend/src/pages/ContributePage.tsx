
import { useEffect, useState, type FormEvent } from "react";
import { Layout } from "../components/Layout";
import { ApiError } from "../lib/api-client";
import { fetchMe, type Me } from "../lib/auth-extra-api";
import { sendContribution, type ContributeKind } from "../lib/contribute-api";

const MAX_WORDS = 600;

const KINDS: { value: ContributeKind; title: string; text: string }[] = [
  { value: "BLOG", title: "Write a blog post", text: "Teach something you know, or share a trading mistake others can learn from." },
  { value: "QUESTION", title: "Ask a question", text: "About markets or about TradeCore. Good questions may be answered publicly." },
  { value: "SOLUTION", title: "Share a solution", text: "You solved a problem other beginners face. Explain how." },
  { value: "FEEDBACK", title: "Feedback or a bug", text: "Tell us what is confusing, broken or missing." },
];

export function ContributePage() {
  const [me, setMe] = useState<Me | null>(null);
  const [kind, setKind] = useState<ContributeKind>("BLOG");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [canPublish, setCanPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    fetchMe().then(setMe).catch(() => {});
  }, []);

  const verified = me?.emailVerified ?? true;

  const words = message.trim() ? message.trim().split(/\s+/).length : 0;
  const tooLong = words > MAX_WORDS;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await sendContribution({
        kind,
        title,
        message,
        canPublish,
        ...(name.trim() ? { displayName: name.trim() } : {}),
      });
      setDone(res.message);
      setTitle("");
      setMessage("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Layout>
      <h1>Write for TradeCore</h1>
      <p className="docs-lead">
        Have something useful to say? Send it to us. Good posts and answers get published on the blog or in the docs.
        Nothing goes live without us reading it first.
      </p>

      <div className="kind-grid">
        {KINDS.map((k) => (
          <button
            key={k.value}
            type="button"
            className={kind === k.value ? "kind-card active" : "kind-card"}
            onClick={() => setKind(k.value)}
          >
            <b>{k.title}</b>
            <span>{k.text}</span>
          </button>
        ))}
      </div>

      <div className="card contrib-rules">
        <h3>What we publish</h3>
        <ul>
          <li>Keep it under 600 words. Short and clear beats long.</li>
          <li>Clear, honest content that helps beginners learn how markets and trading work.</li>
          <li>Real mistakes and what you learned from them.</li>
          <li>We do not publish stock tips, "buy this" calls, promotions, links to other products, or abusive or off-topic text.</li>
          <li>We may edit lightly for clarity, or decline. We will reply to your email either way.</li>
        </ul>
      </div>

      {!verified && (
        <p className="error">Please confirm your email first (use the banner at the top), then you can send us your post.</p>
      )}

      {done ? (
        <div className="card contrib-done">
          <h3>Sent</h3>
          <p>{done}</p>
          <button className="btn btn-ghost" onClick={() => setDone(null)}>
            Send another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card contrib-form">
          {error && <p className="error">{error}</p>}
          <label>
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} minLength={3} maxLength={120} required />
          </label>
          <label>
            Your message
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              minLength={20}
              maxLength={5000}
              rows={10}
              required
            />
            <small className={tooLong ? "error" : ""}>{words} / {MAX_WORDS} words</small>
          </label>
          <label>
            Name to show if we publish it (optional)
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          </label>
          <label className="contrib-check">
            <input type="checkbox" checked={canPublish} onChange={(e) => setCanPublish(e.target.checked)} />
            <span>You may publish this, lightly edited, under the name above if you select it.</span>
          </label>
          <button type="submit" className="btn btn-primary" disabled={busy || !verified || tooLong}>
            {busy ? "Sending..." : "Send to the TradeCore team"}
          </button>
        </form>
      )}
    </Layout>
  );
}
