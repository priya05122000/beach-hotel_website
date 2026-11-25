"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

// How long the logo stays up after an in-app navigation, then how long it fades.
const SHOW_MS = 500;
const FADE_MS = 150;

/**
 * Shows the static loader logo (the-beach-bay-loader.png) for 1s after every client-side route change.
 * Full page loads are covered by SitePreloader instead, so nothing shows on
 * the initial render. Sits below the Navbar (z-100) so the nav stays usable.
 */
export default function RouteChangeLoader() {
    const pathname = usePathname();
    const [prevPathname, setPrevPathname] = useState(pathname);
    const [phase, setPhase] = useState<"hidden" | "visible" | "fading">("hidden");
    // Bumped on every navigation so the timers restart if the user clicks again.
    const [navId, setNavId] = useState(0);

    // Adjust state during render (not in an effect) so the overlay is in the
    // same commit as the new page and it never flashes before the logo.
    if (pathname !== prevPathname) {
        setPrevPathname(pathname);
        setPhase("visible");
        setNavId((n) => n + 1);
    }

    useEffect(() => {
        if (navId === 0) return;
        const fade = setTimeout(() => setPhase("fading"), SHOW_MS);
        const hide = setTimeout(() => setPhase("hidden"), SHOW_MS + FADE_MS);
        return () => {
            clearTimeout(fade);
            clearTimeout(hide);
        };
    }, [navId]);

    if (phase === "hidden") return null;

    return (
        <div
            role="status"
            aria-label="Loading"
            className={`fixed inset-0 z-80 flex items-center justify-center bg-white transition-opacity duration-300 ease-out ${
                phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
        >
            <Image
                src="/the-beach-bay-loader.png"
                alt=""
                aria-hidden="true"
                width={426}
                height={426}
                priority
                className="h-24 w-24 sm:h-32 sm:w-32 animate-pulse"
            />
        </div>
    );
}
