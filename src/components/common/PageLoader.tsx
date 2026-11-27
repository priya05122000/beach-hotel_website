import { preload } from "react-dom";

const PALM_SRC = "/loader-palm.png";

/**
 * Branded loader: the palm tree appears, then a navy frame draws around it
 * (clockwise from the top-right) while a band of light sweeps up across the
 * palm. Both are CSS animations (`.loader-box`, `.loader-shine` in
 * globals.css), so they start from the very first paint and SitePreloader
 * can fast-forward them the moment the page is ready instead of cutting
 * them off. Reduced-motion users get the finished logo.
 *
 * Presentational only — the parent owns the background and positioning.
 */
export default function PageLoader() {
    preload(PALM_SRC, { as: "image", fetchPriority: "high" });

    const palm = { href: PALM_SRC, x: 143, y: 113, width: 142, height: 219 };

    return (
        <svg
            viewBox="0 0 426 426"
            aria-hidden="true"
            className="loader-logo h-24 w-24 sm:h-32 sm:w-32"
        >
            <defs>
                {/* Limits the shine to the palm's own pixels. */}
                <mask id="loader-palm-mask" style={{ maskType: "alpha" }}>
                    <image {...palm} />
                </mask>
                {/* A soft light band, perpendicular to its direction of travel. */}
                <linearGradient
                    id="loader-shine-band"
                    gradientUnits="userSpaceOnUse"
                    x1={-12}
                    y1={18}
                    x2={12}
                    y2={-18}
                >
                    <stop offset="0" stopColor="#fff6c4" stopOpacity={0} />
                    <stop offset="0.5" stopColor="#fff6c4" stopOpacity={0.9} />
                    <stop offset="1" stopColor="#fff6c4" stopOpacity={0} />
                </linearGradient>
            </defs>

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
            <image {...palm} />
            <g mask="url(#loader-palm-mask)">
                <rect
                    className="loader-shine"
                    x={-300}
                    y={-300}
                    width={600}
                    height={600}
                    fill="url(#loader-shine-band)"
                />
            </g>
        </svg>
    );
}
