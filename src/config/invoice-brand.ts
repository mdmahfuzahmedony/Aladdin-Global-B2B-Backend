/**
 * ─────────────────────────────────────────────────────────────
 *  INVOICE BRAND SETTINGS  —  change everything about the
 *  invoice's look & contact info HERE. No other file needs
 *  to be touched.
 * ─────────────────────────────────────────────────────────────
 */
export const INVOICE_BRAND = {
  // Logo image: put your file at  backend/assets/logo.png
  // (PNG or JPG, square or wide, ideally 300px or bigger).
  // If the file is missing, a simple diamond mark is drawn instead.
  logoFile: "logo.png",

  // Shown big, next to the logo (top-left of the invoice)
  brandName: "Aladdin Global B2B",

  // Small grey line under the brand name
  tagline: "One Platform, Every Solution",

  // ── Footer contact line (bottom of every page) ──────────────
  // Leave a value as "" to use the vendor's own phone / address
  // from their store settings instead.
  phone: "", //          e.g. "01XXX-XXXXXX"
  address: "", //        e.g. "House 12, Road 5, Jashore Sadar, Jashore"
  website: "aladdinglobalb2b.com",
  email: "", //          e.g. "support@aladdinglobalb2b.com"

  // ── Texts ──────────────────────────────────────────────────
  thankYouText: "Thank you for your business",
  termsText:
    "Please check your products when you receive them. If there is any problem, contact the seller using the details below.",
  soldByLabel: "Sold by",
} as const;