// Link-preview pictures: one 1200 × 630 JPEG per film in public/media/social/<id>.jpg.
// next/og cannot draw WebP, and the posters are WebP, so the film previews are cut here once.
// The picture is the film's poster, or its editorial still where the opening frame is dark (src/lib/selected-stills.ts).
// Run: node scripts/social-images.mjs
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { originalFilms } from "../src/lib/original-films.ts";
import { selectedStillFor } from "../src/lib/selected-stills.ts";

const out = new URL("../public/media/social/", import.meta.url);
mkdirSync(out, { recursive: true });
for (const film of originalFilms) {
  const source = new URL(`../public${selectedStillFor(film.id, film.media.poster)}`, import.meta.url);
  const target = new URL(`${film.id}.jpg`, out);
  const info = await sharp(fileURLToPath(source)).resize(1200, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 82, mozjpeg: true }).toFile(fileURLToPath(target));
  console.log(`${film.id}.jpg`, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
