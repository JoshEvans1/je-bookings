// /app-diary.webmanifest — the home-screen app, named after whichever business owns this domain.
import { lookup, businessName } from "./_lib.js";
export async function onRequest({ request, env }) {
  const { site } = await lookup(request, env);
  const name = await businessName(site);
  const short = name.length > 12 ? name.split(/\s+/)[0] : name;
  const m = { id: "/admin.html", name: name + " Diary", short_name: short, description: name + " booking diary", start_url: "/admin.html#diary", scope: "/admin.html" };
  Object.assign(m, { display: "standalone", orientation: "any", background_color: "#fbf7f3", theme_color: "#ead9cc", icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" } ] });
  return new Response(JSON.stringify(m), { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=300" } });
}
