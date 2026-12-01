// /sitemap.xml for each business's domain (only the pages that are switched on)
import { lookup } from "./_lib.js";
import { seoInfo } from "./_seo.js";
export async function onRequest({ request, env }) {
  const { site, host } = await lookup(request, env);
  const info = await seoInfo(site, host).catch(() => null);
  const f = (info && info.features) || {}, on = (k) => f[k] !== false;
  const pages = ["", "book.html"].concat(on("page_services") ? ["services.html"] : [], on("page_gallery") ? ["gallery.html"] : [], on("page_about") ? ["about.html"] : [], ["privacy.html"]);
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map((p) => `  <url><loc>https://${host}/${p}</loc></url>`).join("\n") + "\n</urlset>\n";
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
