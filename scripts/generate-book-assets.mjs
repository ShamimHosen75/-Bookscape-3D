/**
 * Shamim's BookScape asset generator.
 *
 * Renders original cover, spine and back-cover artwork for every book in
 * data/books.ts into /public/books as compressed JPEGs, so the site never
 * depends on remote images. Uses the Playwright Chromium build as a rasteriser.
 *
 *   npm run generate:assets
 */
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { books, paletteForBook } = await import(join(root, "data/books.ts"));
const { chromium } = require("playwright");

const COVER_W = 512;
const COVER_H = 768;

const fontData = (file) => readFileSync(join(root, "node_modules", file)).toString("base64");
const fontFaces = `
@font-face{font-family:"Playfair";font-weight:400;src:url(data:font/woff2;base64,${fontData("@fontsource/playfair-display/files/playfair-display-latin-400-normal.woff2")}) format("woff2");}
@font-face{font-family:"Playfair";font-weight:700;src:url(data:font/woff2;base64,${fontData("@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff2")}) format("woff2");}
@font-face{font-family:"Playfair";font-style:italic;font-weight:400;src:url(data:font/woff2;base64,${fontData("@fontsource/playfair-display/files/playfair-display-latin-400-italic.woff2")}) format("woff2");}
@font-face{font-family:"InterV";font-weight:100 900;src:url(data:font/woff2;base64,${fontData("@fontsource-variable/inter/files/inter-latin-wght-normal.woff2")}) format("woff2");}
`;

/* ---------- helpers ---------- */
const seeded = (seed) => {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
};
const hash = (text) => [...text].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 7);
const luminance = (hex) => {
  const v = Number.parseInt(hex.slice(1), 16);
  return (0.2126 * ((v >> 16) & 255) + 0.7152 * ((v >> 8) & 255) + 0.0722 * (v & 255)) / 255;
};
const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const svg = (inner, w = COVER_W, h = COVER_H) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0">${inner}</svg>`;

