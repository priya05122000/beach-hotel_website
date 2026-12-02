import { CACHE_TAGS } from "@/src/lib/cache-tags";
import type { ApiListResponse, Offer } from "@/src/types";

// Exclusive Offers come from the Loyalty APIs (managed in the CMS under
// Loyalty → Offers and Loyalty → Promo Codes). Each is a single POST endpoint
// where `mode: "view"` lists the hotel's records.
const LOYALTY_OFFERS_URL = "https://bookings.skyrooms.in/loyalty_offers";
const LOYALTY_PROMO_CODES_URL = "https://bookings.skyrooms.in/loyalty_promo_codes";
const LOYALTY_REFERRAL_SETTINGS_URL =
  "https://bookings.skyrooms.in/loyalty_referral_settings";

interface LoyaltyReferralSetting {
  id: string | number;
  code_prefix?: string;
  // 1 = fixed amount, 2 = percentage
  discount_type?: string | number;
  discount_value?: string | number;
  start_date?: string;
  expiry_date?: string;
  is_enabled?: string | number;
}

// Referral settings have no offer link, so the referral code is shown on the
// offer whose title mentions "refer" (e.g. "Refer & Earn", "Referral Offer").
const isReferralOffer = (title?: string) => /\brefer/i.test(title ?? "");

interface LoyaltyOffer {
  id: string | number;
  title?: string;
  short_description?: string;
  description?: string;
  image_url?: string | null;
  start_date?: string;
  end_date?: string;
  is_featured?: string | number;
  is_active?: string | number;
  display_order?: string | number;
  created_at?: string;
  deleted_at?: string | null;
}

interface LoyaltyPromoCode {
  offer_id?: string | number | null;
  promo_code?: string;
  // 1 = fixed amount, 2 = percentage
  discount_type?: string | number;
  discount_value?: string | number;
  start_date?: string;
  expiry_date?: string;
  is_active?: string | number;
  deleted_at?: string | null;
}

// The API stores unset dates as "0000-00-00 00:00:00".
const toDate = (value?: string) =>
  value && !value.startsWith("0000") ? value : undefined;

const toTime = (value?: string) => {
  const date = toDate(value);
  return date ? new Date(date.replace(" ", "T")).getTime() : undefined;
};

async function loyaltyView<T>(url: string): Promise<T[]> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "view",
      HotelIdloyalty: process.env.LOYALTY_HOTEL_ID,
    }),
    cache: "force-cache",
    next: { revalidate: 180, tags: [CACHE_TAGS.offers] },
  });
  if (!res.ok) throw new Error(`Loyalty API error ${res.status}: ${url}`);
  const json = (await res.json()) as { status?: boolean; details?: T[] };
  return json.status ? json.details ?? [] : [];
}

const discountLabel = (code: {
  discount_type?: string | number;
  discount_value?: string | number;
}) => {
  const value = Number(code.discount_value ?? 0);
  if (!value) return undefined;
  const amount = Number.isInteger(value) ? String(value) : value.toFixed(2);
  if (Number(code.discount_type) === 2) return `${amount}% OFF`;
  if (Number(code.discount_type) === 1) return `₹${amount} OFF`;
  return undefined;
};

export async function getOfferData(): Promise<ApiListResponse<Offer>> {
  try {
    const now = Date.now();
    // Promo codes and referral settings are optional extras — an outage
    // there shouldn't hide the offers themselves.
    const optional = <T,>(url: string) =>
      loyaltyView<T>(url).catch((error) => {
        console.error(`[offers] Failed to load ${url}:`, error);
        return [] as T[];
      });

    const [offers, promoCodes, referralSettings] = await Promise.all([
      loyaltyView<LoyaltyOffer>(LOYALTY_OFFERS_URL),
      optional<LoyaltyPromoCode>(LOYALTY_PROMO_CODES_URL),
      optional<LoyaltyReferralSetting>(LOYALTY_REFERRAL_SETTINGS_URL),
    ]);

    const isLive = (start?: string, end?: string) => {
      const s = toTime(start);
      const e = toTime(end);
      return (!s || s <= now) && (!e || e >= now);
    };

    const codeFor = (offerId: string) =>
      promoCodes.find(
        (c) =>
          String(c.offer_id ?? "") === offerId &&
          !!c.promo_code &&
          Number(c.is_active) === 1 &&
          !c.deleted_at &&
          isLive(c.start_date, c.expiry_date),
      );

    // The earliest-created enabled, in-date referral setting.
    const referral = referralSettings
      .filter(
        (r) =>
          !!r.code_prefix &&
          Number(r.is_enabled) === 1 &&
          isLive(r.start_date, r.expiry_date),
      )
      .sort((a, b) => Number(a.id) - Number(b.id))[0];

    const data: Offer[] = offers
      .filter((o) => Number(o.is_active) === 1 && !o.deleted_at)
      .filter((o) => {
        const end = toTime(o.end_date);
        return !end || end >= now;
      })
      .sort((a, b) => Number(a.display_order ?? 0) - Number(b.display_order ?? 0))
      .map((o) => {
        const id = String(o.id);
        const promo = codeFor(id);
        const ref =
          !promo && referral && isReferralOffer(o.title) ? referral : undefined;
        const discountSource = promo ?? ref;
        return {
          id,
          title: o.title ?? "",
          short_description: o.short_description,
          description: o.description,
          image_url: o.image_url ?? undefined,
          start_date: toDate(o.start_date),
          end_date: toDate(o.end_date),
          is_featured: Number(o.is_featured) === 1,
          is_active: true,
          display_order: Number(o.display_order ?? 0),
          promo_code: promo?.promo_code ?? ref?.code_prefix,
          discount_label: discountSource ? discountLabel(discountSource) : undefined,
          created_at: o.created_at,
        };
      });

    return { success: true, total: data.length, data };
  } catch (error) {
    console.error("[offers] Failed to load loyalty offers:", error);
    return { success: false, total: 0, data: [] };
  }
}
