import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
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

/* ───────────────────────── Fonts ───────────────────────── */
/*
 * Hind Siliguri supports both Bengali and English letters.
 * The files live in  <backend>/assets/fonts/
 */

const FONT_FILES = {
  regular: "HindSiliguri-Regular.ttf",
  medium: "HindSiliguri-Medium.ttf",
  bold: "HindSiliguri-Bold.ttf",
} as const;

function findFontsDir(): string {
  const candidates = [
    path.resolve(process.cwd(), "assets", "fonts"),
    path.resolve(process.cwd(), "backend", "assets", "fonts"),
  ];

  if (typeof __dirname !== "undefined") {
    candidates.push(
      path.resolve(__dirname, "..", "..", "assets", "fonts"),
      path.resolve(__dirname, "..", "assets", "fonts"),
    );
  }

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, FONT_FILES.regular))) return dir;
  }

  throw new Error(
    `Invoice fonts not found. Put ${Object.values(FONT_FILES).join(", ")} in backend/assets/fonts/`,
  );
}

function findLogoPath(): string | null {
  const dirs = [
    path.resolve(process.cwd(), "assets"),
    path.resolve(process.cwd(), "backend", "assets"),
  ];
  if (typeof __dirname !== "undefined") {
    dirs.push(path.resolve(__dirname, "..", "..", "assets"));
  }
  for (const dir of dirs) {
    const file = path.join(dir, INVOICE_BRAND.logoFile);
    if (fs.existsSync(file)) return file;
  }
  return null;
}

/* ───────────────────────── Design constants ───────────────────────── */

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M = 40; // page margin
const CONTENT_W = PAGE_W - M * 2;

const YELLOW = "#FFC400";
const DARK = "#2B303B";
const TEXT = "#1F2430";
const MUTED = "#6B7280";
const ROW_ALT = "#F1F2F4";

const FOOTER_TOP = PAGE_H - 58;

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

