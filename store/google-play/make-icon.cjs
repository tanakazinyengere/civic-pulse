// Civic Pulse icon set: one mark (a location pin holding three neighbours, with a pulse ripple at its tip).
// Outputs next to this file: icon-1024.png (full bleed), icon-512.png (Play), icon-foreground.png (transparent, for the Android adaptive icon),
// icon-background.png (gradient), feature-graphic.png (1024x500), icon-source.svg.
//   node make-icon.cjs
const fs = require("fs"), path = require("path");
const sharp = require("C:/Users/User/projects/_duo/offlineplay/node_modules/sharp");
const out = (f) => path.join(__dirname, f);

const NAVY = "#0A2358", BLUE = "#1763D6", CYAN = "#22D3EE", AMBER = "#FFB020";

// The mark alone, on a 1024 canvas, kept inside the 66% adaptive-icon safe zone.
const mark = `
  <defs>
    <linearGradient id="pin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCEBFF"/></linearGradient>
    <clipPath id="head"><circle cx="512" cy="436" r="142"/></clipPath>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="26" stdDeviation="26" flood-color="#04112E" flood-opacity="0.45"/></filter>
  </defs>
  <!-- pulse ripples under the tip -->
  <ellipse cx="512" cy="786" rx="196" ry="52" fill="none" stroke="#7DD3FC" stroke-width="10" opacity="0.55"/>
  <ellipse cx="512" cy="786" rx="122" ry="33" fill="none" stroke="${AMBER}" stroke-width="16" opacity="0.95"/>
  <!-- pin -->
  <path filter="url(#soft)" fill="url(#pin)" d="M512 790C512 790 306 584 306 436a206 206 0 1 1 412 0C718 584 512 790 512 790Z"/>
  <circle cx="512" cy="436" r="142" fill="${NAVY}"/>
  <g clip-path="url(#head)">
    <!-- two neighbours behind -->
    <circle cx="420" cy="410" r="29" fill="${CYAN}"/>
    <path fill="${CYAN}" d="M352 640V562a68 74 0 0 1 136 0V640Z"/>
    <circle cx="604" cy="410" r="29" fill="${CYAN}"/>
    <path fill="${CYAN}" d="M536 640V562a68 74 0 0 1 136 0V640Z"/>
    <!-- one in front -->
    <circle cx="512" cy="386" r="40" fill="#FFFFFF"/>
    <path fill="#FFFFFF" d="M424 660V546a88 92 0 0 1 176 0V660Z"/>
  </g>`;

const bgDefs = `<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${NAVY}"/><stop offset="1" stop-color="${BLUE}"/></linearGradient>
  <radialGradient id="glow" cx="78%" cy="14%" r="62%"><stop offset="0" stop-color="${CYAN}" stop-opacity="0.38"/><stop offset="1" stop-color="${CYAN}" stop-opacity="0"/></radialGradient>
</defs>`;
const background = `${bgDefs}<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="1024" fill="url(#glow)"/>`;
const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${inner}</svg>`;

(async () => {
  fs.writeFileSync(out("icon-source.svg"), svg(background + mark));
  await sharp(Buffer.from(svg(background + mark))).png().toFile(out("icon-1024.png"));
  await sharp(Buffer.from(svg(background + mark))).resize(512, 512).png().toFile(out("icon-512.png"));
  await sharp(Buffer.from(svg(mark))).png().toFile(out("icon-foreground.png"));
  await sharp(Buffer.from(svg(background))).png().toFile(out("icon-background.png"));

  // Feature graphic: the same gradient, the mark on the right, name and tagline on the left.
  const small = await sharp(Buffer.from(svg(mark))).resize(430, 430).png().toBuffer();
  const fg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${NAVY}"/><stop offset="1" stop-color="${BLUE}"/></linearGradient>
      <radialGradient id="glow" cx="80%" cy="20%" r="60%"><stop offset="0" stop-color="${CYAN}" stop-opacity="0.38"/><stop offset="1" stop-color="${CYAN}" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1024" height="500" fill="url(#bg)"/><rect width="1024" height="500" fill="url(#glow)"/>
    <text x="72" y="238" font-family="Segoe UI, Arial, sans-serif" font-size="92" font-weight="700" fill="#FFFFFF" letter-spacing="-2">Civic Pulse</text>
    <text x="75" y="306" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="500" fill="#CFE2FF">Report it. Track it. Get it fixed.</text>
    <rect x="75" y="352" width="120" height="8" rx="4" fill="${AMBER}"/>
  </svg>`;
  await sharp(Buffer.from(fg)).composite([{ input: small, left: 540, top: 36 }]).png().toFile(out("feature-graphic.png"));
  console.log("icon set written");
})();
