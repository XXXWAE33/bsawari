import fs from "node:fs";
import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, LevelFormat, HeadingLevel, BorderStyle,
  WidthType, ShadingType, PageNumber, PageBreak, VerticalAlign,
} from "docx";

const GREEN = "10B981";
const DARK = "0F2E22";
const GREY = "5D6A60";
const LIGHT = "E9F5EF";
const HAIR = "CCCCCC";

const PAGE_W = 12240, MARGIN = 1440, CONTENT_W = PAGE_W - MARGIN * 2; // 9360

const border = { style: BorderStyle.SINGLE, size: 1, color: HAIR };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 90, bottom: 90, left: 140, right: 140 };

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(text)] });
}
function body(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 276 },
    children: [new TextRun({ text, ...opts })],
  });
}
function bullet(text) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 60, line: 264 },
    children: typeof text === "string" ? [new TextRun(text)] : text,
  });
}

function cell(content, { w, fill, bold, align, color, head } = {}) {
  const runs = Array.isArray(content) ? content : [new TextRun({
    text: content, bold: bold || head, color: head ? "FFFFFF" : color,
  })];
  return new TableCell({
    borders, width: { size: w, type: WidthType.DXA }, margins: cellMargins,
    verticalAlign: VerticalAlign.CENTER,
    shading: fill ? { fill, type: ShadingType.CLEAR } : undefined,
    children: [new Paragraph({ alignment: align || AlignmentType.LEFT, children: runs })],
  });
}

function priceTable(rows, cols) {
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    columnWidths: cols,
    rows: rows.map((r, i) =>
      new TableRow({
        tableHeader: i === 0,
        children: r.map((c, j) =>
          cell(c.text, {
            w: cols[j], head: i === 0, fill: i === 0 ? DARK : c.fill,
            bold: c.bold, align: j === r.length - 1 ? AlignmentType.RIGHT : AlignmentType.LEFT,
            color: c.color,
          })),
      })),
  });
}