/* ---------- cover art, one generator per category style ---------- */
const art = {
  horizon: ([bg, mid, accent, ink], r) => {
    const sunY = 330 + r() * 80;
    const hill = (base, amp, color, opacity) => {
      let d = `M0 ${base}`;
      for (let x = 0; x <= 512; x += 64) d += ` Q ${x + 32} ${base - amp * (0.4 + r())} ${x + 64} ${base + (r() - 0.5) * amp * 0.6}`;
      return `<path d="${d} L512 768 L0 768Z" fill="${color}" opacity="${opacity}"/>`;
    };
    return svg(`<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${mid}" stop-opacity=".55"/></linearGradient></defs>
      <rect width="512" height="768" fill="url(#g)"/>
      <circle cx="${180 + r() * 150}" cy="${sunY}" r="${70 + r() * 40}" fill="${accent}" opacity=".9"/>
      ${hill(sunY + 90, 60, mid, 0.85)}${hill(sunY + 170, 70, accent, 0.75)}${hill(sunY + 260, 60, ink, 0.85)}`);
  },
  grid: ([bg, mid, accent], r) => {
    let blocks = "";
    for (let row = 0; row < 4; row += 1)
      for (let col = 0; col < 3; col += 1)
        if (r() > 0.55) blocks += `<rect x="${40 + col * 148}" y="${330 + row * 92}" width="${136}" height="${80}" fill="${mid}" opacity="${0.12 + r() * 0.85}"/>`;
    return svg(`<rect width="512" height="768" fill="${bg}"/>${blocks}
      <circle cx="${300 + r() * 120}" cy="${420 + r() * 200}" r="${60 + r() * 40}" fill="${accent}"/>
      <rect x="40" y="300" width="432" height="4" fill="${mid}"/>`);
  },
  orbit: ([bg, mid, accent, ink], r) => {
    let stars = "";
    for (let i = 0; i < 90; i += 1) stars += `<circle cx="${r() * 512}" cy="${r() * 768}" r="${r() * 1.6 + 0.3}" fill="${ink}" opacity="${0.2 + r() * 0.7}"/>`;
    const cx = 256 + (r() - 0.5) * 120;
    const cy = 430 + (r() - 0.5) * 80;
    let rings = "";
    for (let i = 0; i < 6; i += 1) rings += `<ellipse cx="${cx}" cy="${cy}" rx="${110 + i * 34}" ry="${30 + i * 10}" fill="none" stroke="${accent}" stroke-width="${i === 2 ? 3 : 1}" opacity="${0.75 - i * 0.1}" transform="rotate(${-14 + r() * 8} ${cx} ${cy})"/>`;
    return svg(`<defs><radialGradient id="p" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="${accent}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${bg}"/></radialGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="${accent}" stop-opacity=".55"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs>
      <rect width="512" height="768" fill="${bg}"/>${stars}
      <circle cx="${cx}" cy="${cy}" r="230" fill="url(#glow)"/>
      <circle cx="${cx}" cy="${cy}" r="${88 + r() * 20}" fill="url(#p)"/>${rings}`);
  },
  crest: ([bg, mid, accent], r) => {
    const points = 8;
    let star = "";
    for (let i = 0; i < points * 2; i += 1) {
      const radius = i % 2 === 0 ? 118 : 46;
      const angle = (Math.PI * i) / points - Math.PI / 2;
      star += `${256 + Math.cos(angle) * radius},${470 + Math.sin(angle) * radius} `;
    }
    let dots = "";
    for (let i = 0; i < 24; i += 1) {
      const angle = (Math.PI * 2 * i) / 24;
      dots += `<circle cx="${256 + Math.cos(angle) * 160}" cy="${470 + Math.sin(angle) * 160}" r="3" fill="${accent}"/>`;
    }
    return svg(`<defs><radialGradient id="v" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="${mid}"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs>
      <rect width="512" height="768" fill="url(#v)"/>
      <rect x="22" y="22" width="468" height="724" fill="none" stroke="${accent}" stroke-width="2"/>
      <rect x="34" y="34" width="444" height="700" fill="none" stroke="${accent}" stroke-width="1" opacity=".6"/>
      <circle cx="256" cy="470" r="${172 + r() * 4}" fill="none" stroke="${accent}" stroke-width="1.5" opacity=".7"/>${dots}
      <polygon points="${star}" fill="${accent}" opacity=".92"/>
      <circle cx="256" cy="470" r="22" fill="${bg}"/>`);
  },
  noir: ([bg, mid, accent, ink], r) => {
    let skyline = "M0 640";
    let x = 0;
    while (x < 512) {
      const w = 30 + r() * 50;
      const h = 80 + r() * 160;
      skyline += ` L${x} ${640 - h} L${x + w} ${640 - h}`;
      x += w;
    }
    skyline += " L512 640 L512 768 L0 768Z";
    return svg(`<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset=".7" stop-color="${mid}"/><stop offset="1" stop-color="${bg}"/></linearGradient></defs>
      <rect width="512" height="768" fill="url(#f)"/>
      <circle cx="${320 + r() * 80}" cy="300" r="60" fill="${ink}" opacity=".12"/>
      <g transform="translate(256 370)"><circle r="44" fill="${accent}"/><path d="M-22 20 L22 20 L34 120 L-34 120Z" fill="${accent}"/><circle r="14" fill="${bg}"/><rect x="-5" y="6" width="10" height="70" fill="${bg}"/></g>
      <path d="${skyline}" fill="${bg}" opacity=".95"/>
      <rect y="560" width="512" height="40" fill="${ink}" opacity=".06"/><rect y="610" width="512" height="26" fill="${ink}" opacity=".05"/>`);
  },
  bloom: ([bg, mid, accent], r) => {
    let petals = "";
    const cx = 256 + (r() - 0.5) * 60;
    const cy = 470;
    for (let i = 0; i < 8; i += 1) {
      const angle = (Math.PI * 2 * i) / 8 + r() * 0.2;
      petals += `<ellipse cx="${cx + Math.cos(angle) * 70}" cy="${cy + Math.sin(angle) * 70}" rx="78" ry="44" transform="rotate(${(angle * 180) / Math.PI} ${cx + Math.cos(angle) * 70} ${cy + Math.sin(angle) * 70})" fill="${i % 2 ? mid : accent}" opacity=".45"/>`;
    }
    let confetti = "";
    for (let i = 0; i < 26; i += 1) confetti += `<circle cx="${r() * 512}" cy="${280 + r() * 480}" r="${2 + r() * 6}" fill="${accent}" opacity="${0.2 + r() * 0.5}"/>`;
    return svg(`<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${mid}" stop-opacity=".6"/></linearGradient></defs>
      <rect width="512" height="768" fill="url(#b)"/>${confetti}${petals}<circle cx="${cx}" cy="${cy}" r="30" fill="${accent}"/>`);
  },
  arch: ([bg, mid, accent, ink], r) => {
    let contours = "";
    for (let i = 0; i < 9; i += 1) {
      let d = `M-20 ${300 + i * 52}`;
      for (let x = 0; x <= 540; x += 90) d += ` Q ${x + 45} ${300 + i * 52 + (r() - 0.5) * 40} ${x + 90} ${300 + i * 52 + (r() - 0.5) * 20}`;
      contours += `<path d="${d}" fill="none" stroke="${mid}" stroke-width="1" opacity=".35"/>`;
    }
    return svg(`<rect width="512" height="768" fill="${bg}"/>${contours}
      <path d="M126 720 L126 470 A130 130 0 0 1 386 470 L386 720Z" fill="${mid}"/>
      <path d="M156 720 L156 478 A100 100 0 0 1 356 478 L356 720Z" fill="none" stroke="${bg}" stroke-width="2" opacity=".7"/>
      <path d="M196 720 L196 500 A60 60 0 0 1 316 500 L316 720Z" fill="${accent}"/>
      <rect x="100" y="716" width="312" height="8" fill="${ink}"/>
      <circle cx="${256}" cy="${380 - r() * 10}" r="10" fill="${accent}"/>`);
  },
  portrait: ([bg, mid, accent, ink], r) =>
    svg(`<rect width="512" height="768" fill="${bg}"/>
      <rect x="0" y="${560 + r() * 30}" width="512" height="300" fill="${mid}" opacity=".35"/>
      <circle cx="256" cy="430" r="98" fill="${mid}"/>
      <path d="M96 768 C110 620 180 560 256 560 C332 560 402 620 416 768Z" fill="${mid}"/>
      <path d="M256 330 C300 360 312 420 300 470 C292 500 280 520 256 528" fill="none" stroke="${accent}" stroke-width="4"/>
      <circle cx="${256 + 60}" cy="${330}" r="${16 + r() * 8}" fill="${accent}"/>
      <rect x="40" y="300" width="60" height="3" fill="${ink}"/>`),
  bars: ([bg, mid, accent, ink], r) => {
    let bars = "";
    const count = 6;
    for (let i = 0; i < count; i += 1) {
      const h = 60 + i * 50 + r() * 30;
      bars += `<rect x="${52 + i * 72}" y="${700 - h}" width="52" height="${h}" fill="${i === count - 1 ? accent : mid}" opacity="${i === count - 1 ? 1 : 0.35 + i * 0.1}"/>`;
    }
    return svg(`<rect width="512" height="768" fill="${bg}"/>${bars}
      <path d="M60 640 L200 560 L300 590 L452 420" fill="none" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M452 420 L420 424 M452 420 L446 452" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>
      <rect x="40" y="712" width="432" height="3" fill="${ink}"/>`);
  },
  circuit: ([bg, mid, accent], r) => {
    let traces = "";
    for (let i = 0; i < 26; i += 1) {
      const x = Math.round(r() * 10) * 48 + 16;
      const y = Math.round(r() * 9) * 48 + 300;
      const dx = (r() > 0.5 ? 1 : -1) * 48 * (1 + Math.round(r() * 2));
      const dy = 48 * Math.round(r() * 2);
      traces += `<path d="M${x} ${y} L${x + dx} ${y} L${x + dx} ${y + dy}" fill="none" stroke="${i % 4 === 0 ? accent : mid}" stroke-width="2" opacity="${i % 4 === 0 ? 1 : 0.8}"/><circle cx="${x}" cy="${y}" r="5" fill="${i % 4 === 0 ? accent : mid}"/><circle cx="${x + dx}" cy="${y + dy}" r="3" fill="${accent}"/>`;
    }
    let grid = "";
    for (let x = 16; x < 512; x += 48) grid += `<line x1="${x}" y1="280" x2="${x}" y2="768" stroke="${mid}" stroke-width=".5" opacity=".4"/>`;
    return svg(`<rect width="512" height="768" fill="${bg}"/>${grid}${traces}
      <rect x="196" y="476" width="120" height="120" rx="10" fill="${bg}" stroke="${accent}" stroke-width="3"/>
      <rect x="226" y="506" width="60" height="60" rx="4" fill="${accent}"/>`);
  },
  calm: ([bg, mid, accent], r) =>
    svg(`<rect width="512" height="768" fill="${bg}"/>
      <circle cx="256" cy="${500 + r() * 20}" r="${120 + r() * 30}" fill="${mid}" opacity=".75"/>
      <rect x="0" y="560" width="512" height="208" fill="${bg}"/>
      <line x1="60" y1="560" x2="452" y2="560" stroke="${accent}" stroke-width="2"/>
      <line x1="150" y1="590" x2="362" y2="590" stroke="${accent}" stroke-width="1" opacity=".5"/>
      <line x1="210" y1="614" x2="302" y2="614" stroke="${accent}" stroke-width="1" opacity=".3"/>`),
  playful: ([bg, mid, accent, ink], r) => {
    let stars = "";
    for (let i = 0; i < 9; i += 1) {
      const x = 40 + r() * 432;
      const y = 300 + r() * 160;
      const s = 6 + r() * 8;
      stars += `<path d="M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3}Z" fill="${accent}"/>`;
    }
    const cx = 256 + (r() - 0.5) * 60;
    return svg(`<rect width="512" height="768" fill="${bg}"/>${stars}
      <ellipse cx="256" cy="720" rx="320" ry="90" fill="${mid}" opacity=".55"/>
      <circle cx="${cx}" cy="560" r="110" fill="${mid}"/>
      <circle cx="${cx - 70}" cy="470" r="34" fill="${mid}"/><circle cx="${cx + 70}" cy="470" r="34" fill="${mid}"/>
      <circle cx="${cx - 36}" cy="545" r="12" fill="${ink}"/><circle cx="${cx + 36}" cy="545" r="12" fill="${ink}"/>
      <circle cx="${cx - 32}" cy="541" r="4" fill="#fff"/><circle cx="${cx + 40}" cy="541" r="4" fill="#fff"/>
      <path d="M${cx - 30} 590 Q${cx} 620 ${cx + 30} 590" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="${cx - 64}" cy="585" r="14" fill="${accent}" opacity=".6"/><circle cx="${cx + 64}" cy="585" r="14" fill="${accent}" opacity=".6"/>`);
  },
};

