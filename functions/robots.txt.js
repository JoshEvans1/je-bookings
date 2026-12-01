// /robots.txt for each business's domain
import { hostOf } from "./_lib.js";
export async function onRequest({ request, env }) {
  const host = hostOf(request, env) || new URL(request.url).hostname;
  const body = ["User-agent: *", "Disallow: /admin.html", "Disallow: /cancel.html", "Disallow: /pay.html", "Disallow: /paid.html", "Disallow: /review.html", "", `Sitemap: https://${host}/sitemap.xml`, ""].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
