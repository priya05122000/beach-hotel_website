import { preload } from "react-dom";

/**
 * Branded loader: the palm tree appears, then a navy frame draws around it
 * (clockwise from the top-right). The frame is an SVG stroke animated in CSS
 * (`.loader-box` in globals.css), so it starts from the very first paint and
 * SitePreloader can fast-forward it the moment the page is ready instead of
 * cutting it off mid-draw. Reduced-motion users get the finished logo.
 *
 * Presentational only — the parent owns the background and positioning.
 */
export default function PageLoader() {
    preload("/loader-palm.png", { as: "image", fetchPriority: "high" });

    return (
        <svg
            viewBox="0 0 426 426"
            aria-hidden="true"
            className="h-24 w-24 sm:h-32 sm:w-32"
        >
            <path
                className="loader-box"
                d="M263 150.5H287V338H113.5V150.5H161"
                pathLength={1}
                fill="none"
                stroke="#002E4E"
                strokeWidth={12}
            />
            {/* Above the frame so the fronds overlap it; the trunk is cropped
                to end on the bottom edge. */}
            <image href="/loader-palm.png" x={143} y={113} width={142} height={219} />
        </svg>
    );
}
