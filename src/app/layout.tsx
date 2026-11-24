import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import SitePreloader from "../components/common/SitePreloader";
import { PRELOADER_BOOT_SCRIPT } from "../lib/site-reveal";
import { baseOpenGraph, DEFAULT_OG_IMAGE } from "../lib/seo";
import {
  arizonaSansBold,
  arizonaFlareRegular,
  arizonaSansRegular,
  arizonaLight,
} from "../lib/font";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://thebeachbay.in";
// Old GTM container — kept for reference, replaced by GTM-WQ3DMNGH.
// const GTM_ID = "GTM-NXXNDDNS";
const GTM_ID = "GTM-WQ3DMNGH";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "The Beach Bay — Kanyakumari",
    template: "%s | The Beach Bay",
  },
  description:
    "The Beach Bay, Kanyakumari — a luxury hotel at the confluence of three oceans, with fine rooms, amenities, dining, and sea views.",
  keywords: [
    "The Beach Bay Kanyakumari",
    "luxury hotel Kanyakumari",
    "hotel three oceans",
    "sea view hotel Kanyakumari",
    "resort Kanyakumari",
  ],
  authors: [{ name: "The Beach Bay", url: SITE_URL }],
  // No dedicated `publisher` field in Next's Metadata type — `other` emits
  // arbitrary <meta name="..."> tags for cases like this.
  other: {
    publisher: "The Beach Bay",
  },
  // Google Search Console ownership verification.
  verification: {
    google: "BUnan-lFgfz9RuEwF_hgMpSMfX_x8qYjWS_1qnz0wjs",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  // Pages that set their own `openGraph` must spread `baseOpenGraph` too;
  // see src/lib/seo.ts.
  openGraph: baseOpenGraph,
  twitter: {
    card: "summary_large_image",
    // Must match the X profile in src/lib/social-links.ts (x.com/TheBeachHotel_).
    site: "@TheBeachHotel_",
    creator: "@TheBeachHotel_",
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${arizonaSansBold.variable} ${arizonaFlareRegular.variable} ${arizonaSansRegular.variable} ${arizonaLight.variable}`}
      // The preloader boot script adds a class to <html> before hydration.
      suppressHydrationWarning
    >
      <head>
        {/* First-load preloader boot — must run during parse, before paint. */}
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_BOOT_SCRIPT }} />

        {/* Google Tag Manager */}
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;
            f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${GTM_ID}');
          `}
        </Script>
        {/* End Google Tag Manager */}
      </head>
      <body className="antialiased overflow-x-hidden" suppressHydrationWarning>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}

        {/* Without JS nothing would ever dismiss the loader. */}
        <noscript>
          <style>{`#site-preloader{display:none}`}</style>
        </noscript>
        <SitePreloader />

        {children}

        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              background: "var(--primary-dark)",
              color: "#fff",
              fontSize: "14px",
            },
          }}
        />
      </body>
    </html>
  );
}
