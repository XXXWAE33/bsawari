// Generates branded SVG placeholder imagery for seed data.
// Run once: node scripts/generate-seed-images.mjs
// Output is committed so a fresh clone has working images immediately.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "public", "images", "seed");

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const palette = {
  deep: "#0F2E22",
  deeper: "#0A1A13",
  pine: "#143D2C",
  emerald: "#1FA971",
  jade: "#10B981",
  gold: "#C9A961",
  bone: "#F7F5F0",
};

// Consistent 2px line-art icons (viewBox 0 0 48 48), gold/emerald strokes.
const icons = {
  container: `
    <rect x="6" y="14" width="36" height="22" rx="2"/>
    <line x1="12" y1="14" x2="12" y2="36"/><line x1="18" y1="14" x2="18" y2="36"/>
    <line x1="24" y1="14" x2="24" y2="36"/><line x1="30" y1="14" x2="30" y2="36"/>
    <line x1="36" y1="14" x2="36" y2="36"/>`,
  ship: `
    <path d="M6 32 L42 32 L38 40 L10 40 Z"/>
    <line x1="14" y1="32" x2="14" y2="24"/><rect x="14" y="20" width="14" height="12"/>
    <rect x="18" y="14" width="6" height="6"/>
    <path d="M4 44 q4 -3 8 0 q4 3 8 0 q4 -3 8 0 q4 3 8 0 q4 -3 8 0"/>`,
  box: `
    <path d="M24 6 L42 15 L42 33 L24 42 L6 33 L6 15 Z"/>
    <path d="M6 15 L24 24 L42 15"/><line x1="24" y1="24" x2="24" y2="42"/>
    <path d="M15 10.5 L33 19.5"/>`,
  warehouse: `
    <path d="M6 40 L6 18 L24 8 L42 18 L42 40"/>
    <rect x="14" y="26" width="8" height="8"/><rect x="26" y="26" width="8" height="8"/>
    <rect x="14" y="36" width="20" height="4"/><line x1="2" y1="40" x2="46" y2="40"/>`,
  truck: `
    <rect x="4" y="16" width="24" height="16"/>
    <path d="M28 22 L36 22 L42 28 L42 32 L28 32 Z"/>
    <circle cx="12" cy="36" r="4"/><circle cx="34" cy="36" r="4"/>
    <line x1="16" y1="36" x2="30" y2="36"/>`,
  rider: `
    <circle cx="12" cy="34" r="6"/><circle cx="38" cy="34" r="6"/>
    <path d="M12 34 L20 22 L30 22 L38 34"/><path d="M20 22 L18 14 L26 14"/>
    <rect x="28" y="10" width="10" height="8" rx="1"/>`,
  snowflake: `
    <line x1="24" y1="6" x2="24" y2="42"/><line x1="8" y1="15" x2="40" y2="33"/>
    <line x1="40" y1="15" x2="8" y2="33"/>
    <path d="M20 9 L24 13 L28 9"/><path d="M20 39 L24 35 L28 39"/>
    <path d="M9 21 L14 18 L13 12"/><path d="M39 27 L34 30 L35 36"/>`,
};

const routeAccent = (w, h) => `
  <path d="M ${w * 0.08} ${h * 0.82} C ${w * 0.3} ${h * 0.65}, ${w * 0.55} ${h * 0.95}, ${w * 0.92} ${h * 0.74}"
    fill="none" stroke="${palette.gold}" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round" opacity="0.55"/>
  <circle cx="${w * 0.08}" cy="${h * 0.82}" r="5" fill="none" stroke="${palette.gold}" stroke-width="2" opacity="0.7"/>
  <circle cx="${w * 0.92}" cy="${h * 0.74}" r="5" fill="${palette.emerald}" opacity="0.9"/>`;

