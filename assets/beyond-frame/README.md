# 35mm — Utenfor rammen

This original scene was authored in the live Blender 5.2.1 instance through Blender MCP at `127.0.0.1:9876` and rendered with EEVEE. The existing `Scene` and `35mm - Threshold production study` were preserved; the new scene is `35mm / Beyond the Frame / Night freight`.

The film has a real travelling camera, a procedurally rigged coated performer, an industrial freight lift, distant architectural levels, wet-surface reflections, lights and participating atmosphere. The performer is CGI. No live-action plate, actor photography or client film was supplied or implied.

## Asset contract

- `public/media/beyond-frame/film.mp4`: 1440 × 810, 144 frames, 24 fps, 6 seconds, H.264 with every frame intra-coded for scroll seeking; silent.
- `poster.webp`, `mid.webp`, `end.webp`: matching full-resolution frames 1, 72 and 144, with embedded origin metadata.
- `manifest.json`: media dimensions, duration, frame count and browser paths.
- `provenance.json`: origin, creative brief, scene contents, renderer and file sizes. A source copy also lives here.

## Composition

The figure starts at approximately 62.6% of the frame width and walks to 26.4%, crossing the website's former left frame boundary. Its projected height grows from 10.9% to 20.6%. The camera stays at human height, approximately 1.75–1.8 m, while travelling forwards and left. Frame 144 is the composed resting view.

## Reproduction

The saved `.blend` contains the final scene and render settings. The sequential authoring scripts are `create-world.py`, `refine-world.py` and `final-direction.py`; these were executed through MCP. `render-film.py` renders the saved scene in a background Blender process, and `package-film.mjs` encodes browser assets and embeds origin metadata. The final PNG sequence remains under `frames/` as source material and is not served by the website.

This is a deliberately authored CGI showcase, not the final live-action + VFX production described by the concept. A future filmed performer plate could replace the procedural performer while retaining the scene, camera and composition.