/* ───────────────────────── Generator ───────────────────────── */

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
          Producer: "Aladdin Global B2B",
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      doc.registerFont("Regular", path.join(fontsDir, FONT_FILES.regular));
      doc.registerFont("Medium", path.join(fontsDir, FONT_FILES.medium));
      doc.registerFont("Bold", path.join(fontsDir, FONT_FILES.bold));

      /* ───── Page 1 header ───── */
      drawHeader(doc, data);
      let y = drawParties(doc, data);

      /* ───── Items table ───── */
      const cols = {
        sl: { x: M, w: 38 },
        item: { x: M + 38, w: 237 },
        price: { x: M + 275, w: 86 },
        qty: { x: M + 361, w: 52 },
        total: { x: M + 413, w: 102 },
      };

      const tableTop = y + 18;
      const rowsBottomLimit = FOOTER_TOP - 20;
      const MIN_BODY_HEIGHT = 235;

      let bodyStartY = tableTop + 26;
      drawTableHeader(doc, cols, tableTop);
      let rowY = bodyStartY;
      let bodyTopOnPage = bodyStartY;

      const closeBody = (bottom: number, minHeight: number) => {
        const finalBottom = Math.max(bottom, bodyTopOnPage + minHeight);
        doc
          .lineWidth(0.8)
          .strokeColor(DARK)
          .rect(M, bodyTopOnPage - 26, CONTENT_W, finalBottom - (bodyTopOnPage - 26))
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
          const newTop = M;
          drawTableHeader(doc, cols, newTop);
          rowY = newTop + 26;
          bodyTopOnPage = rowY;
          bodyStartY = rowY;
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

      let afterTable = closeBody(rowY, bodyTopOnPage === bodyStartY && doc.bufferedPageRange().count === 1 ? MIN_BODY_HEIGHT : 0);

      /* ───── Totals + notes ───── */
      const TOTALS_BLOCK_HEIGHT = 150;
      if (afterTable + TOTALS_BLOCK_HEIGHT > FOOTER_TOP - 10) {
        doc.addPage();
        afterTable = M - 10;
      }

      drawTotalsAndNotes(doc, data, afterTable + 16);

      /* ───── Footer on every page ───── */
      const range = doc.bufferedPageRange();
      for (let i = 0; i < range.count; i += 1) {
        doc.switchToPage(range.start + i);
        drawFooter(doc, data, i + 1, range.count);
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/* ───────────────────────── Drawing blocks ───────────────────────── */

function drawHeader(doc: PDFKit.PDFDocument, _data: InvoiceData) {
  const lx = M;
  const ly = 38;
  let textX = lx + 40;

  const logoPath = findLogoPath();
  let logoDrawn = false;

  if (logoPath) {
    try {
      doc.image(logoPath, lx, ly, { fit: [56, 40], valign: "center" });
      textX = lx + 66;
      logoDrawn = true;
    } catch {
      logoDrawn = false; // unreadable image → fall back to the diamond mark
    }
  }

  if (!logoDrawn) {
    doc
      .lineWidth(2.4)
      .strokeColor(DARK)
      .polygon([lx + 15, ly + 4], [lx + 30, ly + 19], [lx + 15, ly + 34], [lx, ly + 19])
      .stroke();
    doc
      .fillColor(DARK)
      .polygon(
        [lx + 15, ly + 13],
        [lx + 21, ly + 19],
        [lx + 15, ly + 25],
        [lx + 9, ly + 19],
      )
      .fill();
  }

  doc.fillColor(TEXT).font("Bold").fontSize(14);
  doc.text(INVOICE_BRAND.brandName, textX, ly + 5, {
    width: 300,
    height: 20,
    ellipsis: true,
    lineBreak: false,
  });
  if (INVOICE_BRAND.tagline) {
    doc.font("Regular").fontSize(7.5).fillColor(MUTED);
    doc.text(INVOICE_BRAND.tagline, textX, ly + 24, { width: 300, lineBreak: false });
  }

  // Yellow bar + INVOICE title + small bar at the right edge
  const barY = 100;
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

function drawParties(doc: PDFKit.PDFDocument, data: InvoiceData): number {
  const top = 142;

  // Left: bill-to
  doc.fillColor(TEXT).font("Bold").fontSize(11);
  doc.text("Invoice to:", M, top);

  doc.font("Bold").fontSize(10.5).fillColor(TEXT);
  doc.text(data.customer.name || "Customer", M, top + 17, { width: 270 });
  let leftY = top + 17 + doc.heightOfString(data.customer.name || "Customer", { width: 270 }) + 2;

  doc.font("Regular").fontSize(8.5).fillColor("#374151");
  for (const line of data.customer.addressLines.filter(Boolean)) {
    doc.text(line, M, leftY, { width: 270 });
    leftY += doc.heightOfString(line, { width: 270 }) + 1;
  }
  if (data.customer.phone) {
    doc.text(`Phone: ${data.customer.phone}`, M, leftY + 1, { width: 270 });
    leftY += 13;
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
  metaY += 4 + Math.min(
    doc.heightOfString(data.seller.storeName, { width: sellerWidth }),
    26,
  );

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

function drawTotalsAndNotes(doc: PDFKit.PDFDocument, data: InvoiceData, top: number) {
  /* Left column: thanks / terms / payment info */
  const leftW = 270;
  let ly = top;

  doc.font("Bold").fontSize(10).fillColor(TEXT);
  doc.text(INVOICE_BRAND.thankYouText, M, ly, { width: leftW });
  ly += 22;

  doc.font("Bold").fontSize(8.5).fillColor(TEXT);
  doc.text("Terms & Conditions", M, ly);
  ly += 12;
  doc.font("Regular").fontSize(7.5).fillColor(MUTED);
  const terms = INVOICE_BRAND.termsText;
  doc.text(terms, M, ly, { width: leftW });
  ly += doc.heightOfString(terms, { width: leftW }) + 10;

  doc.font("Bold").fontSize(8.5).fillColor(TEXT);
  doc.text("Payment Info:", M, ly);
  ly += 12;
  doc.font("Regular").fontSize(7.5).fillColor(MUTED);
  doc.text(
    `Status: ${PAYMENT_LABEL[data.paymentStatus] ?? data.paymentStatus}`,
    M,
    ly,
    { width: leftW },
  );
  ly += 10;
  doc.text(`Order: ${data.orderNumber.slice(-10).toUpperCase()}`, M, ly, { width: leftW });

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

  /* Authorised sign */
  const signY = Math.max(ry, ly) + 52;
  const signX = rx + 40;
  doc.lineWidth(0.8).strokeColor(DARK).moveTo(signX, signY).lineTo(PAGE_W - M, signY).stroke();
  doc.font("Medium").fontSize(8).fillColor(TEXT);
  doc.text("Authorised Sign", signX, signY + 4, {
    width: PAGE_W - M - signX,
    align: "center",
    lineBreak: false,
  });
}

function drawFooter(
  doc: PDFKit.PDFDocument,
  data: InvoiceData,
  pageNumber: number,
  pageCount: number,
) {
  doc.lineWidth(2.2).strokeColor(YELLOW).moveTo(M, FOOTER_TOP).lineTo(PAGE_W - M, FOOTER_TOP).stroke();

  const parts: string[] = [];
  const footerPhone = INVOICE_BRAND.phone || data.seller.phone;
  const footerAddress = INVOICE_BRAND.address || data.seller.address;
  if (footerPhone) parts.push(`Phone: ${footerPhone}`);
  if (INVOICE_BRAND.email) parts.push(INVOICE_BRAND.email);
  if (footerAddress) parts.push(footerAddress);
  if (INVOICE_BRAND.website) parts.push(INVOICE_BRAND.website);

  doc.font("Bold").fontSize(8).fillColor(TEXT);
  doc.text(parts.join("   |   "), M, FOOTER_TOP + 10, {
    width: CONTENT_W,
    align: "center",
    height: 24,
    ellipsis: true,
  });

  if (pageCount > 1) {
    doc.font("Regular").fontSize(7.5).fillColor(MUTED);
    doc.text(`Page ${pageNumber} of ${pageCount}`, M, PAGE_H - 22, {
      width: CONTENT_W,
      align: "center",
      lineBreak: false,
    });
  }
}