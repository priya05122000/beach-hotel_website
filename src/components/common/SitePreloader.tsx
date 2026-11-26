"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import PageLoader from "@/src/components/common/PageLoader";
import { isSiteRevealed, markSiteRevealed } from "@/src/lib/site-reveal";

const FADE_MS = 300;
// Once hydrated, never wait longer than this for fonts / window load —
// slow third-party assets (GTM, offscreen images) must not hold the loader.
const MAX_WAIT_AFTER_HYDRATION_MS = 2500;

// When the page is ready before the frame has finished drawing, the rest of
// the frame is drawn in at most this long (never cut off), then held briefly
// so the completed logo registers before the fade.
const FINISH_DRAW_MAX_MS = 350;
const COMPLETE_HOLD_MS = 150;

/**
 * Fast-forwards the loader frame from wherever its CSS animation currently
 * is to fully drawn. Resolves once the logo is complete.
 */
function finishLogo(box: SVGPathElement | null): Promise<void> {
  if (!box) return Promise.resolve();
  const remaining = parseFloat(getComputedStyle(box).strokeDashoffset) || 0;
  if (remaining <= 0.001) return Promise.resolve(); // already complete

  // Freeze the CSS animation at its current point, then take over from there.
  box.style.strokeDashoffset = String(remaining);
  box.style.animation = "none";
  const anim = box.animate(
    [{ strokeDashoffset: remaining }, { strokeDashoffset: 0 }],
    {
      duration: Math.max(120, remaining * FINISH_DRAW_MAX_MS),
      easing: "cubic-bezier(0.33, 0, 0.2, 1)",
      fill: "forwards",
    },
  );
  return anim.finished.then(
    () => {
      box.style.strokeDashoffset = "0";
      return new Promise((r) => setTimeout(r, COMPLETE_HOLD_MS));
    },
    () => undefined,
  );
}

function windowLoaded(): Promise<void> {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise((resolve) =>
    window.addEventListener("load", () => resolve(), { once: true }),
  );
}

/**
 * Full-screen loader shown on every full page load (first visit, refresh,
 * direct URL visit). Server-rendered so it covers the page from the very
 * first paint. It lives in the root layout, which persists across in-app
 * navigations, so client-side route changes never show it again.
 *
 * Hides as soon as the critical UI is ready: React hydrated (this effect
 * running), fonts loaded and the window `load` event — capped at
 * MAX_WAIT_AFTER_HYDRATION_MS. If the logo frame is still drawing at that
 * point it is fast-forwarded to complete first (FINISH_DRAW_MAX_MS), so the
 * site is never held for the animation and the animation is never cut off.
 * The boot script in site-reveal.ts is the
 * hard failsafe if hydration never happens.
 */
export default function SitePreloader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"active" | "fading" | "done">("active");

  // In dev Strict Mode React resets <html> attributes on remount, dropping
  // the class the boot script added. Re-apply it; a no-op in production.
  useLayoutEffect(() => {
    if (!isSiteRevealed()) document.documentElement.classList.add("preloading");
  }, []);

  useEffect(() => {
    // Already revealed (the boot script's failsafe fired) — the
    // `html.preloader-skip` CSS rule keeps the overlay hidden.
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

    let capTimer: ReturnType<typeof setTimeout> | undefined;
    const cap = new Promise<void>((resolve) => {
      capTimer = setTimeout(resolve, MAX_WAIT_AFTER_HYDRATION_MS);
    });

    Promise.race([Promise.all([document.fonts?.ready, windowLoaded()]), cap])
      // Page is ready: don't wait out the normal animation, just complete
      // whatever is left of the frame quickly so it never gets cut mid-draw.
      .then(() =>
        cancelled
          ? undefined
          : finishLogo(
              overlay?.querySelector<SVGPathElement>(".loader-box") ?? null,
            ),
      )
      .then(() => {
        if (cancelled || isSiteRevealed()) return;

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
      });

    return () => {
      cancelled = true;
      clearTimeout(capTimer);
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
      role="status"
      aria-label="Loading"
      aria-live="polite"
      aria-busy={phase === "active"}
      className={`fixed inset-0 z-9999 flex items-center justify-center bg-white transition-opacity duration-300 ease-out motion-reduce:transition-none ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <PageLoader />
    </div>
  );
}
