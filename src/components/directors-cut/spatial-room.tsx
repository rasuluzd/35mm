"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { originalFilm } from "@/lib/original-films";
import { MotionMedia } from "../motion-media";
import { useMotion } from "../motion-provider";
import { fittedDistance } from "@/lib/sequence-score";

/** The canvas is scenery. All film selection, navigation and playback remain HTML. */
export function SpatialRoom({ selected, active = true, score, singleFilm = false }: { selected: string; active?: boolean; score?: RefObject<number>; singleFilm?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { playing, reduced: systemReduced, paused } = useMotion();
  const reduced = systemReduced || paused;
  const [rendered, setRendered] = useState(false);
  const motion = useRef({ playing, reduced, active });
  const focus = useRef(selected);
  useEffect(() => { motion.current = { playing, reduced, active }; }, [playing, reduced, active]);
  useEffect(() => { focus.current = selected; }, [selected]);

  useEffect(() => {
    const element = host.current;
    const surface = canvas.current;
    if (!element || !surface) return;
    if (reduced) { element.dataset.renderer = "fallback"; return; }
    let cancelled = false;
    let dispose = () => {};
    const failed = () => { element.dataset.renderer = "fallback"; setRendered(false); };
    const lost = (event: Event) => { event.preventDefault(); failed(); dispose(); };
    surface.addEventListener("webglcontextlost", lost);

    void import("three").then(THREE => {
      if (cancelled) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try { renderer = new THREE.WebGLRenderer({ canvas: surface, antialias: true, alpha: false }); }
      catch { failed(); return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor("#0b1325", 1);
      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog("#0b1325", 13, 30);
      const camera = new THREE.PerspectiveCamera(48, 1, .1, 60);
      camera.position.set(0, .1, 10);
      const room = new THREE.Group();
      scene.add(room);
      const loader = new THREE.TextureLoader();
      const placements = [
        { id: "ilden", x: 0, y: .1, z: -3, width: 6.5, turn: 0 },
        { id: "the-team", x: -4.2, y: .5, z: .8, width: 3.5, turn: .5 },
        { id: "texyy", x: 4.2, y: -.3, z: 1.1, width: 1.65, turn: -.55 },
        { id: "solstreif", x: 2.6, y: 2.8, z: -6, width: 4.5, turn: -.16 },
        { id: "jewels", x: -2.9, y: -2.7, z: -5, width: 4.2, turn: .12 },
      ];
      let dirty = true;
      const screens = (singleFilm ? placements.slice(0, 1) : placements).map((place, index) => {
        const film = originalFilm(place.id);
        const [w, h] = film.ratio.split("/").map(Number);
        const height = place.width * h / w;
        const geometry = new THREE.PlaneGeometry(place.width, height, 1, 1);
        const poster = loader.load(film.media.poster, () => { dirty = true; });
        poster.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.MeshBasicMaterial({ map: poster, side: THREE.DoubleSide, transparent: true });
        const mesh = new THREE.Mesh(geometry, material);
        const frameGeometry = new THREE.BoxGeometry(place.width + .035, height + .035, .035);
        const frameMaterial = new THREE.MeshBasicMaterial({ color: index === 0 ? "#9fb5d0" : "#3c4f69", transparent: true });
        const edge = new THREE.Mesh(frameGeometry, frameMaterial);
        edge.position.z = -.026;
        mesh.add(edge);
        mesh.position.set(place.x, place.y, place.z);
        mesh.rotation.y = place.turn;
        room.add(mesh);
        const video = document.createElement("video");
        video.muted = true; video.loop = true; video.playsInline = true; video.preload = "none";
        const texture = new THREE.VideoTexture(video);
        texture.colorSpace = THREE.SRGBColorSpace;
        const loaded = () => { material.map = texture; material.needsUpdate = true; dirty = true; };
        video.addEventListener("loadeddata", loaded);
        return { ...place, height, enabled: false, inactiveSince: 0, src: film.media.src!, mobileSrc: film.media.mobileSrc, mesh, geometry, material, poster, frameGeometry, frameMaterial, video, texture, loaded };
      });
      // Architectural frames retain spatial depth without recycling other films.
      const architecture = singleFilm ? placements.slice(1).map(place => {
        const geometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(place.width, place.width * .65, .035));
        const material = new THREE.LineBasicMaterial({ color: "#5f769b", transparent: true, opacity: .32 });
        const frame = new THREE.LineSegments(geometry, material);
        frame.position.set(place.x, place.y, place.z); frame.rotation.y = place.turn; room.add(frame);
        return { geometry, material };
      }) : [];
      let visible = true;
      let lastSelected = focus.current;
      let frame = 0;
      let announced = false;
      let progress = 0;
      const pointer = { x: 0, y: 0 };
      const target = new THREE.Vector3();
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const bounds = element.getBoundingClientRect();
        pointer.x = ((event.clientX - bounds.left) / bounds.width - .5) * .32;
        pointer.y = ((event.clientY - bounds.top) / bounds.height - .5) * .18;
      };
      const leave = () => { pointer.x = 0; pointer.y = 0; };
      const resize = () => {
        const { width, height } = element.getBoundingClientRect();
        renderer.setSize(width, height, false);
        camera.aspect = width / Math.max(height, 1);
        camera.updateProjectionMatrix();
        dirty = true;
      };
      const observer = new ResizeObserver(resize);
      observer.observe(element);
      const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; dirty = true; });
      intersection.observe(element);
      element.addEventListener("pointermove", move);
      element.addEventListener("pointerleave", leave);
      const render = () => {
        if (cancelled) return;
        frame = requestAnimationFrame(render);
        const animate = visible && motion.current.active && motion.current.playing && !motion.current.reduced && !document.hidden;
        screens.forEach(screen => {
          const permitted = animate && screen.id === focus.current;
          if (!permitted && screen.inactiveSince && performance.now() - screen.inactiveSince > 12000 && screen.video.hasAttribute("src")) {
            screen.video.removeAttribute("src"); screen.video.load(); screen.material.map = screen.poster; dirty = true;
          }
          if (permitted === screen.enabled) return;
          screen.enabled = permitted;
          if (permitted) {
            screen.inactiveSince = 0;
            if (!screen.video.hasAttribute("src")) screen.video.src = camera.aspect < .9 && screen.mobileSrc ? screen.mobileSrc : screen.src;
            void screen.video.play().catch(() => {});
          } else { screen.video.pause(); screen.inactiveSince = performance.now(); }
        });
        const changed = lastSelected !== focus.current;
        if (!animate && !dirty && !changed) return;
        const opening = element.closest<HTMLElement>(".sc-depth-opening");
        if (score && animate) progress = score.current;
        else if (opening && animate) {
          const top = opening.getBoundingClientRect().top;
          const goal = Math.max(0, Math.min(1, -top / Math.max(1, opening.offsetHeight - window.innerHeight)));
          progress += (goal - progress) * .075;
        }
        const chosenScreen = screens.find(screen => screen.id === focus.current)!;
        const chosenWidth = chosenScreen.id === "texyy" ? 2.2 : 6.5;
        const chosenHeight = chosenScreen.height * chosenWidth / chosenScreen.width;
        camera.position.z = -3 + fittedDistance(chosenWidth, chosenHeight, camera.aspect) + (1 - progress) * 4.8;
        camera.position.x += ((animate ? pointer.x : 0) - camera.position.x) * .06;
        camera.position.y += ((animate ? pointer.y : 0) - camera.position.y) * .06;
        camera.lookAt(0, .1, -3);
        screens.forEach(screen => {
          const chosen = screen.id === focus.current;
          const displaced = screen.id === "ilden" && !chosen;
          const x = chosen ? 0 : displaced ? -4.3 : screen.x;
          const y = chosen ? .1 : displaced ? -1.7 : screen.y;
          const z = chosen ? -3 : displaced ? -5 : screen.z;
          const width = chosen ? (screen.id === "texyy" ? 2.2 : 6.5) / screen.width : 1;
          const ease = motion.current.reduced || !animate ? 1 : .065;
          screen.mesh.position.lerp(target.set(x, y, z), ease);
          screen.mesh.scale.lerp(target.set(width, width, width), ease);
          screen.mesh.rotation.y += ((chosen ? 0 : screen.turn) - screen.mesh.rotation.y) * ease;
          screen.material.opacity = chosen ? 1 : .28 - progress * .2;
          screen.frameMaterial.opacity = screen.material.opacity;
        });
        renderer.render(scene, camera);
        element.dataset.renderer = "webgl";
        if (!announced) { announced = true; setRendered(true); }
        element.dataset.selected = focus.current;
        dirty = false;
        lastSelected = focus.current;
      };
      resize(); render();
      dispose = () => {
        cancelAnimationFrame(frame);
        observer.disconnect(); intersection.disconnect();
        element.removeEventListener("pointermove", move); element.removeEventListener("pointerleave", leave);
        screens.forEach(screen => {
          screen.video.pause(); screen.video.removeEventListener("loadeddata", screen.loaded);
          screen.video.removeAttribute("src"); screen.video.load();
          screen.geometry.dispose(); screen.material.dispose(); screen.texture.dispose(); screen.poster.dispose();
          screen.frameGeometry.dispose(); screen.frameMaterial.dispose();
        });
        architecture.forEach(frame => { frame.geometry.dispose(); frame.material.dispose(); });
        renderer.dispose();
      };
    }).catch(failed);
    return () => { cancelled = true; surface.removeEventListener("webglcontextlost", lost); dispose(); };
  }, [reduced, score, singleFilm]);

  return <div className="sc-spatial-room" ref={host} data-renderer="fallback" aria-hidden="true">
    <div className="sc-spatial-fallback"><MotionMedia media={originalFilm(selected).media} priority active={active && (!rendered || reduced)} /></div>
    <canvas ref={canvas} />
  </div>;
}
