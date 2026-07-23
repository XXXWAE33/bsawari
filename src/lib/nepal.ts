/**
 * Nepal administrative divisions — 7 provinces and their districts.
 * Used to drive the Province → District dropdowns on address forms.
 */

export const NEPAL_PROVINCES = [
  "Koshi",
  "Madhesh",
  "Bagmati",
  "Gandaki",
  "Lumbini",
  "Karnali",
  "Sudurpashchim",
] as const;

export type Province = (typeof NEPAL_PROVINCES)[number];

export const NEPAL_DISTRICTS: Record<Province, string[]> = {
  Koshi: [
    "Bhojpur", "Dhankuta", "Ilam", "Jhapa", "Khotang", "Morang",
    "Okhaldhunga", "Panchthar", "Sankhuwasabha", "Solukhumbu", "Sunsari",
    "Taplejung", "Terhathum", "Udayapur",
  ],
  Madhesh: [
    "Bara", "Dhanusha", "Mahottari", "Parsa", "Rautahat", "Saptari",
    "Sarlahi", "Siraha",
  ],
  Bagmati: [
    "Bhaktapur", "Chitwan", "Dhading", "Dolakha", "Kathmandu", "Kavrepalanchok",
    "Lalitpur", "Makwanpur", "Nuwakot", "Ramechhap", "Rasuwa", "Sindhuli",
    "Sindhupalchok",
  ],
  Gandaki: [
    "Baglung", "Gorkha", "Kaski", "Lamjung", "Manang", "Mustang", "Myagdi",
    "Nawalpur", "Parbat", "Syangja", "Tanahun",
  ],
  Lumbini: [
    "Arghakhanchi", "Banke", "Bardiya", "Dang", "Gulmi", "Kapilvastu",
    "Parasi", "Palpa", "Pyuthan", "Rolpa", "Rukum East", "Rupandehi",
  ],
  Karnali: [
    "Dailekh", "Dolpa", "Humla", "Jajarkot", "Jumla", "Kalikot", "Mugu",
    "Rukum West", "Salyan", "Surkhet",
  ],
  Sudurpashchim: [
    "Achham", "Baitadi", "Bajhang", "Bajura", "Dadeldhura", "Darchula",
    "Doti", "Kailali", "Kanchanpur",
  ],
};

/** Default map center: Kathmandu. */
export const KATHMANDU = { lat: 27.7172, lng: 85.324 } as const;

/** "9812345678" or "+977 9812345678" → valid Nepali mobile. */
export const NEPAL_MOBILE_REGEX = /^(\+977[-\s]?)?9[678]\d{8}$/;

/** Formats a full Nepali address chain for display. */
export function formatAddress(parts: {
  tole?: string | null;
  wardNo?: number | null;
  municipality?: string | null;
  district?: string | null;
  province?: string | null;
}): string {
  return [
    parts.tole,
    parts.wardNo != null ? `Ward ${parts.wardNo}` : null,
    parts.municipality,
    parts.district,
    parts.province,
  ]
    .filter(Boolean)
    .join(", ");
}
