"use client";

import { useEffect, useRef, useState } from "react";
import PageLoader from "@/src/components/common/PageLoader";
import { isSiteRevealed, markSiteRevealed } from "@/src/lib/site-reveal";

// How long the full-screen loader stays up, measured from page open.
const LOADER_DURATION_MS = 2500;
const FADE_MS = 700;

/**
 * Full-screen loader shown on every full page load (first visit, refresh,
 * direct URL visit). Server-rendered so it covers the page from the very
 * first paint. It lives in the root layout, which persists across in-app
 * navigations, so client-side route changes never show it again.
 *
 * Reveals 2.5 seconds after the page was opened, then fades out.
 */
export default function SitePreloader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"active" | "fading" | "done">("active");

  useEffect(() => {
    // Already revealed (e.g. the boot script's failsafe fired) — nothing to do.
    if (isSiteRevealed()) return;

    const overlay = overlayRef.current;
    let cancelled = false;

    // Keep the hidden page from scrolling underneath. Lenis listens on
    // window, so stopping propagation at the overlay keeps it out too;
    // `html.preloading { overflow: hidden }` covers native/keyboard scroll.
    const block = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    overlay?.addEventListener("wheel", block, { passive: false });
    overlay?.addEventListener("touchmove", block, { passive: false });

    // performance.now() counts from navigation start, so this keeps the
    // loader on screen for LOADER_DURATION_MS from when the page was opened.
    const timer = setTimeout(() => {
      if (cancelled) return;

      // Start the revealed page at the top (unless a #hash target is
      // being handled by LenisProvider).
      if (!window.location.hash) {
        window.__lenis?.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
      }
      document.documentElement.classList.remove("preloading");
      setPhase("fading");
      // Fire now so page intro animations play as the loader fades away.
      markSiteRevealed();
    }, Math.max(0, LOADER_DURATION_MS - performance.now()));

    return () => {
      cancelled = true;
      clearTimeout(timer);
      overlay?.removeEventListener("wheel", block);
      overlay?.removeEventListener("touchmove", block);
    };
  }, []);

  useEffect(() => {
    if (phase !== "fading") return;
    const t = setTimeout(() => setPhase("done"), FADE_MS + 50);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      id="site-preloader"
      ref={overlayRef}
      aria-live="polite"
      className={`fixed inset-0 z-9999 bg-cream transition-opacity duration-700 ease-out ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <PageLoader gifId="site-preloader-gif" />
    </div>
  );
}
