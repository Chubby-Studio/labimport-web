// Puts a capture of the app inside the picture of a real device and saves it for the web:
//   node tools/frames.mjs <capture.png> <device> <name>, with the language in the name: es/report
// The pictures of the devices are not in the repository. FRAMES is the folder that has them, with
// the names of the Apple Frames shortcut.
import { join } from "node:path";
import sharp from "sharp";

const DEVICES = {
  iphone: { frame: "iPhone 18 Pro Portrait Glacier", mask: "iPhone 18 Pro Portrait_mask", x: 56, y: 48, width: 900 },
  "duo-open": { frame: "iPhone Duo Inner Landscape Night Sky", mask: "iPhone Duo Inner Landscape_mask", x: 66, y: 66, width: 2000 },
  "duo-closed": { frame: "iPhone Duo Outer Portrait Night Sky", mask: "iPhone Duo Outer Portrait_mask", x: 77, y: 56, width: 1000 },
};

const [capture, device, name] = process.argv.slice(2);
const folder = process.env.FRAMES;
if (!DEVICES[device] || !name || !folder) throw new Error(`Usage: FRAMES=<folder> node tools/frames.mjs <capture.png> <${Object.keys(DEVICES).join("|")}> <name>`);

const { frame, mask, x, y, width } = DEVICES[device];
const picture = join(folder, `${frame}.png`);
const outline = join(folder, `${mask}.png`);
const screen = await sharp(outline).metadata();
const alpha = await sharp(outline).flatten({ background: "#000000" }).extractChannel(0).raw({ depth: "uchar" }).toBuffer();
const filled = await sharp(capture)
  .resize(screen.width, screen.height, { fit: "cover", position: "top" })
  .flatten({ background: "#ffffff" })
  .toBuffer();
const cut = await sharp(filled)
  .joinChannel(alpha, { raw: { width: screen.width, height: screen.height, channels: 1 } })
  .png()
  .toBuffer();
const { width: w, height: h } = await sharp(picture).metadata();
const whole = await sharp({ create: { width: w, height: h, channels: 4, background: "#00000000" } })
  .composite([{ input: cut, left: x, top: y }, { input: picture }])
  .png()
  .toBuffer();
const saved = await sharp(whole).resize(width).webp({ quality: 88 }).toFile(`public/assets/app/${name}.webp`);
console.log(name, saved.width, saved.height, Math.round(saved.size / 1024) + " KB");