/* Typography treatment per style. */
const typeStyle = {
  horizon: { family: "Playfair", weight: 700, size: 50, align: "left", top: 70, case: "none" },
  grid: { family: "InterV", weight: 800, size: 54, align: "left", top: 64, case: "none", tracking: -1.5 },
  orbit: { family: "InterV", weight: 300, size: 40, align: "left", top: 64, case: "uppercase", tracking: 6 },
  crest: { family: "Playfair", weight: 700, size: 46, align: "center", top: 86, case: "uppercase", tracking: 3 },
  noir: { family: "Playfair", weight: 400, size: 50, align: "left", top: 72, case: "none", italic: true },
  bloom: { family: "Playfair", weight: 400, size: 52, align: "center", top: 80, case: "none", italic: true },
  arch: { family: "Playfair", weight: 700, size: 44, align: "center", top: 74, case: "uppercase", tracking: 2 },
  portrait: { family: "InterV", weight: 700, size: 46, align: "left", top: 64, case: "uppercase", tracking: 0 },
  bars: { family: "InterV", weight: 800, size: 52, align: "left", top: 62, case: "none", tracking: -1 },
  circuit: { family: "JetBrains Mono", weight: 700, size: 40, align: "left", top: 66, case: "none", tracking: -1 },
  calm: { family: "Playfair", weight: 400, size: 46, align: "center", top: 96, case: "none" },
  playful: { family: "InterV", weight: 900, size: 52, align: "center", top: 62, case: "none", tracking: -1 },
};

