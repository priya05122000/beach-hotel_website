// Shared "site revealed" signal for the full-screen preloader.
//
// The preloader plays on every full document load (first visit, refresh,
// direct URL visit). The inline boot script in `app/layout.tsx` sets
// `window.__siteRevealed` to `false` during parse; `SitePreloader` flips it
// to `true` and fires SITE_REVEALED_EVENT once the loader starts fading out.
// In-app (client-side) navigations never re-run the boot script, so the
// value stays `true` and the loader is not shown again. Undefined (SSR)
// also counts as revealed.

export const SITE_REVEALED_EVENT = "site:revealed";
// Hard cap: if JS never loads or hydration crashes, the loader still goes
// away after this long. Normal loads reveal much sooner (see SitePreloader).
const BOOT_FAILSAFE_MS = 8000;

/**
 * Inline, render-blocking boot script for <head>. Runs during HTML parse —
 * before first paint and before React — so the loader is either shown from
 * the first frame or hidden without ever flashing. (next/script's
 * "beforeInteractive" is queued for the Next runtime in the App Router, so
 * it would run too late for that.)
 */
export const PRELOADER_BOOT_SCRIPT = `(function(){
var d=document.documentElement,w=window;
d.classList.add("preloading");w.__siteRevealed=false;
setTimeout(function(){if(w.__siteRevealed===false){d.classList.remove("preloading");d.classList.add("preloader-skip");w.__siteRevealed=true;w.dispatchEvent(new Event(${JSON.stringify(SITE_REVEALED_EVENT)}));}},${BOOT_FAILSAFE_MS});
})();`;

export function isSiteRevealed(): boolean {
  return typeof window === "undefined" || window.__siteRevealed !== false;
}

/** Runs `cb` once the site is revealed (immediately if it already is). Returns an unsubscribe. */
export function onSiteRevealed(cb: () => void): () => void {
  if (isSiteRevealed()) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener(SITE_REVEALED_EVENT, handler, { once: true });
  return () => window.removeEventListener(SITE_REVEALED_EVENT, handler);
}

export function markSiteRevealed() {
  window.__siteRevealed = true;
  window.dispatchEvent(new Event(SITE_REVEALED_EVENT));
}
