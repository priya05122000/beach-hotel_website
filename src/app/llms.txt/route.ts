import sitemap from "@/src/app/sitemap";
import { getBlogList } from "@/src/service/blogs";
import { getRoomsData } from "@/src/service/rooms";
import { BOOKING_URL, PHONE_NUMBERS, SUPPORT_EMAIL } from "@/src/lib/site-links";

// Regenerated hourly from the CMS so room rates and guides never go stale.
export const revalidate = 3600;

const ORIGIN = "https://thebeachbay.in";

// Descriptions for the hand-written pages, keyed by path. Any sitemap URL not
// listed here (e.g. a new page) is still emitted, just without a description.
const PAGES: Record<string, { name: string; desc: string }> = {
  "/": { name: "Home", desc: "Book your stay at The Beach Bay Kanyakumari: sea-view rooms, infinity pool, beachfront location and direct-booking rates." },
  "/rooms": { name: "Rooms & Suites", desc: "Room types with sea views, rates and booking." },
  "/facilities": { name: "Facilities", desc: "Infinity pool, spa, dining, room service, parking and guest services." },
  "/gallery": { name: "Gallery", desc: "Photos of rooms, sea views, dining and the surrounding coastline." },
  "/destinations": { name: "Nearby Destinations", desc: "Temples, monuments and landmarks within easy reach of the hotel." },
  "/blog": { name: "Blog", desc: "Kanyakumari travel guides and tips." },
  "/about-us": { name: "About Us", desc: "The hotel's story and team." },
  "/contact-us": { name: "Contact Us", desc: "Address, directions, phone numbers and enquiries." },
  "/terms-and-conditions": { name: "Terms & Conditions", desc: "Website use, reservations, check-in requirements, guest policies and cancellations." },
  "/privacy-policy": { name: "Privacy Policy", desc: "How guest data is collected and used." },
};

const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
const pathOf = (url: string) => new URL(url).pathname.replace(/\/+$/, "") || "/";

export async function GET() {
  const [entries, blogsRes, roomsRes] = await Promise.all([
    sitemap(),
    getBlogList().catch(() => null),
    getRoomsData().catch(() => null),
  ]);

  const blogsBySlug = new Map(
    (blogsRes?.data ?? []).map((b) => [b.slug, b] as const)
  );
  const rooms = (roomsRes?.data ?? []).filter((r) => r.is_active !== false);

  const pageLines: string[] = [];
  const guideLines: string[] = [];
  for (const e of entries) {
    const path = pathOf(e.url);
    const url = `${ORIGIN}${path === "/" ? "/" : path}`;
    if (path.startsWith("/blog/")) {
      const b = blogsBySlug.get(path.slice("/blog/".length));
      const desc = clean(b?.meta_description);
      guideLines.push(`- [${clean(b?.title) || path}](${url})${desc ? `: ${desc}` : ""}`);
    } else {
      const p = PAGES[path];
      pageLines.push(`- [${p?.name ?? path}](${url})${p ? `: ${p.desc}` : ""}`);
    }
  }

  const roomLines = rooms.map((r) => {
    const price = Number(r.price_per_night);
    const parts = [
      Number.isFinite(price) && price > 0
        ? `from INR ${price.toLocaleString("en-IN")} per night`
        : null,
      r.adults ? `${r.adults} adults` : null,
    ].filter(Boolean);
    return `- ${clean(r.name)}${parts.length ? `: ${parts.join(", ")}` : ""}`;
  });

  const body = [
    "# The Beach Bay",
    "",
    "> Luxury hotel in Kanyakumari, India, set at the confluence of three oceans: the Arabian Sea, the Bay of Bengal, and the Indian Ocean. Offers sea-view rooms and suites, an infinity pool, dining, a spa and event facilities, with easy access to Kanyakumari's landmarks and temples.",
    "",
    "## Booking and contact",
    "",
    `- Book direct: ${BOOKING_URL}`,
    "- Address: 6/61H, Beach Road, Kanyakumari, Tamil Nadu 629702, India",
    ...PHONE_NUMBERS.map((p) => `- Phone: ${p.display}`),
    `- Email: ${SUPPORT_EMAIL}`,
    "- Check-in 2:00 PM, check-out 11:00 AM",
    "",
    "## Pages",
    "",
    ...pageLines,
    "",
    ...(roomLines.length
      ? [
          "## Room types and rates",
          "",
          "Rates are base nightly prices in Indian rupees. Taxes and offers vary; confirm the current price on the booking page.",
          "",
          ...roomLines,
          "",
        ]
      : []),
    ...(guideLines.length
      ? ["## Kanyakumari travel guides", "", ...guideLines, ""]
      : []),
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
