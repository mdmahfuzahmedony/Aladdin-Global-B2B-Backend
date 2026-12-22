/**
 * ─────────────────────────────────────────────────────────────
 *  INVOICE BRAND SETTINGS  —  change the invoice's look and
 *  contact info HERE. No other file needs to be touched.
 * ─────────────────────────────────────────────────────────────
 */
export const INVOICE_BRAND = {
  // Logo image: put your file at  backend/assets/logo.png
  // (PNG or JPG, ideally 400px or bigger). SVG is NOT supported.
  // If the file is missing, a simple diamond mark is drawn instead.
  logoFile: "logo.png",

  // Optional: the brand NAME as an image (your site's logoName.png).
  // Put it at  backend/assets/logo-name.png . If present it is drawn
  // instead of the plain brandName text. Missing file = text is used.
  logoNameFile: "logo-name.png",

  // Shown big, next to the logo (top-left of the invoice)
  brandName: "Aladdin Global B2B",

  // Small grey line under the brand name
  tagline: "One Platform, Every Solution",

  // ── QR code (top-right). It opens this address when scanned ──
  qrUrl: "https://aladdinglobalb2b.com",
  qrCaption: "Scan to visit our site",

  // ── Footer ──────────────────────────────────────────────────
  phoneLabel: "Customer Care",
  phone: "01347229000", //    highlighted in the footer
  address: "Gohata Road, Jessore 7400, Bangladesh",
  website: "aladdinglobalb2b.com",
  email: "", //                e.g. "support@aladdinglobalb2b.com"

  // ── Texts ──────────────────────────────────────────────────
  thankYouText: "Thank you for your business",
  termsText:
    "Please check your products when you receive them. If there is any problem, contact the seller using the details below.",
  // Shown highlighted (yellow box) under the terms. "" = hide it.
  returnPolicyText:
    "Only grocery items can be returned, within 12 hours of delivery.",
  soldByLabel: "Sold by",

  // ── Two copies in one PDF (A4 each) ─────────────────────────
  customerCopyLabel: "CUSTOMER COPY",
  sellerCopyLabel: "SELLER COPY",
} as const;