"use client";

import { useState, useCallback, useRef, memo } from "react";
import Section from "@/src/components/common/Section";
import Eyebrow from "@/src/components/common/Eyebrow";
import Image from "next/image";
import { useIsomorphicLayoutEffect } from "@/src/hooks/useIsomorphicLayoutEffect";
import { Offer } from "@/src/types";
import { Copy } from "lucide-react";

interface ExclusiveOffersSectionProps {
  offerDatas: Offer[];
}

const BlobOverlay = ({
  id,
  imageSrc,
}: {
  id: number;
  imageSrc: string;
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 1024 1170"
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <mask id={`blobMask-${id}`}>
        <rect
          x="0"
          y="0"
          width="1024"
          height="1170"
          fill="white"
        />
        <g
          transform="translate(0,1170) scale(0.067368,-0.067396)"
          fill="black"
          stroke="none"
        >
          <path d="M0 13917 l0 -3443 43 -21 c121 -59 270 -216 340 -358 81 -164 99 -294 78 -575 -6 -85 -23 -310 -36 -500 -14 -190 -48 -650 -75 -1022 -56 -760 -59 -855 -30 -975 61 -254 254 -473 505 -574 201 -80 427 -80 625 0 104 42 194 108 350 252 145 134 994 919 1440 1331 129 119 255 232 280 251 245 185 593 217 870 78 127 -63 6 44 1510 -1346 273 -253 515 -468 553 -492 70 -46 166 -89 252 -114 34 -9 99 -14 205 -13 142 0 162 2 238 28 239 79 416 233 522 452 71 147 82 282 55 644 -8 107 -28 382 -45 610 -124 1696 -121 1643 -96 1762 63 294 275 530 565 628 37 12 312 59 675 115 336 51 892 137 1236 189 344 53 648 102 675 110 135 37 281 123 371 218 155 164 234 366 234 596 0 265 -114 496 -319 650 -42 31 -517 359 -1056 727 -628 430 -1004 693 -1048 735 -243 228 -328 569 -219 884 18 51 88 185 189 361 1100 1912 1103 1918 1133 2013 17 51 33 127 37 168 l6 74 -5032 0 -5031 0 0 -3443z" />
        </g>
      </mask>

      <filter
        id={`frostedBlur-${id}`}
        x="-5%"
        y="-5%"
        width="110%"
        height="110%"
      >
        <feGaussianBlur stdDeviation="55" />
      </filter>

      <linearGradient
        id={`specular-${id}`}
        x1="0%"
        y1="0%"
        x2="40%"
        y2="60%"
      >
        <stop
          offset="0%"
          stopColor="#ffffff"
          stopOpacity="0.45"
        />
        <stop
          offset="60%"
          stopColor="#ffffff"
          stopOpacity="0.08"
        />
        <stop
          offset="100%"
          stopColor="#ffffff"
          stopOpacity="0"
        />
      </linearGradient>
    </defs>

    <image
      href={imageSrc}
      x="0"
      y="0"
      width="100%"
      height="1170"
      preserveAspectRatio="xMidYMid slice"
      filter={`url(#frostedBlur-${id})`}
      mask={`url(#blobMask-${id})`}
    />

    <rect
      x="0"
      y="0"
      width="1024"
      height="1170"
      fill="#FFC13B"
      fillOpacity="0.42"
      mask={`url(#blobMask-${id})`}
    />

    <rect
      x="0"
      y="0"
      width="100%"
      height="1170"
      fill={`url(#specular-${id})`}
      mask={`url(#blobMask-${id})`}
    />
  </svg>
);

const OfferCard = memo(function OfferCard({
  offer,
  index,
  isActive,
  isCopied,
  onCardClick,
  onCopy,
}: {
  offer: Offer;
  index: number;
  isActive: boolean;
  isCopied: boolean;
  onCardClick: (offerId: string, isActive: boolean) => void;
  onCopy: (e: React.MouseEvent, offerId: string, code: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  // Loyalty offers store either a full URL or a base64 data URL; older
  // entries may still hold a bare upload path.
  const imageUrl = !offer.image_url
    ? "/home/beachfront-hotel-pool-ocean-view.webp"
    : /^(https?:|data:)/.test(offer.image_url)
      ? offer.image_url
      : `${process.env.NEXT_PUBLIC_API_URL}/uploads/${offer.image_url}`;

  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    const inner = innerRef.current;
    if (!container || !inner) return;

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      if (cancelled) return;

      ctx = gsap.context(() => {
        // Skip the decorative parallax on small screens — it's extra
        // scroll-driven work that competes with everything else animating
        // at once, and isn't worth the main-thread cost at mobile sizes.
        gsap.matchMedia().add("(min-width: 768px)", () => {
          gsap.fromTo(
            inner,
            { y: -32 },
            {
              y: 32,
              ease: "none",
              scrollTrigger: {
                trigger: container,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        });
      }, container);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <div
      onClick={() => onCardClick(offer.id, isActive)}
      className="group relative h-100 xl:h-110 overflow-hidden "
    >
      <div ref={containerRef} className="relative h-full w-full overflow-hidden ">
        <div ref={innerRef} className="absolute -top-8 -bottom-8 inset-x-0">
          <Image
            src={imageUrl}
            alt={offer.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            // Loyalty images are pre-signed S3 URLs whose signature changes on
            // every API call, so optimizing them would re-encode endlessly.
            unoptimized={imageUrl.includes("X-Amz-Signature=")}
            className="object-cover transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
          />
        </div>

        <div
          className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-700 opacity-0 lg:group-hover:opacity-100 ${isActive
            ? "opacity-100 lg:opacity-0"
            : ""
            }`}
        >
          <BlobOverlay
            id={index}
            imageSrc={imageUrl}
          />
        </div>
      </div>

      <div className="absolute inset-0 z-20 flex flex-col p-5">

        {/* Spacer   absorbs expansion so bottom row stays anchored */}
        <div className="flex-1" />

        {/* 1st: Content */}
        <div
          className={`overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] max-h-0 opacity-0 translate-y-4 lg:group-hover:max-h-32 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 ${isActive
            ? "max-h-32 opacity-100 translate-y-0 lg:max-h-0 lg:opacity-0 lg:translate-y-4"
            : ""
            }`}
        >
          <p className="text-white px-2 pb-6 lg:pb-3">
            {offer.short_description}
          </p>
        </div>

        {/* 2nd: Offer name (+ discount) badge + promo code side by side */}
        <div className="flex items-center  justify-between gap-4">
          <div className={`inline-flex  text-white bg-primary/20 transition-colors duration-700 lg:group-hover:bg-transparent ${isActive ? "bg-transparent" : ""}`}>
            <p className="type-caption flex  items-center px-2 py-2 transition-all duration-700 uppercase text-white">
              {offer.title}
              {offer.discount_label ? ` · ${offer.discount_label}` : ""}
            </p>
          </div>
          {offer.promo_code && (
            <button
              type="button"
              onClick={(e) => onCopy(e, offer.id, offer.promo_code!)}
              aria-label={`Copy promo code ${offer.promo_code}`}
              className={`type-body-sm text-white flex shrink-0 cursor-pointer items-center gap-2  transition-all duration-700 opacity-0  lg:group-hover:opacity-100 lg:group-hover:translate-x-0 ${isActive ? "opacity-100 translate-x-0 lg:opacity-0 lg:translate-x-2" : ""}`}
            >
              {isCopied ? "Copied!" : offer.promo_code}{" "}
              <Copy className="w-3 h-3 " />
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

export default function ExclusiveOffersSection({
  offerDatas,
}: ExclusiveOffersSectionProps) {
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);


  const handleCardClick = useCallback(
    (offerId: string, isActive: boolean) => {
      if (window.innerWidth < 1024) {
        setActiveCard(isActive ? null : offerId);
      }
    },
    []
  );


  const handleCopy = useCallback(
    (e: React.MouseEvent, offerId: string, code: string) => {
      e.stopPropagation();
      navigator.clipboard.writeText(code);
      setCopiedId(offerId);
      setTimeout(() => setCopiedId((prev) => (prev === offerId ? null : prev)), 2000);
    },
    []
  );

  return (
    <Section className="pt-16 pb-16  lg:pt-20 lg:pb-20">
      <Eyebrow align="center" className="font-normal">
        Exclusive Offers
      </Eyebrow>

      <p className={`max-w-lg  ml-auto my-10 type-body sm:text-right text-charcoal`}>
        Exceptional stays begin with exceptional value. Browse our exclusive offers and enjoy special privileges, seasonal savings, and thoughtfully selected packages designed to make your time at The Beach Bay, Kanyakumari even more memorable.

      </p>

      <div className="grid gap-4 lg:gap-6 type-body xl:gap-10 md:grid-cols-2 lg:grid-cols-3">
        {offerDatas.map((offer, index) => (
          <OfferCard
            key={offer.id}
            offer={offer}
            index={index}
            isActive={activeCard === offer.id}
            isCopied={copiedId === offer.id}
            onCardClick={handleCardClick}
            onCopy={handleCopy}
          />
        ))}
      </div>
    </Section>
  );
}