import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import sharp from 'sharp';
const root = process.cwd();
const source = path.join(root, 'assets/beyond-frame');
const output = path.join(root, 'public/media/beyond-frame');
const ffmpeg = 'C:/Users/rasul/AppData/Local/Programs/Python/Python313/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe';
await fs.mkdir(output, { recursive: true });
const provenance = JSON.parse(await fs.readFile(path.join(source, 'provenance.json'), 'utf8'));
const render = JSON.parse(await fs.readFile(path.join(source, 'render-result.json'), 'utf8'));
provenance.objects = 258;
provenance.resolution = [1440, 810];
provenance.durationSeconds = 6;
provenance.layers = ['Procedural architecture', 'Rigged coated performer', 'Ray-traced wet-surface reflections', 'Participating atmosphere', 'Animated travelling camera'];
provenance.sourceScripts = ['create-world.py', 'refine-world.py', 'final-direction.py', 'render-film.py', 'package-film.mjs'];
provenance.render = render;
provenance.animation = { performerScreenX: [0.626, 0.264], performerHeight: [0.109, 0.206], cameraHeightMetres: [1.75, 1.8], frames: 144, fps: 24 };
const description = `${provenance.title}. ${provenance.kind}. ${provenance.creative_prompt} ${provenance.performer} Created in Blender 5.2.1 via MCP at 127.0.0.1:9876.`;
for (const [frame, name] of [[1, 'poster.webp'], [72, 'mid.webp'], [144, 'end.webp']]) {
  await sharp(path.join(source, 'frames', `f${String(frame).padStart(4, '0')}.png`))
    .withExifMerge({ IFD0: { ImageDescription: description, Software: 'Blender 5.2.1 / EEVEE / 35mm', Artist: '35mm original CGI study' } })
    .webp({ quality: 90, effort: 5 }).toFile(path.join(output, name));
}
const args = ['-y', '-framerate', '24', '-i', path.join(source, 'frames/f%04d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-g', '1', '-keyint_min', '1', '-sc_threshold', '0', '-movflags', '+faststart', '-an', '-metadata', `title=${provenance.title}`, '-metadata', `comment=${description}`, path.join(output, 'film.mp4')];
const result = spawnSync(ffmpeg, args, { encoding: 'utf8', windowsHide: true, maxBuffer: 5 * 1024 * 1024 });
if (result.status !== 0) throw new Error(result.stderr);
const files = {};
for (const name of ['film.mp4', 'poster.webp', 'mid.webp', 'end.webp']) files[name] = { bytes: (await fs.stat(path.join(output, name))).size };
provenance.files = files;
await fs.writeFile(path.join(source, 'provenance.json'), JSON.stringify(provenance, null, 2) + '\n');
await fs.writeFile(path.join(output, 'provenance.json'), JSON.stringify(provenance, null, 2) + '\n');
await fs.writeFile(path.join(output, 'manifest.json'), JSON.stringify({ width: 1440, height: 810, duration: 6, fps: 24, frameCount: 144, codec: 'h264', allIntra: true, video: '/media/beyond-frame/film.mp4', poster: '/media/beyond-frame/poster.webp', end: '/media/beyond-frame/end.webp', provenance: '/media/beyond-frame/provenance.json' }, null, 2) + '\n');
console.log(JSON.stringify({ complete: true, files }, null, 2));