function productSvg({ icon, label, variant = 0 }) {
  const w = 1200;
  const h = 900;
  const g1 = variant === 0 ? palette.deep : palette.pine;
  const g2 = palette.deeper;
  const stroke = variant === 0 ? palette.gold : palette.emerald;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.42" r="0.55">
      <stop offset="0" stop-color="${palette.emerald}" stop-opacity="0.16"/>
      <stop offset="1" stop-color="${palette.emerald}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <g stroke="${palette.bone}" stroke-width="1" opacity="0.05">
    ${Array.from({ length: 11 }, (_, i) => `<line x1="${(i + 1) * 100}" y1="0" x2="${(i + 1) * 100}" y2="${h}"/>`).join("")}
    ${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${(i + 1) * 100}" x2="${w}" y2="${(i + 1) * 100}"/>`).join("")}
  </g>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  ${routeAccent(w, h)}
  <g transform="translate(${w / 2 - 168}, ${h / 2 - 210}) scale(7)"
     fill="none" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
    ${icons[icon]}
  </g>
  <text x="${w / 2}" y="${h - 96}" text-anchor="middle" fill="${palette.bone}" opacity="0.85"
    font-family="Georgia, serif" font-size="44" letter-spacing="10">${esc(label.toUpperCase())}</text>
  <line x1="${w / 2 - 60}" y1="${h - 64}" x2="${w / 2 + 60}" y2="${h - 64}" stroke="${palette.gold}" stroke-width="1.5" opacity="0.8"/>
</svg>`;
}

function logoSvg({ initials, name }) {
  const s = 480;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" role="img" aria-label="${esc(name)} logo">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${palette.pine}"/><stop offset="1" stop-color="${palette.deeper}"/>
    </linearGradient>
  </defs>
  <rect width="${s}" height="${s}" rx="${s * 0.12}" fill="url(#bg)"/>
  <circle cx="${s / 2}" cy="${s / 2}" r="${s * 0.34}" fill="none" stroke="${palette.gold}" stroke-width="3" opacity="0.85"/>
  <circle cx="${s / 2}" cy="${s / 2}" r="${s * 0.4}" fill="none" stroke="${palette.emerald}" stroke-width="1.5" stroke-dasharray="3 10" opacity="0.6"/>
  <text x="${s / 2}" y="${s / 2 + 38}" text-anchor="middle" fill="${palette.bone}"
    font-family="Georgia, serif" font-size="110" letter-spacing="6">${initials}</text>
</svg>`;
}

function blogSvg({ n, label, icon }) {
  const w = 1200;
  const h = 630;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${n % 2 ? palette.deep : palette.pine}"/>
      <stop offset="1" stop-color="${palette.deeper}"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  ${routeAccent(w, h)}
  <g transform="translate(120, ${h / 2 - 120}) scale(5)"
     fill="none" stroke="${palette.gold}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
    ${icons[icon]}
  </g>
  <text x="${w - 120}" y="${h / 2 - 10}" text-anchor="end" fill="${palette.bone}" opacity="0.9"
    font-family="Georgia, serif" font-size="58" letter-spacing="2">bSawari Journal</text>
  <line x1="${w - 420}" y1="${h / 2 + 26}" x2="${w - 120}" y2="${h / 2 + 26}" stroke="${palette.gold}" stroke-width="1.5" opacity="0.8"/>
  <text x="${w - 120}" y="${h / 2 + 72}" text-anchor="end" fill="${palette.bone}" opacity="0.6"
    font-family="Georgia, serif" font-size="30" letter-spacing="6">${esc(label.toUpperCase())}</text>
</svg>`;
}

const products = [
  ["freight-cargo", { icon: "ship", label: "Freight & Cargo", variant: 0 }],
  ["freight-cargo-alt", { icon: "container", label: "Freight & Cargo", variant: 1 }],
  ["packaging", { icon: "box", label: "Packaging", variant: 0 }],
  ["packaging-alt", { icon: "box", label: "Packaging", variant: 1 }],
  ["warehousing", { icon: "warehouse", label: "Warehousing", variant: 0 }],
  ["fleet", { icon: "truck", label: "Fleet", variant: 0 }],
  ["fleet-alt", { icon: "truck", label: "Fleet", variant: 1 }],
  ["last-mile", { icon: "rider", label: "Last Mile", variant: 0 }],
  ["cold-chain", { icon: "snowflake", label: "Cold Chain", variant: 1 }],
];

const vendors = [
  ["atlas", { initials: "AF", name: "Atlas Freight Co." }],
  ["swifthaul", { initials: "SH", name: "SwiftHaul Logistics" }],
  ["packright", { initials: "PR", name: "PackRight Supplies" }],
  ["meridian", { initials: "MC", name: "Meridian Cargo Lines" }],
];

const blog = [
  ["post-1", { n: 1, label: "Container Strategy", icon: "ship" }],
  ["post-2", { n: 2, label: "Cold Chain", icon: "snowflake" }],
  ["post-3", { n: 3, label: "The Last Mile", icon: "rider" }],
  ["post-4", { n: 4, label: "Customs & Documents", icon: "container" }],
];

for (const [dir, files, render] of [
  ["products", products, productSvg],
  ["vendors", vendors, logoSvg],
  ["blog", blog, blogSvg],
]) {
  const out = join(ROOT, dir);
  mkdirSync(out, { recursive: true });
  for (const [name, props] of files) {
    writeFileSync(join(out, `${name}.svg`), render(props), "utf8");
  }
  console.log(`✓ ${files.length} → public/images/seed/${dir}`);
}
