/**
 * THE SUNDAY WIRE — 29 November 2026, square edition.
 *
 * Build-time script for the make.fun bounty
 * "Sum up 29 November's world news in one image"
 * (https://make.fun/bounty/news-image-20261129).
 *
 * Builds one SVG (1024 x 1024) from the 16 verified stories below
 * (see STORIES.md for sources) and renders it to entry.png with sharp.
 * Deterministic: no randomness, no current time, no network.
 * The graded program is main.ts, which only copies entry.png.
 *
 * Usage (build-time only, sharp required):
 *   NODE_PATH=../news-image-20261125/node_modules node build-image.mjs
 * Output: entry.png (1024 x 1024, PNG, <= 1 MiB)
 */
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const W = 1024;
const H = 1024;
const MARGIN = 32;
const PAPER = "#FBF6E9";
const INK = "#1B1B1B";
const MUTED = "#5B564A";
const RULE = "#1B1B1B";
const CARD_BG = "#FFFFFF";
const CARD_BORDER = "#D9D0BE";
const RED = "#B91C1C";

const TAG_COLORS = {
  "U.S.": "#1D4ED8",
  WORLD: "#0F766E",
  MARKETS: "#166534",
  CULTURE: "#7C3AED",
};

const SANS = "DejaVu Sans, sans-serif";
const SERIF = "DejaVu Serif, serif";

const LEAD = {
  category: "WORLD",
  tag: "SPAIN VOTES",
  headline: "Spain Votes as Far Right Eyes Power",
  summary:
    "Spaniards vote in a snap election that could hand power to the conservative PP and bring far-right Vox into government for the first time since Franco; polls put PP ~32%, PSOE ~31%, Vox ~17%.",
};

const CARDS = [
  {
    category: "WORLD",
    headline: "Afghan School Blast Toll Confirmed",
    summary:
      "Ten killed and 110 hurt, most of them children, in a blast near a school in Kunar; depot probed.",
  },
  {
    category: "WORLD",
    headline: "US Intercepts Another Blockade Ship",
    summary:
      "US forces intercept another vessel trying to cross the Iran blockade as a tanker burns in Hormuz after a mine strike.",
  },
  {
    category: "WORLD",
    headline: "Russia Downs 1,200+ Drones Overnight",
    summary:
      "Russia says it downed more than 1,200 Ukrainian drones overnight as Moscow airports shut; at least 10 killed across Ukraine.",
  },
  {
    category: "WORLD",
    headline: "Taiwan Opposition Holds Taipei",
    summary:
      "The KMT keeps Taipei as Chiang Wan-an is re-elected mayor; the ruling DPP admits defeat in the capital's race.",
  },
  {
    category: "WORLD",
    headline: "MSF Condemns Gaza Strike Killing Two",
    summary:
      "Doctors Without Borders denounces an Israeli strike that killed two of its Gaza clinic staff; Israel calls them Hamas men.",
  },
  {
    category: "WORLD",
    headline: "Kenya Cult Leader Convicted",
    summary:
      "Paul Mackenzie is convicted of manslaughter of more than 100 followers told to starve to join Jesus in Shakahola.",
  },
  {
    category: "MARKETS",
    headline: "Gold Surges as Bitcoin Slips Below $60K",
    summary:
      "Gold nears $3,670 and silver jumps ~8% in a flight to hard assets as Bitcoin falls below $60,000 on record ETF outflows.",
  },
  {
    category: "U.S.",
    headline: "Thanksgiving Return: Record Travel Day",
    summary:
      "Sunday is set to be the busiest US air-travel day on record as millions head home; fresh storms threaten the return.",
  },
  {
    category: "WORLD",
    headline: "Kamchatka Hit by 6.7 Earthquake",
    summary:
      "A magnitude 6.7 earthquake strikes near Yelizovo on Russia's Kamchatka Peninsula in the far east.",
  },
];

