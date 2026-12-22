import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
import { INVOICE_BRAND } from "../config/invoice-brand";

/* ───────────────────────── Types ───────────────────────── */

export interface InvoiceItem {
  name: string;
  sku?: string | null;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  issueDate: Date;
  orderNumber: string;
  paymentStatus: string;
  seller: {
    storeName: string;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
  };
  customer: {
    name: string;
    phone?: string | null;
    addressLines: string[];
  };
  items: InvoiceItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
}

type CopyKind = "CUSTOMER" | " ";

/* রিটার্ন পলিসি */
const RETURN_POLICY_TEXT =
  "Return policy: Grocery items within 12 hours of delivery and Other products within 3 days of delivery.";

/* ───────────────────────── Fonts & logo ───────────────────────── */
/*
 * Hind Siliguri supports both Bengali and English letters.
 * The files live in  <backend>/assets/fonts/
 */

const FONT_FILES = {
  regular: "HindSiliguri-Regular.ttf",
  medium: "HindSiliguri-Medium.ttf",
  bold: "HindSiliguri-Bold.ttf",
} as const;

function assetDirs(): string[] {
  const dirs = [
    path.resolve(process.cwd(), "assets"),
    path.resolve(process.cwd(), "backend", "assets"),
  ];

  if (typeof __dirname !== "undefined") {
    dirs.push(
      path.resolve(__dirname, "..", "..", "assets"),
      path.resolve(__dirname, "..", "assets"),
    );
  }

  return dirs;
}

function findFontsDir(): string {
  for (const dir of assetDirs()) {
    const fonts = path.join(dir, "fonts");
    if (fs.existsSync(path.join(fonts, FONT_FILES.regular))) return fonts;
  }

  throw new Error(
    `Invoice fonts not found. Put ${Object.values(FONT_FILES).join(", ")} in backend/assets/fonts/`,
  );
}

function findAssetFile(fileName: string): string | null {
  // Prefer the exact path configured by the project, then try common logo locations.
  const candidates = [
    fileName,
    "logo.png",
    "invoice-logo.png",
    path.join("images", "logo.png"),
    path.join("logos", "logo.png"),
    path.join("public", "logo.png"),
    path.join("assets", "logo.png"),
  ].filter((value, index, all): value is string => Boolean(value) && all.indexOf(value) === index);

  for (const dir of assetDirs()) {
    for (const candidate of candidates) {
      const file = path.isAbsolute(candidate) ? candidate : path.join(dir, candidate);
      if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
    }
  }
  return null;
}

interface BrandAssets {
  logo: string | null; // icon (logo.png)
}

function loadBrandAssets(): BrandAssets {
  return {
    logo: findAssetFile(INVOICE_BRAND.logoFile),
  };
}

/* ───────────────────────── Design constants ───────────────────────── */

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M = 40; // page margin
const CONTENT_W = PAGE_W - M * 2;

const YELLOW = "#FFC400";
const YELLOW_SOFT = "#FFF3C4";
const DARK = "#2B303B";
const TEXT = "#1F2430";
const MUTED = "#6B7280";
const ROW_ALT = "#F1F2F4";

// Printed on both CUSTOMER and SELLER invoice copies.
const INVOICE_BRAND_NAME = "Aladdin Global B2B";

const FOOTER_TOP = PAGE_H - 76;
const QR_SIZE = 52;
const HALF_H = PAGE_H / 2;
const SHEET_INSET = 12; // printers cannot print on the very edge of the paper
const HALF_CONTENT_H = HALF_H - SHEET_INSET - 6;

/* Compact (half A4) layout */
const C = {
  tableTop: 132,
  headerH: 18,
  totalsH: 100,
  footerH: 38,
  cols: {
    sl: { x: M, w: 28 },
    item: { x: M + 28, w: 255 },
    price: { x: M + 283, w: 80 },
    qty: { x: M + 363, w: 45 },
    total: { x: M + 408, w: 107 },
  },
} as const;

/* ───────────────────────── Helpers ───────────────────────── */