const inkFor = (palette, style) => {
  const [bg, , , ink] = palette;
  if (["orbit", "crest", "noir"].includes(style)) return palette[3];
  return luminance(bg) < 0.4 ? palette[3] : ink;
};

const coverHtml = (book, palette) => {
  const r = seeded(hash(book.id));
  const t = typeStyle[book.coverStyle];
  const ink = inkFor(palette, book.coverStyle);
  const accent = palette[2];
  return `<div id="root" style="position:relative;width:${COVER_W}px;height:${COVER_H}px;overflow:hidden">
    ${art[book.coverStyle](palette, r)}
    <div style="position:absolute;left:44px;right:44px;top:${t.top}px;text-align:${t.align};color:${ink}">
      <div style="font:600 13px InterV;letter-spacing:4px;text-transform:uppercase;opacity:.75;margin-bottom:22px">${escapeHtml(book.author)}</div>
      <div style="font-family:'${t.family}';font-weight:${t.weight};font-style:${t.italic ? "italic" : "normal"};font-size:${t.size}px;line-height:1.04;letter-spacing:${t.tracking ?? 0}px;text-transform:${t.case}">${escapeHtml(book.title)}</div>
    </div>
    <div style="position:absolute;left:0;right:0;bottom:22px;text-align:center;font:600 10px InterV;letter-spacing:5px;color:${luminance(palette[0]) < 0.4 || book.coverStyle === "playful" || book.coverStyle === "portrait" ? palette[3] : accent};opacity:.8">SHAMIM&rsquo;S BOOKSCAPE</div>
    <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.22) 0,rgba(255,255,255,.12) 6px,rgba(0,0,0,0) 18px)"></div>
  </div>`;
};

