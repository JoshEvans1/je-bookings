// /config.js — tells the booking site which database to use, based on the domain it's opened on.
import { lookup, hostOf, useOwnIcons } from "./_lib.js";
export async function onRequest({ request, env }) {
  const { site } = await lookup(request, env);
  const extra = useOwnIcons(hostOf(request, env), env) ? "" : `,TEXT_LOGO:true,NAME:${JSON.stringify((site && site.name) || "")}`;
  let js;
  if (site && site.demo) js = `window.BOOKING_CONFIG={DEMO:${JSON.stringify(site.demo)}${extra}};document.write('<script src="/demo.js?v=20261204h"><\\/script>');`;
  else if (site && site.url && site.key && site.live !== false) js = `window.BOOKING_CONFIG={SUPABASE_URL:${JSON.stringify(site.url)},SUPABASE_ANON_KEY:${JSON.stringify(site.key)}${extra}};`;
  else js = `window.BOOKING_CONFIG={};`;
  return new Response(js + "\n", { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=60" } });
}
