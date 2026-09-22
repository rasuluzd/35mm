import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '../..');
const provenance = JSON.parse(await fs.readFile(new URL('./generated-provenance.json', import.meta.url), 'utf8'));
for (const asset of provenance.assets) {
  const file = path.join(root, 'public/media/section-demos', asset.path);
  const target = file + '.metadata.tmp';
  await sharp(file).withExifMerge({ IFD0: { ImageDescription: asset.prompt, Software: 'OpenAI image_gen; 35mm concept study', Artist: 'Generated concept visual, not client work' } }).toFile(target);
  await fs.rename(target, file);
}
await fs.writeFile(path.join(root, 'public/media/section-demos/generated-provenance.json'), JSON.stringify(provenance, null, 2));
console.log('Four generated study assets contain their original prompts.');

const blender = JSON.parse(await fs.readFile(new URL('./blender-provenance.json', import.meta.url), 'utf8'));
for (const [name, description] of Object.entries(blender.passes)) {
  const file = path.join(root, 'public/media/section-demos', name);
  const target = file + '.metadata.tmp';
  await sharp(file).withExifMerge({ IFD0: {
    ImageDescription: `${blender.title}. ${description} ${blender.compositingNote}`,
    Software: blender.createdWith,
    Artist: 'Original 35mm concept study; source in assets/section-demos/35mm-threshold-study.blend',
  } }).toFile(target);
  await fs.rename(target, file);
}
await fs.writeFile(path.join(root, 'public/media/section-demos/blender-provenance.json'), JSON.stringify(blender, null, 2));
console.log('Four Blender study passes contain their authorship and compositing provenance.');