const ALSO = [
  { category: "WORLD", headline: "Italy bans face coverings in schools" },
  { category: "WORLD", headline: "Japan births rise first time in 11 years" },
  { category: "MARKETS", headline: "OPEC+ meets as Brent holds near $95" },
  { category: "WORLD", headline: "Turkey shuts pro-opposition TV channel" },
  { category: "U.S.", headline: "Ohio State routs Michigan 45-0" },
  { category: "CULTURE", headline: "First hippo born at Longleat in 40 years" },
];

function escapeXml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Greedy word wrap using an estimated average character width. */
function wrapText(text, widthPx, fontSize, bold) {
  const charW = fontSize * (bold ? 0.6 : 0.55);
  const maxChars = Math.max(8, Math.floor(widthPx / charW));
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? cur + " " + w : w;
    if (next.length <= maxChars) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Wrap to at most maxLines lines, truncating the last line with an ellipsis. */
function fitLines(text, widthPx, fontSize, bold, maxLines) {
  const lines = wrapText(text, widthPx, fontSize, bold);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  const charW = fontSize * (bold ? 0.6 : 0.55);
  const maxChars = Math.max(8, Math.floor(widthPx / charW));
  let last = kept[maxLines - 1];
  while (last.length > maxChars - 1)
    last = last.slice(0, last.lastIndexOf(" ") > 0 ? last.lastIndexOf(" ") : maxChars - 1);
  kept[maxLines - 1] = last + "…";
  return kept;
}

function textLines(lines, x, y, fontSize, lineHeight, fill, bold, fontFamily) {
  return lines
    .map(
      (line, i) =>
        `<text x="${x}" y="${y + i * lineHeight}" font-family="${fontFamily}" font-size="${fontSize}" ${
          bold ? 'font-weight="bold"' : ""
        } fill="${fill}">${escapeXml(line)}</text>`,
    )
    .join("\n");
}

function buildSvg() {
  const parts = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
  );
  parts.push(`<rect width="${W}" height="${H}" fill="${PAPER}"/>`);

  // ---- Masthead ----
  parts.push(`<rect x="${MARGIN}" y="18" width="${W - 2 * MARGIN}" height="4" fill="${RULE}"/>`);
  parts.push(
    `<text x="${W / 2}" y="66" font-family="${SERIF}" font-size="54" font-weight="bold" text-anchor="middle" fill="${INK}">THE SUNDAY WIRE</text>`,
  );
  parts.push(
    `<text x="${MARGIN}" y="92" font-family="${SANS}" font-size="15" font-weight="bold" fill="${INK}">SUNDAY, 29 NOVEMBER 2026</text>`,
  );
  parts.push(
    `<text x="${W / 2}" y="92" font-family="${SANS}" font-size="15" font-weight="bold" text-anchor="middle" fill="${RED}">16 STORIES &#8226; ONE PAGE</text>`,
  );
  parts.push(
    `<text x="${W - MARGIN}" y="92" font-family="${SANS}" font-size="15" font-weight="bold" text-anchor="end" fill="${INK}">THE WORLD IN BRIEF</text>`,
  );
  parts.push(`<rect x="${MARGIN}" y="102" width="${W - 2 * MARGIN}" height="2" fill="${RULE}"/>`);

  // ---- Lead story ----
  const leadX = MARGIN;
  const leadY = 114;
  const leadW = W - 2 * MARGIN;
  const leadH = 158;
  parts.push(`<rect x="${leadX}" y="${leadY}" width="${leadW}" height="${leadH}" fill="${CARD_BG}" stroke="${CARD_BORDER}" stroke-width="1"/>`);
  parts.push(`<rect x="${leadX}" y="${leadY}" width="10" height="${leadH}" fill="${RED}"/>`);
  parts.push(
    `<text x="${leadX + 28}" y="${leadY + 24}" font-family="${SANS}" font-size="13" font-weight="bold" fill="${RED}">${LEAD.tag} &#8226; ${LEAD.category}</text>`,
  );
  const leadHead = fitLines(LEAD.headline, leadW - 56, 30, true, 1);
  parts.push(textLines(leadHead, leadX + 28, leadY + 62, 30, 36, INK, true, SERIF));
  const leadSum = fitLines(LEAD.summary, leadW - 56, 14, false, 2);
  parts.push(textLines(leadSum, leadX + 28, leadY + 96, 14, 18, INK, false, SANS));

  // ---- Grid: 9 cards, 3 columns x 3 rows ----
  const cols = 3;
  const gap = 10;
  const gridX = MARGIN;
  const gridY = 286;
  const gridW = W - 2 * MARGIN;
  const colW = (gridW - (cols - 1) * gap) / cols;
  const cardH = 158;
  const rowH = cardH + gap;

  CARDS.forEach((story, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = gridX + col * (colW + gap);
    const y = gridY + row * rowH;
    const innerX = x + 12;
    const innerW = colW - 24;
    parts.push(
      `<rect x="${x}" y="${y}" width="${colW}" height="${cardH}" fill="${CARD_BG}" stroke="${CARD_BORDER}" stroke-width="1"/>`,
    );
    parts.push(
      `<text x="${innerX}" y="${y + 18}" font-family="${SANS}" font-size="10.5" font-weight="bold" fill="${TAG_COLORS[story.category]}">${story.category}</text>`,
    );
    const head = fitLines(story.headline, innerW, 15, true, 2);
    parts.push(textLines(head, innerX, y + 42, 15, 18, INK, true, SANS));
    const sumY = y + 42 + (head.length - 1) * 18 + 20;
    const sum = fitLines(story.summary, innerW, 11.5, false, 3);
    parts.push(textLines(sum, innerX, sumY, 11.5, 14, MUTED, false, SANS));
  });

  // ---- Also in the news: 6 headlines, 2 columns x 3 rows ----
  const alsoY = 812;
  parts.push(
    `<text x="${MARGIN}" y="${alsoY}" font-family="${SANS}" font-size="15" font-weight="bold" fill="${RED}">ALSO IN THE NEWS</text>`,
  );
  parts.push(`<rect x="${MARGIN}" y="${alsoY + 8}" width="${W - 2 * MARGIN}" height="1.5" fill="${RULE}"/>`);
  const alsoColW = (W - 2 * MARGIN - 24) / 2;
  ALSO.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = MARGIN + col * (alsoColW + 24);
    const y = alsoY + 36 + row * 34;
    const head = fitLines(item.headline, alsoColW - 90, 13.5, true, 1)[0];
    // One text element with two tspans: the headline starts exactly where
    // the tag ends, so the bullet can never overlap the first letter.
    parts.push(
      `<text x="${x}" y="${y}" font-family="${SANS}" font-size="13.5" font-weight="bold"><tspan fill="${TAG_COLORS[item.category]}">${escapeXml(item.category)} &#8226; </tspan><tspan fill="${INK}">${escapeXml(head)}</tspan></text>`,
    );
  });

  // ---- Footer ----
  parts.push(`<rect x="${MARGIN}" y="950" width="${W - 2 * MARGIN}" height="1.5" fill="${RULE}"/>`);
  parts.push(
    `<text x="${W / 2}" y="984" font-family="${SANS}" font-size="12.5" text-anchor="middle" fill="${MUTED}">Compiled from verified news reports &#8226; Sunday, 29 November 2026 &#8226; The Sunday Wire</text>`,
  );
  parts.push("</svg>");
  return parts.join("\n");
}

async function main() {
  const svg = buildSvg();
  const outPath = path.join(__dirname, "entry.png");
  const info = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(outPath);
  const size = fs.statSync(outPath).size;
  console.log(
    `Wrote ${outPath}: ${info.width}x${info.height}, ${size} bytes (${(size / 1024).toFixed(1)} KB), ${1 + CARDS.length + ALSO.length} stories`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
