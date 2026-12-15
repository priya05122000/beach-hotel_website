import { PHONE_NUMBER } from "@/src/lib/site-links";
import { SOCIAL_LINKS } from "@/src/lib/social-links";

const ORIGIN = "https://thebeachbay.in";
const ORG_ID = `${ORIGIN}/#organization`;
const WEBSITE_ID = `${ORIGIN}/#website`;
const HOTEL_ID = `${ORIGIN}/#hotel`;

// One brand name everywhere: "The Beach Bay". The longer descriptor is kept
// only as an alternate name.
const BRAND_NAME = "The Beach Bay";
const SAME_AS = SOCIAL_LINKS.map((link) => link.href);
const LOGO_URL = `${ORIGIN}/the-beach-bay-kanyakumari-logo.png`;
const IMAGE_URL = `${ORIGIN}/home/hotel-poolside-exterior-dusk.webp`;

// Sitewide entity graph. Keep check-in/out in step with the Footer
// ("Check-In — 2:00 PM", "Check-Out — 11:00 AM").
// Intentionally omitted until confirmed: starRating (needs an official
// classification) and Spa / Restaurant amenities.
const SITE_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: BRAND_NAME,
      alternateName: ["The Beach Bay Resort & Spa", "The Beach Bay Kanyakumari"],
      url: `${ORIGIN}/`,
      logo: { "@type": "ImageObject", url: LOGO_URL },
      sameAs: SAME_AS,
      contactPoint: {
        "@type": "ContactPoint",
        telephone: PHONE_NUMBER,
        contactType: "reservations",
        areaServed: "IN",
      },
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: `${ORIGIN}/`,
      name: BRAND_NAME,
      inLanguage: "en-IN",
      publisher: { "@id": ORG_ID },
    },
    {
      "@type": "Hotel",
      "@id": HOTEL_ID,
      name: BRAND_NAME,
      alternateName: ["The Beach Bay Resort & Spa", "The Beach Bay Kanyakumari"],
      description:
        "A luxury hotel in Kanyakumari at the confluence of the Arabian Sea, Bay of Bengal, and Indian Ocean.",
      url: `${ORIGIN}/`,
      image: IMAGE_URL,
      logo: LOGO_URL,
      telephone: PHONE_NUMBER,
      checkinTime: "14:00",
      checkoutTime: "11:00",
      address: {
        "@type": "PostalAddress",
        streetAddress: "6/61H, Beach Road",
        addressLocality: "Kanyakumari",
        addressRegion: "Tamil Nadu",
        postalCode: "629702",
        addressCountry: "IN",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 8.0883,
        longitude: 77.5385,
      },
      amenityFeature: [
        { "@type": "LocationFeatureSpecification", name: "Sea View", value: true },
        { "@type": "LocationFeatureSpecification", name: "Swimming Pool", value: true },
        { "@type": "LocationFeatureSpecification", name: "Free Wi-Fi", value: true },
      ],
      sameAs: SAME_AS,
      parentOrganization: { "@id": ORG_ID },
    },
  ],
};

export default function HotelJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_GRAPH) }}
    />
  );
}
