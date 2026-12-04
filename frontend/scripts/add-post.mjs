// Usage (from the frontend folder): node scripts/add-post.mjs path/to/post.txt
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const contentFile = resolve(here, "../src/pages/blog-content.ts");
const sitemapFile = resolve(here, "../public/sitemap.xml");
const SITE = "https://tradecore-prajwal-web.onrender.com";

const input = process.argv[2];
if (!input) {
  console.error("Usage: node scripts/add-post.mjs <post.txt>");
  process.exit(1);
}

const raw = readFileSync(resolve(process.cwd(), input), "utf8").replace(/\r\n/g, "\n");
const split = raw.indexOf("\n---\n");
if (split === -1) {
  console.error("Put a line containing only --- between the header and the body.");
  process.exit(1);
}

const meta = {};
for (const line of raw.slice(0, split).split("\n")) {
  const m = line.match(/^(\w+):\s*(.+)$/);
  if (m) meta[m[1].toLowerCase()] = m[2].trim();
}
for (const key of ["title", "author", "summary"]) {
  if (!meta[key]) {
    console.error(`Missing "${key}:" in the header.`);
    process.exit(1);
  }
}

const tag = meta.tag ?? "Community";
const slug = (meta.slug ?? meta.title)
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "")
  .slice(0, 60);
const date = new Date().toISOString().slice(0, 10);

const blocks = raw
  .slice(split + 5)
  .trim()
  .split(/\n\s*\n/)
  .map((chunk) => {
    const lines = chunk.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 1 && lines[0].startsWith("## ")) return { type: "h", text: lines[0].slice(3).trim() };
    if (lines.every((l) => /^[-*] /.test(l))) return { type: "ul", items: lines.map((l) => l.slice(2).trim()) };
    return { type: "p", text: lines.join(" ") };
  });

const post = `  {
    slug: ${JSON.stringify(slug)},
    title: ${JSON.stringify(meta.title)},
    summary: ${JSON.stringify(meta.summary)},
    author: ${JSON.stringify(meta.author)},
    date: ${JSON.stringify(date)},
    tag: ${JSON.stringify(tag)},
    blocks: [
${blocks.map((b) => "      " + JSON.stringify(b) + ",").join("\n")}
    ],
  },
`;

const marker = "export const POSTS: Post[] = [\n";
let src = readFileSync(contentFile, "utf8");
if (!src.includes(marker)) {
  console.error("Could not find the POSTS list in blog-content.ts.");
  process.exit(1);
}
if (src.includes(`slug: ${JSON.stringify(slug)},`)) {
  console.error(`A post with the slug "${slug}" already exists. Add "slug: something-else" to the header.`);
  process.exit(1);
}
writeFileSync(contentFile, src.replace(marker, () => marker + post));

let sitemap = readFileSync(sitemapFile, "utf8");
const entry = `  <url><loc>${SITE}/blog/${slug}</loc><lastmod>${date}</lastmod></url>\n`;
writeFileSync(sitemapFile, sitemap.replace("</urlset>", () => entry + "</urlset>"));

console.log(`Added /blog/${slug} with ${blocks.length} blocks. Preview it with: npm run dev`);