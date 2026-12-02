"use client";

import type { ComponentProps } from "react";

import PillLinkButton from "@/src/components/common/PillLinkButton";
import { useBookingUrl } from "@/src/hooks/useBookingUrl";

/**
 * Client wrappers so server components can render a "Book" CTA whose URL
 * carries today's default dates.
 */
export function BookingLink(props: Omit<ComponentProps<"a">, "href">) {
  const href = useBookingUrl();
  return <a target="_blank" rel="noopener noreferrer" {...props} href={href} />;
}

export function BookingPillButton(props: Omit<ComponentProps<typeof PillLinkButton>, "href">) {
  const href = useBookingUrl();
  return <PillLinkButton {...props} href={href} />;
}
