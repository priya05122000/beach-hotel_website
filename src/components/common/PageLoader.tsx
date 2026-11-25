/**
 * Branded Palm Tree loader graphic. Presentational only — the parent owns
 * the background and positioning. The GIF loops natively; users who prefer
 * reduced motion get the static PNG instead (pure HTML, no JS needed).
 */
export default function PageLoader({ gifId }: { gifId?: string } = {}) {
    return (
        <picture>
            <source
                srcSet="/the-beach-bay-loader.png"
                media="(prefers-reduced-motion: reduce)"
            />
            {/* Plain <img> (not next/image) so the GIF is served as-is and keeps animating. */}
            <img
                id={gifId}
                src="/the-beach-bay-loader.gif"
                alt=""
                aria-hidden="true"
                width={426}
                height={426}
                fetchPriority="high"
                decoding="async"
                className="h-24 w-24 sm:h-32 sm:w-32"
            />
        </picture>
    );
}