const spineHtml = (book, palette, width) => {
  const bg = book.spineColor;
  const ink = luminance(bg) < 0.5 ? "#F7F5F0" : "#1E1E1E";
  const accent = palette[2] === bg ? palette[3] : palette[2];
  const fontSize = Math.max(14, Math.min(26, width * 0.3));
  return `<div id="root" style="position:relative;width:${width}px;height:${COVER_H}px;background:${bg};overflow:hidden">
    <div style="position:absolute;left:0;right:0;top:26px;height:5px;background:${accent}"></div>
    <div style="position:absolute;left:0;right:0;top:36px;height:2px;background:${accent};opacity:.6"></div>
    <div style="position:absolute;left:50%;top:70px;width:560px;height:${width}px;transform-origin:0 0;transform:rotate(90deg) translate(0,-50%);display:flex;align-items:center;gap:18px;color:${ink};white-space:nowrap">
      <span style="font:700 ${fontSize}px Playfair;letter-spacing:.5px;overflow:hidden;text-overflow:ellipsis;max-width:400px">${escapeHtml(book.title)}</span>
      <span style="font:600 ${Math.max(9, fontSize * 0.48)}px InterV;letter-spacing:2px;text-transform:uppercase;opacity:.75">${escapeHtml(book.author)}</span>
    </div>
    <div style="position:absolute;left:50%;bottom:34px;transform:translateX(-50%);width:${Math.min(28, width * 0.6)}px;height:${Math.min(28, width * 0.6)}px;border-radius:50%;border:2px solid ${ink};color:${ink};font:700 ${Math.min(14, width * 0.3)}px Playfair;display:flex;align-items:center;justify-content:center">B</div>
    <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.25),rgba(255,255,255,.08) 30%,rgba(255,255,255,0) 60%,rgba(0,0,0,.25))"></div>
  </div>`;
};

