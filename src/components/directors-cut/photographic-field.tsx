"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "../motion-provider";

/** A progressive enhancement of the real video below it; no extra decoder. */
export function PhotographicField({ kind, active }: { kind: "surface" | "focus"; active: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const { playing } = useMotion();
  const motion = useRef({ playing, active });
  useEffect(() => { motion.current = { playing, active }; }, [playing, active]);
  useEffect(() => {
    const element = host.current;
    const source = element?.parentElement?.querySelector("video");
    if (!element || !source) return;
    let disposed = false; let cleanup: (() => void) | undefined;
    import("three").then(THREE => {
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); } catch { return; }
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setClearColor(0, 0); element.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, .1, 40); camera.position.z = 7;
      const videoTexture = new THREE.VideoTexture(source);
      videoTexture.colorSpace = THREE.SRGBColorSpace;
      const poster = new THREE.TextureLoader().load("/media/bildefelt/selection.webp", texture => { if (disposed) texture.dispose(); });
      poster.colorSpace = THREE.SRGBColorSpace;
      const uniforms = {
        uMap: { value: poster as typeof poster | typeof videoTexture }, uTime: { value: 0 }, uFold: { value: 1 },
        uPointer: { value: new THREE.Vector2(.62, .48) }, uAspect: { value: 1 },
        uRadius: { value: .33 }, uVideo: { value: 16 / 9 },
      };
      const geometry = new THREE.PlaneGeometry(kind === "surface" ? 7.8 : 2, kind === "surface" ? 4.4 : 2, kind === "surface" ? 90 : 1, kind === "surface" ? 32 : 1);
      const material = new THREE.ShaderMaterial({ uniforms, side: THREE.DoubleSide, transparent: true,
        vertexShader: kind === "surface" ? `
          varying vec2 vUv; varying float vLight;
          uniform float uTime; uniform float uFold;
          void main(){
            vUv=uv; vec3 p=position;
            float wave=sin(uv.x*5.6+uTime*.23);
            p.z+=wave*1.05*uFold;
            p.y+=sin(uv.x*3.14)*.52*uFold;
            p.x+=sin(uv.y*3.14)*.12*uFold;
            vLight=cos(uv.x*5.6+uTime*.23)*uFold;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          }` : `varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader: kind === "surface" ? `
          uniform sampler2D uMap; varying vec2 vUv; varying float vLight;
          void main(){
            vec3 colour=texture2D(uMap,vUv).rgb;
            colour*=.88+vLight*.12;
            float edge=smoothstep(.025,0.,min(vUv.y,1.-vUv.y));
            colour+=vec3(.58,.7,.64)*edge*.35;
            gl_FragColor=vec4(colour,1.);
            #include <colorspace_fragment>
          }` : `
          uniform sampler2D uMap; uniform vec2 uPointer; uniform float uAspect; uniform float uRadius; uniform float uVideo; varying vec2 vUv;
          vec2 cover(vec2 p){vec2 scale=vec2(min(uAspect/uVideo,1.),min(uVideo/uAspect,1.));return (p-.5)*scale+.5;}
          void main(){
            vec2 delta=(vUv-uPointer)*vec2(uAspect,1.);
            float d=length(delta); float lens=1.-smoothstep(uRadius-.009,uRadius+.009,d);
            vec2 uv=cover(vUv); vec2 sharpUV=cover(uPointer+(vUv-uPointer)*.91);
            vec3 soft=texture2D(uMap,uv).rgb*.2;
            soft+=texture2D(uMap,uv+vec2(.018,.014)).rgb*.2;
            soft+=texture2D(uMap,uv-vec2(.018,.014)).rgb*.2;
            soft+=texture2D(uMap,uv+vec2(-.016,.018)).rgb*.2;
            soft+=texture2D(uMap,uv+vec2(.016,-.018)).rgb*.2;
            float mono=dot(soft,vec3(.299,.587,.114));
            soft=mix(vec3(mono)*vec3(.095,.12,.2),soft*.12,.35);
            vec3 sharp=texture2D(uMap,sharpUV).rgb;
            vec3 colour=mix(soft,sharp,lens);
            float ring=exp(-abs(d-uRadius)*450.);
            colour+=vec3(.63,.73,.91)*ring*.48;
            gl_FragColor=vec4(colour,1.);
            #include <colorspace_fragment>
          }`,
      });
      const mesh = new THREE.Mesh(geometry, material); scene.add(mesh);
      let frame = 0; let visible = true; let last = 0; let tick = 0;
      let targetX = .62; let targetY = .48;
      const size = () => {
        const bounds = element.getBoundingClientRect(); if (!bounds.width || !bounds.height) return;
        renderer.setSize(bounds.width, bounds.height); camera.aspect = bounds.width / bounds.height; camera.updateProjectionMatrix();
        uniforms.uAspect.value = camera.aspect;
        if (kind === "surface") { const fit = Math.min(camera.aspect / 2, .84); mesh.scale.setScalar(fit); }
      };
      const resize = new ResizeObserver(size); resize.observe(element); size();
      const render = (time: number) => {
        frame = requestAnimationFrame(render);
        if (document.hidden || !visible || time - last < 32) return;
        const moving = motion.current.playing && motion.current.active;
        if (!moving && tick > 2 && !source.paused) source.pause();
        if (!moving && tick > 2 && time - last < 400) return;
        const elapsed = last ? Math.min((time-last)/1000,.1) : 0; last = time; tick++;
        if (moving) uniforms.uTime.value += elapsed;
        uniforms.uMap.value = source.readyState >= 2 && source.videoWidth ? videoTexture : poster;
        const opening = element.closest(".hp-opening"); const rect = opening?.getBoundingClientRect();
        const progress = rect ? Math.max(0,Math.min(1,-rect.top/(rect.height*.8))) : 0;
        const calm = !motion.current.playing;
        uniforms.uFold.value = calm ? .25 : 1-progress*.88;
        uniforms.uPointer.value.lerp(new THREE.Vector2(targetX,targetY),.055);
        uniforms.uRadius.value = .32+progress*.7;
        if(kind === "surface") {
          mesh.rotation.z = (-.13+progress*.13)+(calm ? 0 : (targetX-.5)*.025);
          mesh.rotation.y = -.17+progress*.17+(calm ? 0 : (targetX-.5)*.1);
          mesh.rotation.x = calm ? .04 : .06+(targetY-.5)*.09;
        }
        try { renderer.render(scene,camera); if (uniforms.uMap.value.image) element.dataset.ready = "true"; } catch { element.dataset.ready = "false"; }
      };
      const parent = element.closest<HTMLElement>(".hp-opening") || element;
      const pointer = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || !motion.current.playing) return;
        const bounds = element.getBoundingClientRect();
        targetX = Math.max(.25,Math.min(.8,(event.clientX-bounds.left)/bounds.width));
        targetY = Math.max(.25,Math.min(.75,1-(event.clientY-bounds.top)/bounds.height));
      };
      const leave = () => { targetX=.62; targetY=.48; };
      parent.addEventListener("pointermove",pointer); parent.addEventListener("pointerleave",leave);
      const observer = new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; },{threshold:0}); observer.observe(element);
      const lost = (event: Event) => { event.preventDefault(); element.dataset.ready="false"; cancelAnimationFrame(frame); };
      renderer.domElement.addEventListener("webglcontextlost",lost);
      frame=requestAnimationFrame(render);
      cleanup=() => { cancelAnimationFrame(frame); resize.disconnect(); observer.disconnect(); parent.removeEventListener("pointermove",pointer); parent.removeEventListener("pointerleave",leave); renderer.domElement.removeEventListener("webglcontextlost",lost); geometry.dispose(); material.dispose(); videoTexture.dispose(); poster.dispose(); renderer.dispose(); renderer.domElement.remove(); };
    }).catch(() => { /* The existing poster/video remains the usable fallback. */ });
    return () => { disposed=true; cleanup?.(); };
  }, [kind]);
  return <div ref={host} className={`hp-photographic hp-photographic-${kind}`} aria-hidden="true" />;
}