const doc = new Document({
  creator: "bSawari",
  title: "bSawari — Project Proposal & Quote",
  styles: {
    default: { document: { run: { font: "Arial", size: 21, color: "2B2B2B" } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 30, bold: true, font: "Arial", color: DARK },
        paragraph: { spacing: { before: 320, after: 160 }, outlineLevel: 0,
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: GREEN, space: 6 } } } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Arial", color: DARK },
        paragraph: { spacing: { before: 220, after: 100 }, outlineLevel: 1 } },
    ],
  },
  numbering: {
    config: [
      { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•",
        alignment: AlignmentType.LEFT, style: { run: { color: GREEN },
          paragraph: { indent: { left: 540, hanging: 260 } } } }] },
    ],
  },
  sections: [{
    properties: { page: { size: { width: PAGE_W, height: 15840 },
      margin: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN } } },
    headers: { default: new Header({ children: [new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [new TextRun({ text: "bSawari · Project Proposal", color: GREY, size: 16 })],
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "DDDDDD", space: 6 } },
    })] }) },
    footers: { default: new Footer({ children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: "bSawari Delivery Platform   —   Page ", color: GREY, size: 16 }),
        new TextRun({ children: [PageNumber.CURRENT], color: GREY, size: 16 }),
        new TextRun({ text: " of ", color: GREY, size: 16 }),
        new TextRun({ children: [PageNumber.TOTAL_PAGES], color: GREY, size: 16 }),
      ],
    })] }) },
    children: [
      // ── Cover ──
      new Paragraph({ spacing: { before: 1400, after: 0 }, alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "bSawari", bold: true, size: 72, color: DARK })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 },
        children: [new TextRun({ text: "Delivery Operations Platform for Nepal", size: 28, color: GREEN, bold: true })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 },
        children: [new TextRun({ text: "Project Proposal & Quotation", size: 24, color: GREY })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
        children: [new TextRun({ text: "Prepared for:  ____________________________", size: 22 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
        children: [new TextRun({ text: "Prepared by:  ____________________________", size: 22 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
        children: [new TextRun({ text: "Date:  ____________________________", size: 22 })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600 },
        children: [new TextRun({ text: "Quotation valid for 30 days from the date above.", size: 18, italics: true, color: GREY })] }),
      new Paragraph({ children: [new PageBreak()] }),

      // ── 1. Overview ──
      h1("1. Project Overview"),
      body("bSawari is a custom delivery management system built for the Nepal market. It connects three groups on a single platform — shops (vendors), a dispatch administrator, and delivery riders — and tracks every order live from the shop to the customer’s doorstep."),
      body("It is not a public shopping website. Customers do not browse or check out. Instead, the administrator creates orders, assigns riders, and the whole team follows each delivery in real time. The customer receives an SMS link to track their own delivery without logging in."),

      h2("Who uses it"),
      bullet([new TextRun({ text: "Shops (Vendors): ", bold: true }), new TextRun("upload products and watch their orders get delivered.")]),
      bullet([new TextRun({ text: "Administrator: ", bold: true }), new TextRun("approves products, creates orders, assigns riders, manages the platform.")]),
      bullet([new TextRun({ text: "Riders: ", bold: true }), new TextRun("deliver orders from their phone, updating status with one tap.")]),
      bullet([new TextRun({ text: "Customers: ", bold: true }), new TextRun("track their delivery from an SMS link — no app or login needed.")]),

      // ── 2. How it works ──
      h1("2. How a Delivery Works"),
      body("The platform follows one clear flow, and every status change is shared instantly with everyone involved:"),
      new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 60 },
        children: [new TextRun("A shop adds a product, which goes for approval.")] }),
      bullet("The administrator approves the product."),
      bullet("The administrator creates an order (customer, delivery address, payment method)."),
      bullet("The administrator assigns a rider — each rider’s current workload is shown."),
      bullet("The rider delivers it: Picked up → On the way → Delivered (or reports a problem)."),
      bullet("The shop and customer watch the status update live, automatically."),

      // ── 3. What's included ──
      h1("3. What the System Includes"),
      h2("Shop (Vendor) Dashboard"),
      bullet("Add, edit and remove products with photos, price (Rs.), stock and category"),
      bullet("Product approval status and admin feedback"),
      bullet("Live order tracking — see each order’s stage without refreshing"),
      bullet("Sales analytics — best sellers, revenue, order counts"),
      bullet("Shop profile with Nepali address and contact details"),

      h2("Administrator Panel"),
      bullet("Dashboard with live metrics (orders, in-transit, delivered today, riders, revenue)"),
      bullet("Approve or reject products, with a reason sent back to the shop"),
      bullet("Create and manage orders with customer and delivery details"),
      bullet("Assign riders with workload balancing"),
      bullet("Manage shops (verify / suspend) and riders (add / activate)"),
      bullet("Manage product categories"),
      bullet("Live delivery map of active orders and rider locations"),

      h2("Rider App (mobile-first)"),
      bullet("List of assigned deliveries with pickup and drop-off"),
      bullet("Map route with distance and estimated time"),
      bullet("One-tap status updates and delivery-proof photo"),
      bullet("Live location sharing while delivering; tap-to-call the customer"),

      h2("Built for Nepal"),
      bullet("Nepali Rupee pricing (Rs.), +977 phone numbers"),
      bullet("Province → District → Municipality → Ward addresses"),
      bullet("Cash on Delivery, eSewa and Khalti payment options"),
      bullet("SMS alerts (Sparrow SMS) and customer tracking links"),
      bullet("English interface, ready for Nepali to be added later"),

      new Paragraph({ children: [new PageBreak()] }),

      // ── 4. Pricing ──
      h1("4. Investment & Pricing"),
      body("The figures below are a recommended structure. Adjust them to your agreement with the client. All amounts are in Nepalese Rupees (NPR); approximate USD shown for reference.", { italics: true, color: GREY, size: 18 }),

      h2("Core Delivery (one-time)"),
      priceTable([
        [{ text: "Item" }, { text: "Description" }, { text: "Amount (NPR)" }],
        [{ text: "Core Application", bold: true }, { text: "Full 3-role platform — shops, admin, riders, live tracking, database, secure logins" }, { text: "350,000", bold: true }],
        [{ text: "Deployment & Handover" }, { text: "Hosting setup, going live, source code, admin training" }, { text: "40,000" }],
        [{ text: "Integrations Setup" }, { text: "Connecting Google Maps, eSewa, Khalti and SMS using the client’s accounts" }, { text: "50,000" }],
        [{ text: "Subtotal", bold: true, fill: LIGHT }, { text: "Approx. USD 3,300", fill: LIGHT, color: GREY }, { text: "440,000", bold: true, fill: LIGHT }],
      ], [2200, 5060, 2100]),

      new Paragraph({ spacing: { after: 60 } }),
      h2("Optional — Phase 2 (future add-ons)"),
      priceTable([
        [{ text: "Item" }, { text: "Description" }, { text: "Amount (NPR)" }],
        [{ text: "Cash Reconciliation" }, { text: "Daily cash-collected tracking per rider" }, { text: "40,000" }],
        [{ text: "Audit Log" }, { text: "Full record of every admin action" }, { text: "35,000" }],
        [{ text: "Push Notifications" }, { text: "Instant alerts to shops and riders" }, { text: "45,000" }],
        [{ text: "Phase 2 Total", bold: true, fill: LIGHT }, { text: "Optional", fill: LIGHT, color: GREY }, { text: "120,000", bold: true, fill: LIGHT }],
      ], [2200, 5060, 2100]),

      new Paragraph({ spacing: { after: 60 } }),
      h2("Ongoing — Maintenance & Support (monthly)"),
      priceTable([
        [{ text: "Item" }, { text: "Description" }, { text: "Amount (NPR)" }],
        [{ text: "Support Retainer" }, { text: "Bug fixes, minor changes, updates, monitoring" }, { text: "15,000 / mo" }],
      ], [2200, 5060, 2100]),

      // ── 5. Terms ──
      h1("5. Terms"),
      bullet([new TextRun({ text: "Payment schedule: ", bold: true }), new TextRun("50% on acceptance, 50% on delivery / go-live.")]),
      bullet([new TextRun({ text: "Source code: ", bold: true }), new TextRun("Full ownership transfers to the client on final payment.")]),
      bullet([new TextRun({ text: "Third-party accounts: ", bold: true }), new TextRun("Google Maps, eSewa, Khalti and SMS accounts/keys are provided by the client; their usage fees are billed by those providers.")]),
      bullet([new TextRun({ text: "Hosting: ", bold: true }), new TextRun("Server and domain costs are separate and billed by the hosting provider.")]),
      bullet([new TextRun({ text: "Warranty: ", bold: true }), new TextRun("30 days of free bug fixes after go-live; ongoing changes covered by the support retainer.")]),

      new Paragraph({ spacing: { before: 400 }, alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: "Thank you for the opportunity. We look forward to delivering bSawari.", italics: true, color: GREEN, size: 22 })] }),
    ],
  }],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("bSawari-Proposal.docx", buf);
  console.log("Wrote bSawari-Proposal.docx");
});