const money = (value: number) =>
  `৳${(Number.isFinite(value) ? value : 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
    .format(date)
    .replace(/\//g, " / ");

const PAYMENT_LABEL: Record<string, string> = {
  PAID: "Paid",
  PENDING: "Pending",
  PARTIAL: "Partially paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};

const copyLabel = (kind: CopyKind) =>
  kind === "CUSTOMER"
    ? INVOICE_BRAND.customerCopyLabel
    : INVOICE_BRAND.sellerCopyLabel;

/* ───────────────────────── Generator ───────────────────────── */

/**
 * Builds ONE PDF that contains TWO copies of the invoice:
 *   CUSTOMER COPY: handed to the buyer
 *   SELLER COPY:   kept by the seller, has a "Customer Signature" line
 *
 * Normal orders: both copies sit on ONE A4 sheet (top half / bottom half).
 * Big orders that do not fit in half a page: each copy gets its own A4 page(s).
 */
export function buildInvoicePdf(data: InvoiceData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const fontsDir = findFontsDir();

      const doc = new PDFDocument({
        size: "A4",
        margin: 0, // we place everything manually
        bufferPages: true,
        info: {
          Title: `Invoice ${data.invoiceNumber}`,
          Author: data.seller.storeName,
          // Producer: "Aladdin Global B2B",
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc.registerFont("Regular", path.join(fontsDir, FONT_FILES.regular));
      doc.registerFont("Medium", path.join(fontsDir, FONT_FILES.medium));
      doc.registerFont("Bold", path.join(fontsDir, FONT_FILES.bold));

      const assets = loadBrandAssets();

      if (fitsOnHalfPage(doc, data)) {
        /* ───── ONE A4 sheet, two halves ───── */
        drawCompactCopy(doc, data, "CUSTOMER", SHEET_INSET, assets);
        drawCompactCopy(doc, data, " ", HALF_H + 6, assets);
        drawCutLine(doc);
      } else {
        /* ───── Big order: every copy on its own A4 page(s) ───── */
        const ranges: { start: number; end: number }[] = [];
        const kinds: CopyKind[] = ["CUSTOMER", " "];

        kinds.forEach((kind, index) => {
          if (index > 0) doc.addPage();

          const start = doc.bufferedPageRange().count - 1;
          renderCopy(doc, data, kind, assets);
          const end = doc.bufferedPageRange().count - 1;

          ranges.push({ start, end });
        });

        // Footer on every page (page numbers count inside each copy)
        for (const range of ranges) {
          const count = range.end - range.start + 1;

          for (let page = range.start; page <= range.end; page += 1) {
            doc.switchToPage(page);
            drawFooter(doc, data, page - range.start + 1, count);
          }
        }
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/* ───────────────────────── Shared helpers ───────────────────────── */

interface ImageSize {
  width: number;
  height: number;
}

/** Size an image would have when scaled to fit inside a box (keeps ratio). */
function scaledSize(
  doc: PDFKit.PDFDocument,
  file: string,
  box: [number, number],
): ImageSize {
  const opener = doc as unknown as {
    openImage: (src: string) => { width: number; height: number };
  };
  const image = opener.openImage(file);
  const scale = Math.min(box[0] / image.width, box[1] / image.height);

  return { width: image.width * scale, height: image.height * scale };
}

/** Cut text with "…" so it fits in one line of the given width. */
function fitText(doc: PDFKit.PDFDocument, text: string, width: number): string {
  if (doc.widthOfString(text) <= width) return text;

  let cut = text;
  while (cut.length > 1 && doc.widthOfString(`${cut}…`) > width) {
    cut = cut.slice(0, -1);
  }
  return `${cut}…`;
}

interface BrandBlockOptions {
  iconBox: [number, number];
  iconDiamond: number;
  nameSize: number;
  tagSize: number;
  nameY: number;
  tagY: number;
}

/** Logo icon + brand name (text) + tagline stretched to the name's width. */
function drawBrandBlock(
  doc: PDFKit.PDFDocument,
  assets: BrandAssets,
  x: number,
  y: number,
  o: BrandBlockOptions,
) {
  let textX = x;
  let iconDrawn = false;

  if (assets.logo) {
    try {
      const size = scaledSize(doc, assets.logo, o.iconBox);
      doc.image(assets.logo, x, y + (o.iconBox[1] - size.height) / 2, {
        width: size.width,
        height: size.height,
      });
      textX = x + size.width + 10;
      iconDrawn = true;
    } catch {
      iconDrawn = false; // unreadable image → diamond mark
    }
  }

  if (!iconDrawn) {
    // Do not replace the company's logo with a decorative diamond.
    // Keep the original text alignment when the logo asset is temporarily unavailable.
    textX = x + o.iconBox[0] + 10;
  }

  /* Brand name: keep the original logo/icon and highlight only B2B in yellow. */
  doc.font("Bold").fontSize(o.nameSize);
  const brandName: string = INVOICE_BRAND_NAME;
  const b2bIndex = brandName.toUpperCase().lastIndexOf("B2B");
  const nameW = doc.widthOfString(brandName);

  if (b2bIndex >= 0) {
    const beforeB2B = brandName.slice(0, b2bIndex);
    const b2bText = brandName.slice(b2bIndex, b2bIndex + 3);
    const afterB2B = brandName.slice(b2bIndex + 3);
    let brandX = textX;

    if (beforeB2B) {
      doc.fillColor(TEXT).text(beforeB2B, brandX, y + o.nameY, { lineBreak: false });
      brandX += doc.widthOfString(beforeB2B);
    }
    doc.fillColor(YELLOW).text(b2bText, brandX, y + o.nameY, { lineBreak: false });
    brandX += doc.widthOfString(b2bText);
    if (afterB2B) {
      doc.fillColor(TEXT).text(afterB2B, brandX, y + o.nameY, { lineBreak: false });
    }
  } else {
    doc.fillColor(TEXT).text(brandName, textX, y + o.nameY, { lineBreak: false });
  }

  /* Slogan */
  if (INVOICE_BRAND.tagline) {
    const tag: string = INVOICE_BRAND.tagline;
    doc.font("Regular").fontSize(o.tagSize).fillColor(MUTED);
    const gap = Math.max(
      0,
      (nameW - doc.widthOfString(tag)) / Math.max(1, tag.length - 1),
    );
    doc.text(tag, textX, y + o.tagY, { characterSpacing: gap, lineBreak: false });
  }
}

/* ───────────────────────── Compact: two copies on ONE A4 ───────────────────────── */

function compactRowHeight(doc: PDFKit.PDFDocument, item: InvoiceItem): number {
  doc.font("Medium").fontSize(8);
  return Math.max(
    16,
    doc.heightOfString(item.name, { width: C.cols.item.w - 10 }) + 3.6,
  );
}

function compactRowsAvailable(): number {
  return HALF_CONTENT_H - C.footerH - C.totalsH - 4 - (C.tableTop + C.headerH) - 8;
}

function fitsOnHalfPage(doc: PDFKit.PDFDocument, data: InvoiceData): boolean {
  const used = data.items.reduce(
    (sum, item) => sum + compactRowHeight(doc, item),
    0,
  );
  return used <= compactRowsAvailable();
}

function drawCutLine(doc: PDFKit.PDFDocument) {
  doc
    .save()
    .dash(3, { space: 3 })
    .lineWidth(0.6)
    .strokeColor("#9CA3AF")
    .moveTo(M - 18, HALF_H)
    .lineTo(PAGE_W - M + 18, HALF_H)
    .stroke()
    .undash()
    .restore();

  doc.font("Medium").fontSize(6);
  const label = "CUT HERE";
  const w = doc.widthOfString(label) + 10;
  const x = (PAGE_W - w) / 2;

  doc.rect(x, HALF_H - 4.5, w, 9).fill("#FFFFFF");
  doc.fillColor("#6B7280").text(label, x, HALF_H - 3, {
    width: w,
    align: "center",
    lineBreak: false,
  });
}

function drawCompactCopy(
  doc: PDFKit.PDFDocument,
  data: InvoiceData,
  kind: CopyKind,
  top: number,
  assets: BrandAssets,
) {
  const bottom = top + HALF_CONTENT_H;

  /* ── Header: brand (left), copy pill + QR (right) ── */
  drawBrandBlock(doc, assets, M, top + 2, {
    iconBox: [42, 34],
    iconDiamond: 30,
    nameSize: 15,
    tagSize: 6.5,
    nameY: 2,
    tagY: 24,
  });

  const qrSize = 38;
  const qrX = PAGE_W - M - qrSize;
  if (INVOICE_BRAND.qrUrl) drawQr(doc, INVOICE_BRAND.qrUrl, qrX, top, qrSize);

  const pillW = 92;
  const pillH = 15;
  const pillX = qrX - 12 - pillW;
  const pillY = top + 11;
  if (kind === " ") {
    doc.roundedRect(pillX, pillY, pillW, pillH, 7.5).fill(DARK);
    doc.fillColor("#FFFFFF");
  } else {
    doc.lineWidth(1).strokeColor(DARK).roundedRect(pillX, pillY, pillW, pillH, 7.5).stroke();
    doc.fillColor(DARK);
  }
  doc.font("Bold").fontSize(7);
  doc.text(copyLabel(kind), pillX, pillY + 4.5, {
    width: pillW,
    align: "center",
    lineBreak: false,
  });

  /* ── Yellow bar + INVOICE ── */
  const barY = top + 46;
  const barH = 12;
  doc.rect(0, barY, 330, barH).fill(YELLOW);
  doc.font("Bold").fontSize(18).fillColor(DARK);
  const titleW = doc.widthOfString("INVOICE");
  const titleX = 352;
  doc.text("INVOICE", titleX, barY + barH / 2 - 10.5, { lineBreak: false });
  const rightBarX = titleX + titleW + 10;
  if (rightBarX < PAGE_W) doc.rect(rightBarX, barY, PAGE_W - rightBarX, barH).fill(YELLOW);

  /* ── Bill-to (left) ── */
  const py = top + 66;
  doc.fillColor(TEXT).font("Bold").fontSize(9);
  doc.text("Invoice to:", M, py, { lineBreak: false });

  doc.font("Bold").fontSize(9.5).fillColor(TEXT);
  doc.text(fitText(doc, data.customer.name || "Customer", 270), M, py + 12, {
    width: 270,
    lineBreak: false,
  });

  const phoneLine = data.customer.phone ? `Phone: ${data.customer.phone}` : "";
  const addressLines = data.customer.addressLines
    .filter(Boolean)
    .slice(0, phoneLine ? 2 : 3);

  doc.font("Regular").fontSize(7.5).fillColor("#374151");
  addressLines.forEach((line, index) => {
    doc.text(fitText(doc, line, 270), M, py + 25 + index * 10, {
      width: 270,
      lineBreak: false,
    });
  });

  /* Highlighted phone number */
  if (phoneLine) {
    const y = py + 26 + addressLines.length * 10;
    doc.font("Bold").fontSize(8.5);
    doc.roundedRect(M, y, doc.widthOfString(phoneLine) + 12, 13, 3).fill(YELLOW_SOFT);
    doc.fillColor(DARK).text(phoneLine, M + 6, y, { lineBreak: false });
  }

  /* ── Meta (right) ── */
  const labelX = 372;
  const valueW = PAGE_W - M - labelX - 46;
  const meta: [string, string][] = [
    ["Invoice No", data.invoiceNumber],
    ["Date", formatDate(data.issueDate)],
    ["Order ID", data.orderNumber.slice(-10).toUpperCase()],
    ["Payment", PAYMENT_LABEL[data.paymentStatus] ?? data.paymentStatus],
    [INVOICE_BRAND.soldByLabel, data.seller.storeName],
  ];

  let my = py + 1;
  for (const [label, value] of meta) {
    doc.font("Bold").fontSize(7.5).fillColor(TEXT);
    doc.text(label, labelX, my, { width: 46, lineBreak: false });
    doc.font("Medium").fontSize(7.5).fillColor("#374151");
    doc.text(fitText(doc, value, valueW), labelX + 46, my, {
      width: valueW,
      align: "right",
      lineBreak: false,
    });
    my += 10.5;
  }

  /* ── Items table ── */
  const tableTop = top + C.tableTop;
  const totalsTop = bottom - C.footerH - C.totalsH - 4;
  const tableBottom = totalsTop - 6;

  doc.rect(M, tableTop, CONTENT_W, C.headerH).fill(DARK);
  doc.fillColor("#FFFFFF").font("Bold").fontSize(7.5);
  const hy = tableTop + 5.5;
  doc.text("SL.", C.cols.sl.x, hy, { width: C.cols.sl.w, align: "center", lineBreak: false });
  doc.text("Item Description", C.cols.item.x + 5, hy, { width: C.cols.item.w, lineBreak: false });
  doc.text("Price", C.cols.price.x, hy, { width: C.cols.price.w - 8, align: "right", lineBreak: false });
  doc.text("Qty.", C.cols.qty.x, hy, { width: C.cols.qty.w, align: "center", lineBreak: false });
  doc.text("Total", C.cols.total.x, hy, { width: C.cols.total.w - 8, align: "right", lineBreak: false });

  let rowY = tableTop + C.headerH;
  data.items.forEach((item, index) => {
    const rowH = compactRowHeight(doc, item);

    if (index % 2 === 1) {
      doc.rect(M + 0.4, rowY, CONTENT_W - 0.8, rowH).fill(ROW_ALT);
    }

    const ty = rowY + 1.9;
    doc.fillColor(TEXT).font("Regular").fontSize(7.5);
    doc.text(String(index + 1), C.cols.sl.x, ty, { width: C.cols.sl.w, align: "center", lineBreak: false });

    doc.font("Medium").fontSize(8).fillColor(TEXT);
    doc.text(item.name, C.cols.item.x + 5, ty, { width: C.cols.item.w - 10 });

    doc.font("Medium").fontSize(7.5);
    doc.text(money(item.unitPrice), C.cols.price.x, ty, { width: C.cols.price.w - 8, align: "right", lineBreak: false });
    doc.text(String(item.quantity), C.cols.qty.x, ty, { width: C.cols.qty.w, align: "center", lineBreak: false });
    doc.font("Bold");
    doc.text(money(item.totalPrice), C.cols.total.x, ty, { width: C.cols.total.w - 8, align: "right", lineBreak: false });

    rowY += rowH;
  });

  doc
    .lineWidth(0.8)
    .strokeColor(DARK)
    .rect(M, tableTop, CONTENT_W, tableBottom - tableTop)
    .stroke();

  /* ── Notes (left) ── */
  const leftW = 270;
  let ly = totalsTop;

  doc.font("Bold").fontSize(8.5).fillColor(TEXT);
  doc.text(INVOICE_BRAND.thankYouText, M, ly, { width: leftW, lineBreak: false });
  ly += 13;

  doc.font("Bold").fontSize(6.8).fillColor(TEXT);
  doc.text("Terms & Conditions", M, ly, { lineBreak: false });
  ly += 9;

  doc.font("Regular").fontSize(6.3).fillColor(MUTED);
  doc.text(INVOICE_BRAND.termsText, M, ly, { width: leftW });
  ly += doc.heightOfString(INVOICE_BRAND.termsText, { width: leftW }) + 4;

  // Return policy is shown only on the CUSTOMER copy, not on the SELLER copy.
  if (kind === "CUSTOMER") {
    doc.font("Bold").fontSize(7.2);
    const boxH = doc.heightOfString(RETURN_POLICY_TEXT, { width: leftW - 18 }) + 8;
    doc.rect(M, ly, leftW, boxH).fill(YELLOW_SOFT);
    doc.rect(M, ly, 3.5, boxH).fill(YELLOW);
    doc.fillColor(DARK).font("Bold").fontSize(7.2);
    doc.text(RETURN_POLICY_TEXT, M + 11, ly + 4, { width: leftW - 18 });
  }

  /* ── Totals (right) ── */
  const rx = 360;
  const rw = PAGE_W - M - rx;
  let ry = totalsTop;

  const line = (label: string, value: string) => {
    doc.font("Bold").fontSize(8).fillColor(TEXT);
    doc.text(label, rx + 8, ry, { width: 80, lineBreak: false });
    doc.font("Medium").fontSize(8).fillColor(TEXT);
    doc.text(value, rx + 80, ry, { width: rw - 88, align: "right", lineBreak: false });
    ry += 12;
  };

  line("Sub Total:", money(data.subtotal));
  line("Delivery Fee:", money(data.deliveryFee));
  if (data.discount > 0) line("Discount:", `-${money(data.discount)}`);

  ry += 3;
  doc.rect(rx, ry, rw, 19).fill(YELLOW);
  doc.font("Bold").fontSize(10).fillColor(DARK);
  doc.text("Total:", rx + 8, ry + 5, { width: 60, lineBreak: false });
  doc.text(money(data.total), rx + 66, ry + 5, { width: rw - 74, align: "right", lineBreak: false });

  /* ── Signatures ── */
  const signY = totalsTop + C.totalsH - 14;

  const authX = rx + 30;
  doc.lineWidth(0.7).strokeColor(DARK).moveTo(authX, signY).lineTo(PAGE_W - M, signY).stroke();
  doc.font("Medium").fontSize(7).fillColor(TEXT);
  doc.text("Customer Signature ", authX, signY + 3, {
    width: PAGE_W - M - authX,
    align: "center",
    lineBreak: false,
  });

  if (kind === " ") {
    const custEnd = M + 150;
    doc.lineWidth(0.7).strokeColor(DARK).moveTo(M, signY).lineTo(custEnd, signY).stroke();
    doc.font("Medium").fontSize(7).fillColor(TEXT);
    doc.text(" ", M, signY + 3, {
      width: custEnd - M,
      align: "center",
      lineBreak: false,
    });
  }

  /* ── Footer of this half ── */
  const fy = bottom - C.footerH;
  doc.lineWidth(1.6).strokeColor(YELLOW).moveTo(M, fy).lineTo(PAGE_W - M, fy).stroke();

  const phone = INVOICE_BRAND.phone || data.seller.phone || "";
  if (phone) {
    const phoneText = `${INVOICE_BRAND.phoneLabel}: ${phone}`;
    doc.font("Bold").fontSize(9);
    const w = doc.widthOfString(phoneText) + 28;
    const x = (PAGE_W - w) / 2;

    doc.roundedRect(x, fy + 5, w, 16, 8).fill(YELLOW);
    doc.fillColor(DARK).font("Bold").fontSize(9);
    doc.text(phoneText, x, fy + 9, { width: w, align: "center", lineBreak: false });
  }

  const parts: string[] = [INVOICE_BRAND_NAME];
  if (INVOICE_BRAND.email) parts.push(INVOICE_BRAND.email);
  const address = INVOICE_BRAND.address || data.seller.address;
  if (address) parts.push(address);
  if (INVOICE_BRAND.website) parts.push(INVOICE_BRAND.website);

  doc.font("Medium").fontSize(7).fillColor(TEXT);
  doc.text(fitText(doc, parts.join("   "), CONTENT_W), M, fy + 26, {
    width: CONTENT_W,
    align: "center",
    lineBreak: false,
  });
}

/* ───────────────────────── One full invoice copy ───────────────────────── */

function renderCopy(
  doc: PDFKit.PDFDocument,
  data: InvoiceData,
  kind: CopyKind,
  assets: BrandAssets,
) {
  drawHeader(doc, kind, assets);
  const partiesBottom = drawParties(doc, data);

  const cols = {
    sl: { x: M, w: 38 },
    item: { x: M + 38, w: 237 },
    price: { x: M + 275, w: 86 },
    qty: { x: M + 361, w: 52 },
    total: { x: M + 413, w: 102 },
  };

  const tableTop = partiesBottom + 18;
  const rowsBottomLimit = FOOTER_TOP - 20;
  const MIN_BODY_HEIGHT = 190;

  let tableBreaks = 0;
  let bodyTopOnPage = tableTop + 26;
  let rowY = bodyTopOnPage;

  drawTableHeader(doc, cols, tableTop);

  const closeBody = (bottom: number, minHeight: number) => {
    const headerTop = bodyTopOnPage - 26;
    const finalBottom = Math.max(bottom, bodyTopOnPage + minHeight);

    doc
      .lineWidth(0.8)
      .strokeColor(DARK)
      .rect(M, headerTop, CONTENT_W, finalBottom - headerTop)
      .stroke();

    return finalBottom;
  };

  data.items.forEach((item, index) => {
    doc.font("Medium").fontSize(9);
    const nameHeight = doc.heightOfString(item.name, { width: cols.item.w - 12 });
    const skuHeight = item.sku ? 11 : 0;
    const rowHeight = Math.max(28, nameHeight + skuHeight + 14);

    if (rowY + rowHeight > rowsBottomLimit) {
      closeBody(rowY, 0);
      doc.addPage();
      tableBreaks += 1;

      drawContinuationLabel(doc, data, kind);

      const newTop = 52;
      drawTableHeader(doc, cols, newTop);
      bodyTopOnPage = newTop + 26;
      rowY = bodyTopOnPage;
    }

    if (index % 2 === 1) {
      doc.rect(M + 0.4, rowY, CONTENT_W - 0.8, rowHeight).fill(ROW_ALT);
    }

    const textY = rowY + 7;

    doc.fillColor(TEXT).font("Regular").fontSize(8.5);
    doc.text(String(index + 1), cols.sl.x, textY, {
      width: cols.sl.w,
      align: "center",
    });

    doc.font("Medium").fontSize(9).fillColor(TEXT);
    doc.text(item.name, cols.item.x + 6, textY, { width: cols.item.w - 12 });

    if (item.sku) {
      doc.font("Regular").fontSize(7.5).fillColor(MUTED);
      doc.text(`SKU: ${item.sku}`, cols.item.x + 6, textY + nameHeight + 1, {
        width: cols.item.w - 12,
      });
    }

    doc.font("Medium").fontSize(8.5).fillColor(TEXT);
    doc.text(money(item.unitPrice), cols.price.x, textY, {
      width: cols.price.w - 8,
      align: "right",
    });
    doc.text(String(item.quantity), cols.qty.x, textY, {
      width: cols.qty.w,
      align: "center",
    });
    doc.font("Bold");
    doc.text(money(item.totalPrice), cols.total.x, textY, {
      width: cols.total.w - 10,
      align: "right",
    });

    rowY += rowHeight;
  });

  // Keep the table box tall on single-page invoices, like the design
  let afterTable = closeBody(rowY, tableBreaks === 0 ? MIN_BODY_HEIGHT : 0);

  /* ───── Totals, notes and signatures ───── */
  const TOTALS_BLOCK_HEIGHT = 235;

  if (afterTable + TOTALS_BLOCK_HEIGHT > FOOTER_TOP - 6) {
    doc.addPage();
    drawContinuationLabel(doc, data, kind);
    afterTable = 36;
  }

  drawTotalsAndNotes(doc, data, afterTable + 16, kind);
}

/* ───────────────────────── Drawing blocks ───────────────────────── */

function drawQr(
  doc: PDFKit.PDFDocument,
  text: string,
  x: number,
  y: number,
  size: number,
) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const count = qr.modules.size;
  const cell = size / count;

  doc.fillColor(DARK);

  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (qr.modules.get(row, col)) {
        // tiny overlap so no hairlines show between neighbouring squares
        doc.rect(x + col * cell, y + row * cell, cell + 0.25, cell + 0.25);
      }
    }
  }

  doc.fill();
}

function drawHeader(
  doc: PDFKit.PDFDocument,
  kind: CopyKind,
  assets: BrandAssets,
) {
  drawBrandBlock(doc, assets, M, 36, {
    iconBox: [58, 46],
    iconDiamond: 36,
    nameSize: 18,
    tagSize: 7.5,
    nameY: 4,
    tagY: 33,
  });

  /* QR code (top-right) */
  const qrX = PAGE_W - M - QR_SIZE;
  const qrY = 28;

  if (INVOICE_BRAND.qrUrl) {
    drawQr(doc, INVOICE_BRAND.qrUrl, qrX, qrY, QR_SIZE);

    if (INVOICE_BRAND.qrCaption) {
      doc.font("Regular").fontSize(6).fillColor(MUTED);
      doc.text(INVOICE_BRAND.qrCaption, qrX - 14, qrY + QR_SIZE + 3, {
        width: QR_SIZE + 28,
        align: "center",
        lineBreak: false,
      });
    }
  }

  /* Copy label pill (left of the QR) */
  const pillW = 106;
  const pillH = 18;
  const pillX = qrX - 16 - pillW;
  const pillY = 44;
  const label = copyLabel(kind);

  if (kind === " ") {
    doc.roundedRect(pillX, pillY, pillW, pillH, 9).fill(DARK);
    doc.fillColor("#FFFFFF");
  } else {
    doc.lineWidth(1).strokeColor(DARK).roundedRect(pillX, pillY, pillW, pillH, 9).stroke();
    doc.fillColor(DARK);
  }

  doc.font("Bold").fontSize(8);
  doc.text(label, pillX, pillY + 5.5, {
    width: pillW,
    align: "center",
    lineBreak: false,
  });

  /* Yellow bar + INVOICE title + small bar at the right edge */
  const barY = 104;
  const barH = 16;
  doc.rect(0, barY, 335, barH).fill(YELLOW);

  doc.font("Bold").fontSize(30).fillColor(DARK);
  const titleW = doc.widthOfString("INVOICE");
  const titleX = 352;
  doc.text("INVOICE", titleX, barY + barH / 2 - 17, { lineBreak: false });

  const rightBarX = titleX + titleW + 12;
  if (rightBarX < PAGE_W) {
    doc.rect(rightBarX, barY, PAGE_W - rightBarX, barH).fill(YELLOW);
  }
}

function drawContinuationLabel(
  doc: PDFKit.PDFDocument,
  data: InvoiceData,
  kind: CopyKind,
) {
  doc.font("Medium").fontSize(8).fillColor(MUTED);
  doc.text(
    `Invoice ${data.invoiceNumber}  ·  ${copyLabel(kind)}  ·  continued`,
    M,
    26,
    { width: CONTENT_W, lineBreak: false },
  );
}

function drawParties(doc: PDFKit.PDFDocument, data: InvoiceData): number {
  const top = 146;

  // Left: bill-to
  doc.fillColor(TEXT).font("Bold").fontSize(11);
  doc.text("Invoice to:", M, top);

  const customerName = data.customer.name || "Customer";

  doc.font("Bold").fontSize(10.5).fillColor(TEXT);
  doc.text(customerName, M, top + 17, { width: 270 });
  let leftY = top + 17 + doc.heightOfString(customerName, { width: 270 }) + 2;

  doc.font("Regular").fontSize(8.5).fillColor("#374151");
  for (const line of data.customer.addressLines.filter(Boolean)) {
    doc.text(line, M, leftY, { width: 270 });
    leftY += doc.heightOfString(line, { width: 270 }) + 1;
  }

  /* Highlighted phone number */
  if (data.customer.phone) {
    const text = `Phone: ${data.customer.phone}`;
    doc.font("Bold").fontSize(9.5);
    doc.roundedRect(M, leftY + 2, doc.widthOfString(text) + 12, 16, 3).fill(YELLOW_SOFT);
    doc.fillColor(DARK).text(text, M + 6, leftY + 2, { lineBreak: false });
    leftY += 20;
  }

  // Right: invoice meta
  const labelX = 372;
  const valueW = PAGE_W - M - labelX;
  const meta: [string, string][] = [
    ["Invoice#", data.invoiceNumber],
    ["Date", formatDate(data.issueDate)],
    ["Order#", data.orderNumber.slice(-10).toUpperCase()],
    ["Payment", PAYMENT_LABEL[data.paymentStatus] ?? data.paymentStatus],
  ];

  let metaY = top + 3;
  for (const [label, value] of meta) {
    doc.font("Bold").fontSize(8.5).fillColor(TEXT);
    doc.text(label, labelX, metaY, { width: 60, lineBreak: false });
    doc.font("Regular").fontSize(8.5).fillColor("#374151");
    doc.text(value, labelX + 54, metaY, {
      width: valueW - 54,
      align: "right",
      lineBreak: false,
    });
    metaY += 15;
  }

  // Sold by (the vendor's store)
  doc.font("Bold").fontSize(8.5).fillColor(TEXT);
  doc.text(INVOICE_BRAND.soldByLabel, labelX, metaY + 2, { width: 60, lineBreak: false });
  doc.font("Medium").fontSize(8.5).fillColor("#374151");
  const sellerWidth = valueW - 54;
  doc.text(data.seller.storeName, labelX + 54, metaY + 2, {
    width: sellerWidth,
    align: "right",
  });
  metaY +=
    4 + Math.min(doc.heightOfString(data.seller.storeName, { width: sellerWidth }), 26);

  return Math.max(leftY, metaY) + 4;
}

type Cols = Record<"sl" | "item" | "price" | "qty" | "total", { x: number; w: number }>;

function drawTableHeader(doc: PDFKit.PDFDocument, cols: Cols, y: number) {
  doc.rect(M, y, CONTENT_W, 26).fill(DARK);
  doc.fillColor("#FFFFFF").font("Bold").fontSize(8.5);
  const ty = y + 8;
  doc.text("SL.", cols.sl.x, ty, { width: cols.sl.w, align: "center", lineBreak: false });
  doc.text("Item Description", cols.item.x + 6, ty, { width: cols.item.w, lineBreak: false });
  doc.text("Price", cols.price.x, ty, { width: cols.price.w - 8, align: "right", lineBreak: false });
  doc.text("Qty.", cols.qty.x, ty, { width: cols.qty.w, align: "center", lineBreak: false });
  doc.text("Total", cols.total.x, ty, { width: cols.total.w - 10, align: "right", lineBreak: false });
}

function drawTotalsAndNotes(
  doc: PDFKit.PDFDocument,
  data: InvoiceData,
  top: number,
  kind: CopyKind,
) {
  /* Left column: thanks / terms / return rule / payment info */
  const leftW = 280;
  let ly = top;

  doc.font("Bold").fontSize(10).fillColor(TEXT);
  doc.text(INVOICE_BRAND.thankYouText, M, ly, { width: leftW });
  ly += 22;

  doc.font("Bold").fontSize(8.5).fillColor(TEXT);
  doc.text("Terms & Conditions", M, ly);
  ly += 12;

  doc.font("Regular").fontSize(7.5).fillColor(MUTED);
  doc.text(INVOICE_BRAND.termsText, M, ly, { width: leftW });
  ly += doc.heightOfString(INVOICE_BRAND.termsText, { width: leftW }) + 6;

  // Return policy is shown only on the CUSTOMER copy, not on the SELLER copy.
  if (kind === "CUSTOMER") {
    doc.font("Bold").fontSize(8.5);
    const boxH = doc.heightOfString(RETURN_POLICY_TEXT, { width: leftW - 22 }) + 12;
    doc.rect(M, ly, leftW, boxH).fill(YELLOW_SOFT);
    doc.rect(M, ly, 4, boxH).fill(YELLOW);
    doc.fillColor(DARK).font("Bold").fontSize(8.5);
    doc.text(RETURN_POLICY_TEXT, M + 14, ly + 6, { width: leftW - 22 });
    ly += boxH + 10;
  }

  doc.font("Bold").fontSize(8.5).fillColor(TEXT);
  doc.text("Payment Info:", M, ly);
  ly += 12;
  doc.font("Regular").fontSize(7.5).fillColor(MUTED);
  doc.text(`Status: ${PAYMENT_LABEL[data.paymentStatus] ?? data.paymentStatus}`, M, ly, {
    width: leftW,
  });
  ly += 10;
  doc.text(`Order: ${data.orderNumber.slice(-10).toUpperCase()}`, M, ly, { width: leftW });
  ly += 10;

  /* Right column: totals */
  const rx = 350;
  const rw = PAGE_W - M - rx;
  let ry = top;

  const line = (label: string, value: string) => {
    doc.font("Bold").fontSize(8.5).fillColor(TEXT);
    doc.text(label, rx + 8, ry, { width: 90, lineBreak: false });
    doc.font("Medium").fontSize(8.5).fillColor(TEXT);
    doc.text(value, rx + 80, ry, { width: rw - 88, align: "right", lineBreak: false });
    ry += 16;
  };

  line("Sub Total:", money(data.subtotal));
  line("Delivery Fee:", money(data.deliveryFee));
  if (data.discount > 0) line("Discount:", `-${money(data.discount)}`);

  ry += 4;
  doc.rect(rx, ry, rw, 26).fill(YELLOW);
  doc.font("Bold").fontSize(11).fillColor(DARK);
  doc.text("Total:", rx + 8, ry + 7, { width: 70, lineBreak: false });
  doc.text(money(data.total), rx + 70, ry + 7, {
    width: rw - 78,
    align: "right",
    lineBreak: false,
  });
  ry += 26;

  /* Signatures */
  const signY = Math.max(ry, ly) + 46;

  // Authorised sign (seller side), on both copies
  const authX = rx + 40;
  doc.lineWidth(0.8).strokeColor(DARK).moveTo(authX, signY).lineTo(PAGE_W - M, signY).stroke();
  doc.font("Medium").fontSize(8).fillColor(TEXT);
  doc.text("Sign", authX, signY + 4, {
    // width: PAGE_W - M - authX,
    align: "center",
    lineBreak: false,
  });

  // Customer signature: only on the SELLER copy (the copy the seller keeps)
  if (kind === " ") {
    const custEnd = M + 170;
    doc.lineWidth(0.8).strokeColor(DARK).moveTo(M, signY).lineTo(custEnd, signY).stroke();
    doc.font("Medium").fontSize(8).fillColor(TEXT);
    doc.text("Customer Signature", M, signY + 4, {
      width: custEnd - M,
      align: "center",
      lineBreak: false,
    });
  }
}

function drawFooter(
  doc: PDFKit.PDFDocument,
  data: InvoiceData,
  pageNumber: number,
  pageCount: number,
) {
  doc
    .lineWidth(2.2)
    .strokeColor(YELLOW)
    .moveTo(M, FOOTER_TOP)
    .lineTo(PAGE_W - M, FOOTER_TOP)
    .stroke();

  /* Highlighted customer-care number */
  const phone = INVOICE_BRAND.phone || data.seller.phone || "";

  if (phone) {
    const phoneText = `${INVOICE_BRAND.phoneLabel}: ${phone}`;
    doc.font("Bold").fontSize(11);
    const pillW = doc.widthOfString(phoneText) + 34;
    const pillX = (PAGE_W - pillW) / 2;
    const pillY = FOOTER_TOP + 9;

    doc.roundedRect(pillX, pillY, pillW, 21, 10.5).fill(YELLOW);
    doc.fillColor(DARK).font("Bold").fontSize(11);
    doc.text(phoneText, pillX, pillY + 5, {
      width: pillW,
      align: "center",
      lineBreak: false,
    });
  }

  /* Site name · email · address · website */
  const parts: string[] = [INVOICE_BRAND_NAME];
  if (INVOICE_BRAND.email) parts.push(INVOICE_BRAND.email);

  const address = INVOICE_BRAND.address || data.seller.address;
  if (address) parts.push(address);
  if (INVOICE_BRAND.website) parts.push(INVOICE_BRAND.website);

  doc.font("Medium").fontSize(7.5).fillColor(TEXT);
  doc.text(parts.join("   "), M, FOOTER_TOP + 38, {
    width: CONTENT_W,
    align: "center",
    height: 20,
    ellipsis: true,
  });

  if (pageCount > 1) {
    doc.font("Regular").fontSize(7.5).fillColor(MUTED);
    doc.text(`Page ${pageNumber} of ${pageCount}`, M, PAGE_H - 18, {
      width: CONTENT_W,
      align: "center",
      lineBreak: false,
    });
  }
}