"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LazySection from "@/src/components/common/LazySection";

import {
  Layers,
  Users,
  UserRound,
  BedDouble,
  Wifi,
  Wind,
  Wine,
  Bath,
  Waves,
  Tv,
  UtensilsCrossed,
  Sofa,
  LockKeyhole,
  ConciergeBell,
  WashingMachine,
  Accessibility,
  // PawPrint, // pet-friendly hidden for now
  Sparkles,
  Ruler,
  Eye,
  Sunrise,
  Sunset,
  Droplets,
  Compass,
  DoorOpen,
  Coffee,
  Shirt,
  AlarmClock,
  Expand,
  Sun,
  Star,
  Moon,
  Armchair,
  Building2,
  Clock,
  Heart,
  Hotel,
  IndianRupee,
  Tag,
} from "lucide-react";

import type { Room } from "@/src/types";
import Section from "@/src/components/common/Section";
import Eyebrow from "@/src/components/common/Eyebrow";
import SubHeading from "@/src/components/common/SubHeading";
import PillLinkButton from "@/src/components/common/PillLinkButton";
import { applyParallax } from "@/src/lib/gsap/useParallax";
import Pill from "./Pill";

gsap.registerPlugin(ScrollTrigger);

// Each row renders its own carousel — don't fetch embla-carousel until the
// first row is about to scroll into view.
const DynamicRoomSlider = dynamic(() => import("./RoomSlider"), {
  ssr: false,
});

const pad2 = (n: number) => String(n).padStart(2, "0");

// Occupancy as set in the CMS, e.g. "PAX (02+01)" or "SINGLE OCCUPANCY".
function getOccupancyLabel(room: Room): string | null {
  if (room.occupancy_type === "single") return "Single Occupancy";
  if (room.occupancy_type === "pax" && room.adults != null) {
    return `Pax (${pad2(room.adults)}+${pad2(room.children ?? 0)})`;
  }
  return room.pax_details?.trim() || null;
}

