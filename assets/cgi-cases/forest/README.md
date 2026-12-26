# The forest

Eleven old television sets piled on and round a table in a pine forest at night, each with one of our films on, and what a film crew has left beside them. Filmed with a 10 mm lens. These come out of the same scene:

| Camera | Frames | What |
|---|---|---|
| `standing` | 401–760 | wide (64:27): the camera stands still and moves only as somebody's eyes do; fifteen seconds that end where they start |
| `standing reel` | 401–760 | the same, upright (9:16), from further back, so the whole pile is in the picture |
| `hanging set` | 201–320 | 50 mm, close to the set in the rope while it goes through the channels; a five second loop |
| `one take`, `one take reel` | 1–120 | the camera goes up to the pile and into the largest screen, which is black from frame 101. Still in the scene, but not used |

## From nothing to a film

Blender 5.3 with an OptiX card, ffmpeg on the PATH, Python with numpy, Pillow and OpenCV. Run everything from this folder.

1. Fetch the models and textures from [Poly Haven](https://polyhaven.com) (CC0). They land in `models/`, about 2.4 GB, and are checked against the site's own checksums:

   ```
   python fetch.py m:Lantern_01:2k m:dead_tree_trunk:2k m:dead_tree_trunk_02:2k m:dry_branches_medium_01:2k m:fern_02:2k m:moss_01:2k m:portable_generator:2k m:rock_moss_set_01:2k m:rock_moss_set_02:2k m:shrub_sorrel_01:2k m:vintage_suitcase:2k m:wooden_crate_01:2k m:bark_debris_01:1k m:fir_sapling:1k m:fir_tree_01:1k m:grass_medium_01:1k m:metal_jerrycan:1k m:pine_roots:1k m:pine_sapling_small:1k m:pine_tree_01:1k t:bark_brown_02:2k t:brown_leather:2k t:forrest_ground_01:2k t:forrest_ground_03:2k t:pine_bark:2k t:rough_linen:2k t:teak_veneer:2k t:weathered_planks:2k t:wood_table_worn:2k
   python sharper.py get 4k dead_tree_trunk dead_tree_trunk_02 fern_02 rock_moss_set_01 rock_moss_set_02 forrest_ground_01 forrest_ground_03 pine_bark weathered_planks wood_table_worn
   python sharper.py get 2k Lantern_01 bark_debris_01 dry_branches_medium_01 fir_sapling fir_tree_01 grass_medium_01 metal_jerrycan moss_01 pine_roots pine_sapling_small pine_tree_01 portable_generator shrub_sorrel_01 wooden_crate_01
   ```

   Then `python fetch_acg.py` with NumPy and OpenCV: photographed scratches, dust, fingerprints, runs, chipped paint and leaves from [ambientCG](https://ambientcg.com) (CC0), into `models/acg/`.

2. `python prints.py` draws the slate, the labels and the film strip into `tex/`.
3. `python cuts.py` finds every shot in the films (`cuts.json` is the result). `python screens.py`, `python screens.py zap` and `python screens.py stand` then lay what each set shows into one picture per frame in `screens/`. No set ever shows a piece of the next shot.
4. `python heap_test.py` checks that every set stands on something that carries it, and that none runs into another. `blender -b forest.blend -P crossing.py -- nature` does the same for everything in the finished scene: how far each pair would have to be moved before they no longer cut each other.
5. `blender -b --factory-startup --disable-autoexec -P scene.py -- models forest.blend` builds the scene.
6. `blender -b --factory-startup --disable-autoexec forest.blend -P render.py -- frames 180 22 exr 401-760` renders the wide film. Then `r401-760` at 160 percent and `201-320` at 100. An `r` in front of a number is the upright camera. Frames that are there already are left alone, so a stopped render goes on where it was.
7. `finish.py` turns the light into film: glow, curve, colour and grain. The number after the frames is the long side of the picture. The upright film is sharpened a little more, which makes up for the smaller render:

   ```
   python finish.py frames done/standing 401 760 2560
   LOOK='{"sharp": 0.55}' python finish.py frames done/standing-tall 401 760 2560 r
   python finish.py frames done/close 201 320 1350
   ```

8. The owner graded both films, gave them a slow move in and a snap back, and saved them as `SKOG MASTER 2.mov` and `SKOG MASTER REEL.mov`. Those edits are what the site shows.
9. On the 3D page the forest is a line drawing and a grey model first. Both are the same scene, seen from the same cameras in the seconds before the film begins, and placed as the owner's move would have shown them:

   ```
   blender -b --factory-startup --disable-autoexec forest.blend -P stages.py -- lines measured/lines 1.35 1 728-744
   blender -b --factory-startup --disable-autoexec forest.blend -P stages.py -- clay measured/clay 1 64 745-760
   blender -b --factory-startup --disable-autoexec forest.blend -P stages.py -- lines measured/lines-reel 1.35 1 r728-744
   blender -b --factory-startup --disable-autoexec forest.blend -P stages.py -- clay measured/clay-reel 1 64 r745-760
   python drawing.py lines measured/lines ../render/forest-lines
   python drawing.py clay measured/clay ../render/forest-clay
   python drawing.py lines measured/lines-reel ../render/forest-lines-reel
   python drawing.py clay measured/clay-reel ../render/forest-clay-reel
   ```

   A measured drawing takes 280 MB a picture, so draw them in turns. Then `python ../package.py forest-wide forest-made forest-reel forest` cuts everything.

`layout.npz` holds where every plant, stone and twig lies. `models/`, `tex/`, `screens/`, `frames/`, `done/`, `measured/` and the `.blend` are not in the repository.
