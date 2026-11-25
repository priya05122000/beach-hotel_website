import Image from "next/image";

// In-content fallback for client-side navigations: Navbar and Footer stay
// visible, only <main> shows this while the next route streams in.
// Uses the static loader logo so it shows fully from the first frame,
// unlike the GIF which would only flash its opening frames on fast
// navigations. Full page loads are covered by SitePreloader instead.
export default function Loading() {
    return (
        <div
            role="status"
            aria-label="Loading"
            className="flex min-h-[60vh] items-center justify-center bg-white"
        >
            <Image
                src="/the-beach-bay-loader.png"
                alt="The Beach Bay Resort & Spa, Kanyakumari logo"
                width={426}
                height={426}
                priority
                className="h-24 w-24 sm:h-32 sm:w-32 animate-pulse"
            />
        </div>
    );
}
