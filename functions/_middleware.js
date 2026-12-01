// Runs on every page of the shared booking platform: adds Google (SEO) details for whichever business
// owns the domain, and keeps the site off Google until it's switched on in JE Design HQ.
import { lookup } from "./_lib.js";
import { seoInfo, pageMeta, businessJson } from "./_seo.js";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function onRequest(ctx) {
  const res = await ctx.next();
  const type = res.headers.get("content-type") || "";
  if (!type.includes("text/html")) return res;
  let info = null, site = null, host = "";
  try { ({ site, host } = await lookup(ctx.request, ctx.env)); info = await seoInfo(site, host); } catch (e) { /* fall through: keep hidden */ }
  const url = new URL(ctx.request.url), origin = "https://" + (url.hostname.startsWith("www.") ? url.hostname.slice(4) : url.hostname);
  const meta = info ? pageMeta(info, url.pathname, origin) : null;
  const hidden = !info || !info.visible || !meta || meta.private;
  const out = new Response(res.body, res);
  if (hidden) out.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (!meta || meta.private) return out;
  const tags = [
    `<link rel="canonical" href="${esc(meta.canonical)}">`,
    `<meta property="og:type" content="website">`, `<meta property="og:site_name" content="${esc(info.c.business_name)}">`,
    `<meta property="og:title" content="${esc(meta.title)}">`, `<meta property="og:description" content="${esc(meta.desc)}">`,
    `<meta property="og:url" content="${esc(meta.canonical)}">`, meta.image ? `<meta property="og:image" content="${esc(meta.image)}">` : "",
    `<meta name="twitter:card" content="${meta.image ? "summary_large_image" : "summary"}">`,
    hidden ? `<meta name="robots" content="noindex, nofollow">` : "",
    url.pathname === "/" || /index\.html$/i.test(url.pathname) ? `<script type="application/ld+json">${businessJson(info, origin)}</script>` : "",
  ].filter(Boolean).join("\n");
  return new HTMLRewriter()
    .on("title", { element(el) { el.setInnerContent(meta.title); } })
    .on('meta[name="description"]', { element(el) { el.setAttribute("content", meta.desc); } })
    .on('meta[name="apple-mobile-web-app-title"]', { element(el) { el.setAttribute("content", String(info.c.business_name || "").slice(0, 20)); } })
    .on("head", { element(el) { el.append(tags, { html: true }); } })
    .transform(out);
}