function RoomRow({
  room,
  index,
  totalRooms,
}: {
  room: Room;
  index: number;
  totalRooms: number;
}) {
  const isEven = index % 2 === 0;
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  // If total is even -> 1st,3rd... get ivory
  // If total is odd -> 2nd,4th... get ivory
  const shouldHaveIvory = totalRooms % 2 === 0 ? isEven : !isEven;

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 640px)", () => {
        cardsRef.current.forEach((card, i) => {
          applyParallax(card, {
            trigger: sectionRef.current,
            from: i === 0 ? 30 : 15,
            to: i === 0 ? -30 : -15,
            scrub: 1,
          });
        });

        ScrollTrigger.refresh();
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Kept in sync with ADDITIONAL_KEYS_OPTIONS in
  // beachhotelcmsfrontend/src/app/(protected)/rooms/roomOptions.ts —
  // every value the CMS lets an admin pick should have an icon here.
  const AMENITY_MAP: Record<string, React.ElementType> = {
    "Air Conditioning": Wind,
    "Wi-Fi": Wifi,
    Minibar: Wine,
    Balcony: DoorOpen,
    Bathtub: Bath,
    "Private Pool": Waves,
    Jacuzzi: Droplets,
    Kitchen: UtensilsCrossed,
    "Living Room": Sofa,
    "Smart TV": Tv,
    "Safe Deposit Box": LockKeyhole,
    "Room Service": ConciergeBell,
    "Laundry Service": WashingMachine,
    "Wheelchair Accessible": Accessibility,
    // "Pet Friendly": PawPrint, // pet-friendly hidden for now

    "Tea Maker / Kettle": Coffee,
    "Iron Board": Shirt,
    "Wake Up Call": AlarmClock,
    "Comfortable Bedding": BedDouble,
    "Neat Interiors": Sparkles,
    "Spacious Interiors": Expand,
    "Large Windows with Natural Light": Sun,
    "Well-Appointed Bedding": Star,
    "Restful Bedding Arrangement": Moon,
    "Private Lounge Access": Armchair,
    "Rooftop Access": Building2,
    "Suitable for Short Stays": Clock,
    "Suitable for Couples and Small Families": Heart,
  };
  const amenities = (room.additional_keys ?? [])
    // Pet-friendly hidden for now; remove this filter to show it again.
    .filter((key) => key !== "Pet Friendly")
    .map((key) => ({
    icon: AMENITY_MAP[key] ?? Sparkles,
    label: key,
  }));

  // Kept in sync with VIEW_OPTIONS in the same CMS file.
  const VIEW_MAP: Record<string, React.ElementType> = {
    "Sea View": Waves,
    "Fountain View": Droplets,
    "Rooftop View": Building2,
    "360 Degree Sea View": Compass,
    "Sunrise View": Sunrise,
    "Sunset View": Sunset,
  };
  const viewJoiner = room.view_display_type === "OR" ? "Or" : "And";
  const views = (room.view ?? []).filter((v) => v?.trim()).map((label) => ({
    icon: VIEW_MAP[label] ?? Eye,
    label,
  }));
  // The AND / OR choice only applies between Sunrise and Sunset views;
  // every other view is listed on its own.
  const SUN_VIEWS = ["Sunrise View", "Sunset View"];
  const sunViews = views.filter((v) => SUN_VIEWS.includes(v.label));
  const otherViews = views.filter((v) => !SUN_VIEWS.includes(v.label));

  // price_per_night comes from the API as a DECIMAL string (e.g. "6500.00")
  // and is entered in the CMS as the tax-inclusive price.
  const price = room.price_per_night ? Number(room.price_per_night) : null;
  const hasPrice = price != null && !Number.isNaN(price) && price > 0;
  const occupancy = getOccupancyLabel(room);

  return (
    <Section
      data-room-id={room.id}
      ref={sectionRef}
      className={`py-16 md:py-20 ${shouldHaveIvory ? "bg-ivory" : ""}`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
        <div
          ref={(el) => {
            cardsRef.current[0] = el;
          }}
          className={`${isEven ? "lg:order-1" : "lg:order-2"}`}
        >
          <LazySection
            className="aspect-4/3 w-full"
            placeholder={<div className="aspect-4/3 w-full bg-silver/20" />}
          >
            <DynamicRoomSlider images={room.image_url ?? []} name={room.name} />
          </LazySection>

          <div className="flex flex-col gap-4 pt-5 xl:pt-8">
            <div className="flex flex-wrap type-label gap-x-6 gap-y-3">
              {hasPrice && price != null && (
                <div className="flex items-center gap-1.5 text-gray">
                  {/* Amount highlighted; the "/ night" note keeps the muted style. */}
                  <IndianRupee
                    size={17}
                    strokeWidth={2}
                    className="text-primary-dark"
                  />
                  <span className="tracking-widest uppercase">
                    <span className="text-lg sm:text-xl font-arizona-sans-bold font-bold text-primary-dark tracking-wide">
                      {price.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}
                    </span>{" "}
                    / night (incl. taxes)
                  </span>
                </div>
              )}
              {room.size && (
                <div className="flex items-center gap-2 text-gray">
                  <Ruler size={13} strokeWidth={1.5} />
                  <span className=" tracking-widest uppercase">
                    {room.size} sq. ft.
                  </span>
                </div>
              )}
              {room.max_guests != null && (
                <div className="flex items-center gap-2 text-gray">
                  <Users size={13} strokeWidth={1.5} />
                  <span className=" tracking-widest uppercase">
                    Max. {room.max_guests} {room.max_guests === 1 ? "Guest" : "Guests"}
                  </span>
                </div>
              )}
              {occupancy && (
                <div className="flex items-center gap-2 text-gray">
                  <UserRound size={13} strokeWidth={1.5} />
                  <span className=" tracking-widest uppercase">
                    {occupancy}
                  </span>
                </div>
              )}
              {room.bed_type && (
                <div className="flex items-center gap-2 text-gray">
                  <BedDouble size={13} strokeWidth={1.5} />
                  <span className=" tracking-widest uppercase">
                    {room.bed_type}
                  </span>
                </div>
              )}
              {room.room_quantity != null && room.room_quantity > 0 && (
                <div className="flex items-center gap-2 text-gray">
                  <Hotel size={13} strokeWidth={1.5} />
                  <span className=" tracking-widest uppercase">
                    {room.room_quantity}{" "}
                    {room.room_quantity === 1 ? "room" : "rooms"}
                  </span>
                </div>
              )}
              {room.floor?.trim() && (
                <div className="flex items-center gap-2 text-gray">
                  <Layers size={13} strokeWidth={1.5} />
                  <span className=" tracking-widest uppercase">
                    {room.floor.trim()}
                  </span>
                </div>
              )}
              {otherViews.map((v) => (
                <div
                  key={v.label}
                  className="flex items-center gap-2 text-gray"
                >
                  <v.icon size={13} strokeWidth={1.5} />
                  <span className=" tracking-widest uppercase">{v.label}</span>
                </div>
              ))}
              {sunViews.length > 0 && (
                // Sunrise / Sunset stay together, joined by the CMS's AND / OR
                // choice, e.g. "Sunrise View (OR) Sunset View", under a
                // single icon.
                <div className="flex items-center gap-2 text-gray">
                  {React.createElement(sunViews[0].icon, {
                    size: 13,
                    strokeWidth: 1.5,
                  })}
                  <span className="tracking-widest uppercase">
                    {sunViews.map((v, i) => (
                      <React.Fragment key={v.label}>
                        {i > 0 && (
                          <span className="text-primary-dark">
                            {" "}({viewJoiner}){" "}
                          </span>
                        )}
                        {v.label}
                      </React.Fragment>
                    ))}
                  </span>
                </div>
              )}
            </div>

            {(amenities.length > 0 ||
              room.breakfast_included ||
              room.food_beverage_offer) && (
              <div className="flex flex-wrap gap-x-2 gap-y-3">
                {room.food_beverage_offer && (
                  <Pill
                    icon={Tag}
                    label={`F&B Offer: ${room.food_beverage_offer}`}
                  />
                )}
                {room.breakfast_included && (
                  <Pill icon={Coffee} label="Breakfast Included" />
                )}
                {amenities.map((a) => (
                  <Pill key={a.label} icon={a.icon} label={a.label} />
                ))}
              </div>
            )}

            {/* <div className="flex items-center justify-between flex-wrap gap-4 border-t border-silver pt-5">
          <div>
            <p className="text-xs text-gray font-arizona-sans-regular tracking-widest uppercase mb-0.5">
              From
            </p>
            <p className="font-arizona-flare-regular text-primary-dark text-xl">
              ₹{room.price_per_night.toLocaleString("en-IN")}
              <span className="text-gray text-xs font-arizona-sans-regular tracking-widest ml-1">
                / night
              </span>
            </p>
          </div>
          <a
            href="#"
            className="inline-flex items-center px-7 h-10 bg-primary text-white text-xs font-arizona-sans-regular tracking-[0.2em] uppercase hover:bg-primary/90 transition-colors"
          >
            Book Now
          </a>
        </div> */}
          </div>
        </div>

        <div
          ref={(el) => {
            cardsRef.current[1] = el;
          }}
          className={`
          flex flex-col justify-center gap-4 pt-6 pb-2 sm:p-12 xl:p-16
          ${isEven ? "lg:order-2" : "lg:order-1"}
        `}
        >
          <p className="uppercase text-gray tracking-widest text-[11px]">
            {room.type}
          </p>

          <SubHeading as="h3" className="text-primary-dark">
            {room.name}
          </SubHeading>

          {/* <div className="w-2px 300" /> */}

          {room.description && (
            <div
              suppressHydrationWarning
              className="blog-content text-charcoal max-w-lg"
              dangerouslySetInnerHTML={{ __html: room.description }}
            />
          )}
        </div>
      </div>
    </Section>
  );
}

