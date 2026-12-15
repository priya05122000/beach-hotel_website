"use client";

import { useSyncExternalStore } from "react";
import { addDays, format, parseISO } from "date-fns";

import { BOOKING_URL } from "@/src/lib/site-links";

const BOOKING_DATE_FORMAT = "dd-MM-yyyy";

interface BookingParams {
  checkIn?: Date;
  checkOut?: Date;
  adults?: number;
  children?: number;
  promoCode?: string;
}

/** Skyrooms booking URL with the stay pre-filled. */
export function buildBookingUrl({
  checkIn,
  checkOut,
  adults = 1,
  children = 0,
  promoCode,
}: BookingParams = {}) {
  const url = new URL(BOOKING_URL);
  if (checkIn) url.searchParams.set("bkgfrmdt", format(checkIn, BOOKING_DATE_FORMAT));
  if (checkOut) url.searchParams.set("bkgtodt", format(checkOut, BOOKING_DATE_FORMAT));
  url.searchParams.set("bkgadultc", String(adults));
  url.searchParams.set("bkgchildc", String(children));
  if (promoCode?.trim()) url.searchParams.set("promocode", promoCode.trim());
  return url.toString();
}

// Re-read the date when the visitor comes back to the tab, so a page left
// open overnight doesn't keep offering yesterday as check-in.
function subscribeToTabReturn(onChange: () => void) {
  window.addEventListener("focus", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

const getTodayKey = () => format(new Date(), "yyyy-MM-dd");
const getServerTodayKey = () => null;

/**
 * Today's date on the client, undefined during prerender. Pages are
 * prerendered, so a date taken on the server would be the build date and
 * would mismatch on hydrate.
 */
export function useToday() {
  const todayKey = useSyncExternalStore(subscribeToTabReturn, getTodayKey, getServerTodayKey);
  return todayKey ? parseISO(todayKey) : undefined;
}

/** Default check-in: tomorrow. Undefined during prerender (see useToday). */
export function useDefaultCheckIn() {
  const today = useToday();
  return today ? addDays(today, 1) : undefined;
}

/** Booking URL defaulting to a one-night stay from tomorrow, for plain "Book" CTAs. */
export function useBookingUrl() {
  const checkIn = useDefaultCheckIn();
  return checkIn
    ? buildBookingUrl({ checkIn, checkOut: addDays(checkIn, 1) })
    : BOOKING_URL;
}
