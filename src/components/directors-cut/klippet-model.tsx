"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useLanguage } from "../language-provider";
import { useMotion } from "../motion-provider";
import "./klippet-model.css";

/** An extrusion of the original master paths, not a replacement logo or client case. */
export function KlippetModel() {
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wake = useRef<() => void>(() => {});
  const { playing, reduced } = useMotion();
  const motion = useRef({ playing, reduced });
  const { t } = useLanguage();

  useEffect(() => {
    motion.current = { playing, reduced };
    wake.current();
  }, [playing, reduced]);

  useEffect(() => {
    const element = host.current;
    const viewport = stage.current;
    const surface = canvas.current;
    if (!element || !viewport || !surface) return;
    if (reduced) { element.dataset.mode = "fallback"; return; }
    element.dataset.mode = "interactive";

    const abort = new AbortController();
    let cancelled = false;
    let visible = false;
    let near = false;
    let started = false;
    let frame = 0;
    let render = () => {};
    let release = () => {};

    const permitted = () => visible && motion.current.playing && !document.hidden && !cancelled;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    const request = () => {
      if (!started && near && motion.current.playing && !document.hidden && !cancelled) {
        started = true; void create();
      }
      if (!permitted()) { stop(); return; }
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; render(); });
    };

    async function create() {
      try {
        const [THREE, { SVGLoader }, source] = await Promise.all([
          import("three"),
          import("three/addons/loaders/SVGLoader.js"),
          fetch("/brand/35mm.svg", { signal: abort.signal }).then(response => {
            if (!response.ok) throw new Error("Master logo unavailable");
            return response.text();
          }),
        ]);
        if (cancelled || !surface || !element || !viewport) return;

        const renderer = new THREE.WebGLRenderer({ canvas: surface, alpha: true, antialias: true, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setClearColor(0x101b1e, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 4 / 3, .1, 120);
        camera.position.set(0, 0, 49);
        const model = new THREE.Group();
        // One composed view makes the growing depth readable throughout the build.
        model.rotation.set(.16, -.36, -.035);
        scene.add(model);
        const solids = new THREE.Group();
        const drawing = new THREE.Group();
        model.add(solids, drawing);

        // Broad studio reflection panels give the bevel and extrusion their shape.
        const studio = new THREE.Scene();
        studio.background = new THREE.Color("#243739");
        const panels: InstanceType<typeof THREE.Mesh>[] = [];
        for (const [x, y, z, width, height, brightness] of [
          [-12, 10, 12, 6, 20, 4],
          [14, 3, 6, 3, 18, 3],
          [0, -10, 10, 25, 3, 1.3],
        ]) {
          const panel = new THREE.Mesh(
            new THREE.PlaneGeometry(width, height),
            new THREE.MeshBasicMaterial({ color: new THREE.Color("#dce2df").multiplyScalar(brightness), side: THREE.DoubleSide }),
          );
          panel.position.set(x, y, z);
          panel.lookAt(0, 0, 0);
          studio.add(panel); panels.push(panel);
        }
        const pmrem = new THREE.PMREMGenerator(renderer);
        const environment = pmrem.fromScene(studio, .05, .1, 100);
        scene.environment = environment.texture;
        pmrem.dispose();
        panels.forEach(panel => { panel.geometry.dispose(); (panel.material as InstanceType<typeof THREE.Material>).dispose(); });

        scene.add(new THREE.HemisphereLight("#dce2df", "#101b1e", 1.6));
        const key = new THREE.DirectionalLight("#dce2df", 3.2);
        key.position.set(-12, 18, 25); scene.add(key);
        const rim = new THREE.DirectionalLight("#b7d2dc", 2.1);
        rim.position.set(16, -2, -6); scene.add(rim);

        const face = new THREE.MeshPhysicalMaterial({
          color: "#728c95", metalness: .25, roughness: .7,
          envMapIntensity: 1.15, clearcoat: .7, clearcoatRoughness: .18,
          transparent: true, opacity: 0,
        });
        const side = new THREE.MeshStandardMaterial({
          color: "#314a52", metalness: .6, roughness: .3, envMapIntensity: 1.4,
          transparent: true, opacity: 0,
        });
        const line = new THREE.LineBasicMaterial({ color: "#b7d2dc", transparent: true, opacity: .8, depthWrite: false });
        const geometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
        const contours: { geometry: InstanceType<typeof THREE.BufferGeometry>; count: number }[] = [];
        const unpainted = new THREE.Color("#728c95");
        const painted = new THREE.Color("#76b5cf");
        const unpaintedSide = new THREE.Color("#314a52");
        const paintedSide = new THREE.Color("#36718b");
        const paths = new SVGLoader().parse(source).paths;
        for (const path of paths) {
          for (const shape of path.toShapes()) {
            const geometry = new THREE.ExtrudeGeometry(shape, {
              depth: 3.6, bevelEnabled: true, bevelSegments: 3,
              steps: 1, bevelSize: .11, bevelThickness: .13, curveSegments: 16,
            });
            geometry.scale(1, -1, 1);
            geometry.translate(-15.46, 6.65, -3.6);
            // A baked SVG-axis reflection reverses winding; restore the front faces.
            const reflectedIndices: number[] = [];
            for (let vertex = 0; vertex < geometry.attributes.position.count; vertex += 3) {
              reflectedIndices.push(vertex, vertex + 2, vertex + 1);
            }
            geometry.setIndex(reflectedIndices);
            const mesh = new THREE.Mesh(geometry, [face, side]);
            solids.add(mesh); geometries.push(geometry);
            // A single face contour avoids transparent duplicate rear outlines.
            const outline = new THREE.ShapeGeometry(shape, 16);
            outline.scale(1, -1, 1);
            outline.translate(-15.46, 6.65, .15);
            const edges = new THREE.EdgesGeometry(outline, 24);
            outline.dispose();
            contours.push({ geometry: edges, count: edges.attributes.position.count });
            edges.setDrawRange(0, 0);
            drawing.add(new THREE.LineSegments(edges, line)); geometries.push(edges);
          }
        }

        let progress = 0;
        let firstFrame = true;
        let dirty = true;
        const resize = () => {
          const { width, height } = viewport.getBoundingClientRect();
          renderer.setSize(Math.max(width, 1), Math.max(height, 1), false);
          camera.aspect = width / Math.max(height, 1);
          camera.position.z = Math.max(43, 19 / (Math.tan(THREE.MathUtils.degToRad(17.5)) * camera.aspect));
          camera.updateProjectionMatrix();
          dirty = true; request();
        };
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(viewport);

        render = () => {
          if (!permitted()) return;
          const bounds = element.getBoundingClientRect();
          const top = parseFloat(getComputedStyle(viewport).top) || 0;
          const runway = Math.max(1, bounds.height - viewport.offsetHeight);
          const target = THREE.MathUtils.clamp((top - bounds.top) / runway, 0, 1);
          // Restored/deep scroll positions show their exact construction state immediately.
          progress = firstFrame ? target : progress + (target - progress) * .2;
          firstFrame = false;
          const trace = THREE.MathUtils.smoothstep(progress, .06, .33);
          const volume = THREE.MathUtils.smoothstep(progress, .32, .62);
          const material = THREE.MathUtils.smoothstep(progress, .61, .88);
          contours.forEach(contour => contour.geometry.setDrawRange(0, Math.floor(contour.count * trace / 2) * 2));
          drawing.visible = trace > 0 && volume < 1;
          line.opacity = .88 * (1 - THREE.MathUtils.smoothstep(volume, .5, 1));
          solids.visible = volume > 0;
          solids.scale.z = Math.max(.015, volume);
          face.opacity = side.opacity = THREE.MathUtils.smoothstep(volume, 0, .4);
          face.color.copy(unpainted).lerp(painted, material);
          side.color.copy(unpaintedSide).lerp(paintedSide, material);
          face.roughness = THREE.MathUtils.lerp(.7, .23, material);
          face.metalness = THREE.MathUtils.lerp(.25, .36, material);
          renderer.render(scene, camera);
          element.dataset.rendered = "true";
          element.dataset.phase = progress < .06 ? "empty" : progress < .33 ? "outline" : progress < .62 ? "volume" : progress < .88 ? "material" : "complete";
          if (Math.abs(target - progress) > .0004 || dirty) { dirty = false; request(); }
        };
        release = () => {
          resizeObserver.disconnect();
          geometries.forEach(geometry => geometry.dispose());
          face.dispose(); side.dispose(); line.dispose();
          environment.dispose(); renderer.dispose();
        };
        resize(); request();
      } catch {
        // The original vector stays visible when WebGL or lazy loading is unavailable.
        if (element) { delete element.dataset.rendered; element.dataset.mode = "fallback"; }
        release();
      }
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      request();
    }, { threshold: .01 });
    intersection.observe(viewport);
    const preload = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting; request();
    }, { rootMargin: "500px 0px" });
    preload.observe(element);
    const lost = (event: Event) => {
      event.preventDefault(); stop(); delete element.dataset.rendered; element.dataset.mode = "fallback";
      cancelled = true; release();
    };
    surface.addEventListener("webglcontextlost", lost);
    window.addEventListener("scroll", request, { passive: true });
    document.addEventListener("visibilitychange", request);
    wake.current = request;
    return () => {
      cancelled = true; abort.abort(); stop(); release();
      wake.current = () => {};
      intersection.disconnect();
      preload.disconnect();
      surface.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("scroll", request);
      document.removeEventListener("visibilitychange", request);
      delete element.dataset.rendered;
      delete element.dataset.phase;
    };
  }, [reduced]);

  return <div ref={host} className="kl-model" role="img" aria-label={t("The 35mm mark, modelled in three dimensions", "35mm-merket modellert i tre dimensjoner")}>
    <div ref={stage} className="kl-model__stage">
      <Image className="kl-model__fallback" src="/brand/35mm.svg" alt="" width={309} height={133} unoptimized />
      <canvas ref={canvas} className="kl-model__canvas" aria-hidden="true" />
      <noscript><Image className="kl-model__fallback kl-model__noscript" src="/brand/35mm.svg" alt="" width={309} height={133} unoptimized /></noscript>
    </div>
  </div>;
}
