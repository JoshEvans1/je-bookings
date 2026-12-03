// /icon-maskable-512.png — Lunell's own artwork on her domain; a neutral version for everyone else (until they upload their own).
import { hostOf, useOwnIcons, ownerIcon } from "./_lib.js";
export async function onRequest({ request, env, next }) {
  if (useOwnIcons(hostOf(request, env), env)) return next();
  const own = await ownerIcon(request, env); if (own) return own;
  const u = new URL(request.url); u.pathname = "/generic/icon-maskable-512.png";
  return env.ASSETS.fetch(new Request(u.toString(), request));
}
