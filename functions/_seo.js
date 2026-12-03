// Google (SEO) details for a customer's site: read from their own database, cached for 5 minutes.
export async function seoInfo(site, host) {
  if (!site || site.demo || !site.url || !site.key) return null;
  const cache = caches.default, key = new Request("https://je-seo-cache/" + encodeURIComponent(host));
  const hit = await cache.match(key);
  if (hit) return await hit.json();
  const h = { apikey: site.key, Authorization: "Bearer " + site.key };
  const get = (path) => fetch(site.url + "/rest/v1/" + path, { headers: h }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const [settings, services, cfg] = await Promise.all([
    get("settings?select=*&id=eq.1"),
    get("services?select=name,price,price_from,category,description&active=eq.true&order=sort,name"),
    get("site_config?select=search_visible,features,logo_url&id=eq.1"),
  ]);
  const c = (settings && settings[0]) || null;
  if (!c) return null;
  const sc = (cfg && cfg[0]) || {};
  const info = { c, services: services || [], visible: sc.search_visible === true, features: sc.features || {}, logo: sc.logo_url || "" };
  await cache.put(key, new Response(JSON.stringify(info), { headers: { "Cache-Control": "max-age=300" } }));
  return info;
}

const clip = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…"; };
const firstPara = (s) => String(s || "").split(/\n\s*\n/)[0] || "";

export function pageMeta(info, path, origin) {
  const c = info.c, name = c.business_name || "Book online", area = (c.seo_area || "").trim();
  const svcNames = info.services.slice(0, 6).map((s) => s.name).join(", ");
  const page = (path.replace(/^\//, "") || "index.html").toLowerCase();
  const baseDesc = c.seo_description || clip(firstPara(c.about), 155) || `${name}${area ? " in " + area : ""}. Book your appointment online.`;
  const pages = {
    "index.html": { title: c.seo_title || `${name}${area ? " – " + area : ""}${c.tagline ? " | " + clip(c.tagline, 50) : ""}`, desc: baseDesc },
    "book.html": { title: `Book Online – ${name}`, desc: `Book your appointment with ${name}${area ? " in " + area : ""} online, any time.${svcNames ? " " + clip(svcNames, 100) + "." : ""}` },
    "services.html": { title: `Services & Prices – ${name}`, desc: clip(`Treatments and prices at ${name}${area ? ", " + area : ""}: ${svcNames}.`, 158) },
    "gallery.html": { title: `Gallery – ${name}`, desc: `See recent work from ${name}${area ? " in " + area : ""}.` },
    "about.html": { title: `About – ${name}`, desc: clip(firstPara(c.about_me || c.about), 155) || baseDesc },
    "privacy.html": { title: `Privacy – ${name}`, desc: `How ${name} looks after your details.` },
  };
  const m = pages[page];
  if (!m) return { private: true };
  return { ...m, canonical: origin + (page === "index.html" ? "/" : "/" + page), image: c.home_photo || c.about_photo || info.logo || "" };
}

export function businessJson(info, origin) {
  const c = info.c;
  const D = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const hm = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const hours = [];
  for (let d = 0; d < 7; d++) { const w = c.hours && c.hours[d]; if (Array.isArray(w)) hours.push({ "@type": "OpeningHoursSpecification", dayOfWeek: D[d], opens: hm(+w[0]), closes: hm(+w[1]) }); }
  const sameAs = [];
  if (c.instagram) sameAs.push("https://www.instagram.com/" + String(c.instagram).replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/\/.*$/, ""));
  if (/^https?:\/\//.test(c.facebook || "")) sameAs.push(c.facebook);
  const j = {
    "@context": "https://schema.org", "@type": "LocalBusiness", "@id": origin + "/#business",
    name: c.business_name, url: origin + "/", description: clip(firstPara(c.about) || c.tagline, 300) || undefined,
    telephone: c.phone || undefined, email: c.email || undefined,
    address: c.address ? { "@type": "PostalAddress", streetAddress: c.address, addressCountry: "GB" } : undefined,
    areaServed: c.seo_area || undefined, keywords: c.seo_keywords || undefined,
    image: c.home_photo || c.about_photo || info.logo || undefined, logo: info.logo || undefined,
    openingHoursSpecification: hours.length ? hours : undefined, sameAs: sameAs.length ? sameAs : undefined,
    potentialAction: { "@type": "ReserveAction", target: origin + "/book.html" },
  };
  if (info.services.length) j.hasOfferCatalog = { "@type": "OfferCatalog", name: "Treatments", itemListElement: info.services.slice(0, 50).map((s) => ({
    "@type": "Offer", priceCurrency: "GBP", price: String(s.price), itemOffered: { "@type": "Service", name: s.name, description: s.description || undefined } })) };
  return JSON.stringify(j).replace(/</g, "\\u003c");
}