/* main */
export default function RoomsList({ rooms }: { rooms: Room[] }) {
  return (
    <>
      <Section>
        <div className="grid sm:grid-cols-2 xl:grid-cols-[1fr_1.5fr] border-b border-silver sm:border-b-0 pb-16 pt-16 lg:py-20 type-body">
          {/* <Sparkle size={10} fill="#012644" className="" />{" "} */}
          {/* h2 — the per-room titles below are h3, so this needs to be a
            real heading or the outline jumps straight from h1 to h3
            ("H2: Missing"). */}
          <Eyebrow as="h2" align="responsive">
            Rooms & Suites
          </Eyebrow>

          <div>
            {/* Desktop — uppercase, wide-tracking heading style */}
            <div className="hidden sm:block uppercase type-h6 text-primary-dark lg:max-w-lg xl:max-w-xl mt-10 mb-4 sm:mt-0 tracking-[0.2rem] leading-8">
              At The Beach Bay, every stay is an invitation to refined
              indulgence. Our accommodations are appointed with custom
              furnishings, the finest linens and thoughtful touches at every
              turn — from serene inland retreats to coveted sea-view rooms,
              where floor-to-ceiling glass dissolves the line between suite and
              ocean and the rhythm of the waves becomes your constant companion.
              Whichever you choose, you are wrapped in quiet grandeur and
              impeccable comfort — and wake to the most extraordinary edge of
              India.
            </div>

            {/* Mobile/tablet — plain body-text style, easier to read at small sizes */}
            <p className="lg:hidden mb-4 text-xl text-charcoal type-body-xl mt-10 sm:mt-0 leading-relaxed">
              At The Beach Bay, every stay is an invitation to refined
              indulgence. Our accommodations are appointed with custom
              furnishings, the finest linens and thoughtful touches at every
              turn — from serene inland retreats to coveted sea-view rooms,
              where floor-to-ceiling glass dissolves the line between suite and
              ocean and the rhythm of the waves becomes your constant companion.
              Whichever you choose, you are wrapped in quiet grandeur and
              impeccable comfort — and wake to the most extraordinary edge of
              India.
            </p>

            <PillLinkButton
              href="/gallery"
              className="pointer-events-auto w-fit"
            >
              View Gallery
            </PillLinkButton>
          </div>
        </div>
      </Section>

      <div>
        {rooms.map((room, index) => (
          <RoomRow
            key={room.id}
            room={room}
            index={index}
            totalRooms={rooms.length}
          />
        ))}
      </div>
    </>
  );
}
