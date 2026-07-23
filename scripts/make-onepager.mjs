import fs from "node:fs";
import {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Footer, AlignmentType, LevelFormat, HeadingLevel, BorderStyle,
  WidthType, ShadingType, VerticalAlign,
} from "docx";

const GREEN = "10B981";
const DARK = "0F2E22";
const GREY = "5D6A60";
const LIGHT = "E9F5EF";
const HAIR = "CCCCCC";

const PAGE_W = 12240, MARGIN = 1080, CONTENT_W = PAGE_W - MARGIN * 2; // 10080

const border = { style: BorderStyle.SINGLE, size: 1, color: HAIR };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 70, bottom: 70, left: 130, right: 130 };

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
}
function bullet(children) {
  return new Paragraph({ numbering: { reference: "b", level: 0 },
    spacing: { after: 30, line: 240 },
    children: typeof children === "string" ? [new TextRun({ text: children, size: 18 })] : children });
}

function cell(content, { w, fill, head, bold, align, color } = {}) {
  const runs = Array.isArray(content) ? content : [new TextRun({
    text: content, bold: bold || head, size: 18, color: head ? "FFFFFF" : color })];
  return new TableCell({ borders, width: { size: w, type: WidthType.DXA }, margins: cellMargins,
    verticalAlign: VerticalAlign.CENTER,
    shading: fill ? { fill, type: ShadingType.CLEAR } : undefined,
    children: [new Paragraph({ alignment: align || AlignmentType.LEFT, children: runs })] });
}
function table(rows, cols) {
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: cols,
    rows: rows.map((r, i) => new TableRow({ tableHeader: i === 0,
      children: r.map((c, j) => cell(c.text, { w: cols[j], head: i === 0,
        fill: i === 0 ? DARK : c.fill, bold: c.bold, color: c.color,
        align: j === r.length - 1 ? AlignmentType.RIGHT : AlignmentType.LEFT })) })) });
}

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 18, color: "2B2B2B" } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 22, bold: true, font: "Arial", color: DARK },
        paragraph: { spacing: { before: 160, after: 80 }, outlineLevel: 0,
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: GREEN, space: 4 } } } },
    ],
  },
  numbering: { config: [{ reference: "b", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•",
    alignment: AlignmentType.LEFT, style: { run: { color: GREEN },
      paragraph: { indent: { left: 460, hanging: 230 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: PAGE_W, height: 15840 },
      margin: { top: MARGIN, right: MARGIN, bottom: MARGIN, left: MARGIN } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: "bSawari · Delivery Operations Platform for Nepal", color: GREY, size: 15 })] })] }) },
    children: [
      new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: "bSawari", bold: true, size: 44, color: DARK })] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: "Delivery Operations Platform for Nepal — Proposal Summary", size: 20, color: GREEN, bold: true })] }),

      h1("What it is"),
      new Paragraph({ spacing: { after: 80, line: 248 }, children: [new TextRun({ size: 18,
        text: "A custom delivery management system connecting shops, a dispatch admin, and riders on one platform — tracking every order live from shop to doorstep. Not a public shopping site: the admin creates orders and the team follows each delivery in real time. Customers track their order from an SMS link, no login needed." })] }),

      h1("Who uses it & how it works"),
      bullet([new TextRun({ text: "Shop ", bold: true, size: 18 }), new TextRun({ text: "→ uploads products, watches orders get delivered.", size: 18 })]),
      bullet([new TextRun({ text: "Admin ", bold: true, size: 18 }), new TextRun({ text: "→ approves products, creates orders, assigns riders, runs the platform.", size: 18 })]),
      bullet([new TextRun({ text: "Rider ", bold: true, size: 18 }), new TextRun({ text: "→ delivers from their phone: Picked up → On the way → Delivered.", size: 18 })]),
      bullet([new TextRun({ text: "Customer ", bold: true, size: 18 }), new TextRun({ text: "→ tracks the delivery live via an SMS link.", size: 18 })]),

      h1("Key features"),
      table([
        [{ text: "Shop dashboard" }, { text: "Products with photos, live order tracking, sales analytics, profile" }],
        [{ text: "Admin panel" }, { text: "Approvals, order creation, rider assignment, shop & rider management, live map" }],
        [{ text: "Rider app" }, { text: "Mobile one-tap status, route map, delivery-proof photo, live location" }],
        [{ text: "Built for Nepal" }, { text: "Rs. pricing, +977 numbers, Province→Ward addresses, COD/eSewa/Khalti, SMS" }],
      ], [2600, 7480]),

      h1("Investment (NPR)"),
      table([
        [{ text: "Package" }, { text: "Includes" }, { text: "Price" }],
        [{ text: "Core delivery", bold: true }, { text: "Full platform + deployment + integrations setup" }, { text: "440,000", bold: true }],
        [{ text: "Phase 2 (optional)" }, { text: "Cash reconciliation, audit log, push notifications" }, { text: "120,000" }],
        [{ text: "Maintenance" }, { text: "Monthly support, fixes, updates" }, { text: "15,000/mo" }],
      ], [2200, 5680, 2200]),
      new Paragraph({ spacing: { before: 60 }, children: [new TextRun({ text: "Approx. USD 3,300 for core delivery. Prices adjustable. 50% on acceptance, 50% on go-live. Source code transfers on final payment.", italics: true, size: 16, color: GREY })] }),

      h1("Status"),
      bullet([new TextRun({ text: "Ready now: ", bold: true, size: 18, color: GREEN }), new TextRun({ text: "the full workflow works — logins, products, orders, rider delivery, live tracking, cash on delivery.", size: 18 })]),
      bullet([new TextRun({ text: "Needs client accounts to switch on: ", bold: true, size: 18 }), new TextRun({ text: "Google Maps, eSewa/Khalti, real SMS (one-time setup).", size: 18 })]),
    ],
  }],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("bSawari-Proposal-1Page.docx", buf);
  console.log("Wrote bSawari-Proposal-1Page.docx");
});
