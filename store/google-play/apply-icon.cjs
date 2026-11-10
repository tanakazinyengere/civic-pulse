// Applies the icon set made by make-icon.cjs to the app: Android launcher icons (legacy, round, adaptive) and the web icons.
//   node apply-icon.cjs     (run make-icon.cjs first). A new Android build is needed for the launcher icon to change on devices.
const fs = require("fs"), path = require("path");
const sharp = require("C:/Users/User/projects/_duo/offlineplay/node_modules/sharp");
const here = __dirname;
const root = path.resolve(here, "../..");
const full = path.join(here, "icon-1024.png"), fg = path.join(here, "icon-foreground.png"), bg = path.join(here, "icon-background.png");

(async () => {
  const res = path.join(root, "android/app/src/main/res");
  const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, k] of Object.entries(dens)) {
    const dir = path.join(res, `mipmap-${d}`);
    const size = Math.round(48 * k), big = Math.round(108 * k);
    const square = await sharp(full).resize(size, size).png().toBuffer();
    fs.writeFileSync(path.join(dir, "ic_launcher.png"), square);
    const mask = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}"/></svg>`);
    fs.writeFileSync(path.join(dir, "ic_launcher_round.png"), await sharp(square).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer());
    fs.writeFileSync(path.join(dir, "ic_launcher_foreground.png"), await sharp(fg).resize(big, big).png().toBuffer());
    fs.writeFileSync(path.join(dir, "ic_launcher_background.png"), await sharp(bg).resize(big, big).png().toBuffer());
  }
  const adaptive = `<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@mipmap/ic_launcher_background"/>\n    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>`;
  for (const f of ["ic_launcher.xml", "ic_launcher_round.xml"]) {
    const p = path.join(res, "mipmap-anydpi-v26", f);
    if (fs.existsSync(p)) fs.writeFileSync(p, adaptive);
  }
  const icons = path.join(root, "public/icons");
  fs.mkdirSync(icons, { recursive: true });
  for (const [name, size] of [["icon-192.png", 192], ["icon-512.png", 512], ["apple-touch-icon.png", 180]]) {
    await sharp(full).resize(size, size).png().toFile(path.join(icons, name));
  }
  console.log("android launcher icons and public/icons updated");
})();
