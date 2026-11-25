import Image from "next/image";

// In-content fallback for client-side navigations: Navbar and Footer stay
// visible, only <main> shows this while the next route streams in.
// Uses the static loader logo so it shows fully from the first frame.
// `.route-loading` delays its appearance (globals.css) so fast/prefetched
// navigations never flash it. Full page loads use SitePreloader instead.
export default function Loading() {
    return (
        <div
            role="status"
            aria-label="Loading"
            className="route-loading flex min-h-[60vh] items-center justify-center bg-white"
        >
            <Image
                src="/the-beach-bay-loader.png"
                alt=""
                aria-hidden="true"
                width={426}
                height={426}
                className="h-24 w-24 sm:h-32 sm:w-32 motion-safe:animate-pulse"
            />
        </div>
    );
}
