import React from "react";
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
import Pill from "./Pill";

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

// Kept in sync with VIEW_OPTIONS in the same CMS file.
const VIEW_MAP: Record<string, React.ElementType> = {
  "Sea View": Waves,
  "Fountain View": Droplets,
  "Rooftop View": Building2,
  "360 Degree Sea View": Compass,
  "Sunrise View": Sunrise,
  "Sunset View": Sunset,
};

// The AND / OR choice only applies between Sunrise and Sunset views;
// every other view is listed on its own.
const SUN_VIEWS = ["Sunrise View", "Sunset View"];

const pad2 = (n: number) => String(n).padStart(2, "0");

// Occupancy as set in the CMS, e.g. "PAX (02+01)" or "SINGLE OCCUPANCY".
function getOccupancyLabel(room: Room): string | null {
  if (room.occupancy_type === "single") return "Single Occupancy";
  if (room.occupancy_type === "pax" && room.adults != null) {
    return `Pax (${pad2(room.adults)}+${pad2(room.children ?? 0)})`;
  }
  return room.pax_details?.trim() || null;
}

/**
 * Price, size, occupancy, views and amenity pills for a room. Shared by the
 * rooms page and the home page's Room Types cards so both always show the
 * same details.
 */
export default function RoomDetails({ room }: { room: Room }) {
  const amenities = (room.additional_keys ?? [])
    // Pet-friendly hidden for now; remove this filter to show it again.
    .filter((key) => key !== "Pet Friendly")
    .map((key) => ({
      icon: AMENITY_MAP[key] ?? Sparkles,
      label: key,
    }));

  const viewJoiner = room.view_display_type === "OR" ? "Or" : "And";
  const views = (room.view ?? [])
    .filter((v) => v?.trim())
    .map((label) => ({
      icon: VIEW_MAP[label] ?? Eye,
      label,
    }));
  const sunViews = views.filter((v) => SUN_VIEWS.includes(v.label));
  const otherViews = views.filter((v) => !SUN_VIEWS.includes(v.label));

  // price_per_night comes from the API as a DECIMAL string (e.g. "6500.00")
  // and is entered in the CMS as the tax-inclusive price.
  const price = room.price_per_night ? Number(room.price_per_night) : null;
  const hasPrice = price != null && !Number.isNaN(price) && price > 0;
  const occupancy = getOccupancyLabel(room);

  return (
    <>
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
            <span className="tracking-widest uppercase">
              {room.size} sq. ft.
            </span>
          </div>
        )}
        {room.max_guests != null && (
          <div className="flex items-center gap-2 text-gray">
            <Users size={13} strokeWidth={1.5} />
            <span className="tracking-widest uppercase">
              Max. {room.max_guests}{" "}
              {room.max_guests === 1 ? "Guest" : "Guests"}
            </span>
          </div>
        )}
        {occupancy && (
          <div className="flex items-center gap-2 text-gray">
            <UserRound size={13} strokeWidth={1.5} />
            <span className="tracking-widest uppercase">{occupancy}</span>
          </div>
        )}
        {room.bed_type && (
          <div className="flex items-center gap-2 text-gray">
            <BedDouble size={13} strokeWidth={1.5} />
            <span className="tracking-widest uppercase">{room.bed_type}</span>
          </div>
        )}
        {room.room_quantity != null && room.room_quantity > 0 && (
          <div className="flex items-center gap-2 text-gray">
            <Hotel size={13} strokeWidth={1.5} />
            <span className="tracking-widest uppercase">
              {room.room_quantity} {room.room_quantity === 1 ? "room" : "rooms"}
            </span>
          </div>
        )}
        {room.floor?.trim() && (
          <div className="flex items-center gap-2 text-gray">
            <Layers size={13} strokeWidth={1.5} />
            <span className="tracking-widest uppercase">
              {room.floor.trim()}
            </span>
          </div>
        )}
        {otherViews.map((v) => (
          <div key={v.label} className="flex items-center gap-2 text-gray">
            <v.icon size={13} strokeWidth={1.5} />
            <span className="tracking-widest uppercase">{v.label}</span>
          </div>
        ))}
        {sunViews.length > 0 && (
          // Sunrise / Sunset stay together, joined by the CMS's AND / OR
          // choice, e.g. "Sunrise View (OR) Sunset View", under a single icon.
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
            <Pill icon={Tag} label={`F&B Offer: ${room.food_beverage_offer}`} />
          )}
          {room.breakfast_included && (
            <Pill icon={Coffee} label="Breakfast Included" />
          )}
          {amenities.map((a) => (
            <Pill key={a.label} icon={a.icon} label={a.label} />
          ))}
        </div>
      )}
    </>
  );
}
