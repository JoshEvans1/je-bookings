// Shared by the Cloudflare Pages Functions: which customer is this domain?
// Asks JE Design HQ (public lookup, publishable key only) and caches the answer for 5 minutes.
const DEMO_NAMES = { salon: "Willow & Ash", barber: "Northgate Barbers", nails: "Studio Nine" };

export function hostOf(request, env) {
  let h = new URL(request.url).hostname.toLowerCase().replace(/^www\./, "");
  if (h.endsWith(".pages.dev") || h === "localhost" || h === "127.0.0.1") h = (env.PREVIEW_HOST || "").toLowerCase();
  return h;
}

export async function lookup(request, env) {
  const host = hostOf(request, env);
  if (!host || !env.HQ_URL || !env.HQ_KEY) return { host, site: null };
  const cache = caches.default, key = new Request("https://je-site-cache/" + encodeURIComponent(host));
  const hit = await cache.match(key);
  if (hit) return { host, site: await hit.json() };
  let site = null;
  try {
    const r = await fetch(env.HQ_URL.replace(/\/+$/, "") + "/rest/v1/rpc/site_for_host", {
      method: "POST", headers: { apikey: env.HQ_KEY, Authorization: "Bearer " + env.HQ_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ h: host }),
    });
    if (r.ok) site = await r.json();
  } catch (e) { /* HQ unreachable: fall through */ }
  if (site) site.name = await businessName(site);
  if (site) await cache.put(key, new Response(JSON.stringify(site), { headers: { "Cache-Control": "max-age=300" } }));
  return { host, site };
}

export async function businessName(site) {
  if (!site) return "Bookings";
  if (site.demo) return DEMO_NAMES[site.demo] || "Demo";
  try {
    const r = await fetch(site.url + "/rest/v1/settings?select=business_name&id=eq.1", { headers: { apikey: site.key, Authorization: "Bearer " + site.key } });
    const j = await r.json();
    return (j && j[0] && j[0].business_name) || "Bookings";
  } catch (e) { return "Bookings"; }
}

export function useOwnIcons(host, env) {
  return String(env.OWN_ICON_HOSTS || "lunellbeauty.co.uk").split(/[\s,]+/).filter(Boolean).includes(host);
}