const backHtml = (book, palette) => {
  const [bg, mid, accent] = palette;
  const ink = luminance(bg) < 0.4 ? palette[3] : "#1E1E1E";
  const r = seeded(hash(book.id) + 3);
  let barcode = "";
  for (let x = 0; x < 120; x += 2 + Math.round(r() * 2)) barcode += `<rect x="${x}" y="0" width="${1 + Math.round(r() * 2)}" height="54" fill="#111"/>`;
  return `<div id="root" style="position:relative;width:${COVER_W}px;height:${COVER_H}px;background:${bg};overflow:hidden;color:${ink}">
    <div style="position:absolute;left:0;right:0;top:0;height:10px;background:${mid}"></div>
    <div style="position:absolute;left:52px;right:52px;top:96px">
      <div style="font:600 12px InterV;letter-spacing:4px;text-transform:uppercase;color:${accent};margin-bottom:18px">${escapeHtml(book.category.replace("-", " "))}</div>
      <div style="font:italic 400 30px/1.35 Playfair;margin-bottom:28px">“${escapeHtml(book.description)}”</div>
      <div style="width:48px;height:2px;background:${accent};margin-bottom:22px"></div>
      <div style="font:400 15px/1.7 InterV;opacity:.82">${escapeHtml(book.author)} writes with rare warmth and precision. A ${book.pages}-page edition from the Shamim&rsquo;s BookScape collection, first published in ${book.publicationYear}.</div>
    </div>
    <div style="position:absolute;left:52px;bottom:52px;font:italic 700 22px Playfair">Shamim&rsquo;s BookScape</div>
    <div style="position:absolute;left:52px;bottom:34px;font:500 9px InterV;letter-spacing:1.5px;opacity:.7">EXPERIENCE THE WORLD OF BOOKS</div>
    <div style="position:absolute;right:52px;bottom:40px;background:#fff;padding:8px 10px 6px">
      <svg width="120" height="54">${barcode}</svg>
      <div style="font:600 10px InterV;color:#111;text-align:center;letter-spacing:2px">$${book.price.toFixed(2)}</div>
    </div>
  </div>`;
};

/* ---------- render ---------- */
const outDir = (kind) => {
  const path = join(root, "public/books", kind);
  mkdirSync(path, { recursive: true });
  return path;
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
await page.setContent(`<html><head><style>${fontFaces} html,body{margin:0;background:#000}</style></head><body><div id="host"></div></body></html>`);
await page.evaluate(() => document.fonts.ready);

const render = async (html, file) => {
  await page.evaluate((markup) => {
    document.getElementById("host").innerHTML = markup;
  }, html);
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#root").screenshot({ path: file, type: "jpeg", quality: 82 });
};

for (const book of books) {
  const palette = paletteForBook(book);
  const spineWidth = Math.max(36, Math.round((COVER_H * book.dimensions.depth) / book.dimensions.height));
  await render(coverHtml(book, palette), join(outDir("covers"), `${book.id}.jpg`));
  await render(spineHtml(book, palette, spineWidth), join(outDir("spines"), `${book.id}.jpg`));
  await render(backHtml(book, palette), join(outDir("backs"), `${book.id}.jpg`));
  process.stdout.write(".");
}
await browser.close();
console.log(`\nGenerated artwork for ${books.length} books.`);
