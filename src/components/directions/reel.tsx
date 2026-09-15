"use client";

import { useEffect, useRef } from "react";
import { useMotion } from "@/components/motion-provider";

const vertexSource = `attribute vec2 a_position; varying vec2 v_uv;
void main(){v_uv=a_position*.5+.5;gl_Position=vec4(a_position,0.,1.);}`;
const fragmentSource = `precision mediump float;
uniform sampler2D u_video; uniform vec2 u_resolution; uniform vec2 u_source;
uniform vec2 u_pointer; uniform float u_time; varying vec2 v_uv;
void main(){
  vec2 p=v_uv-.5;
  float radius=length(p*vec2(1.,.92));
  float ripple=sin(radius*17.-u_time*.65)*.013;
  vec2 uv=.5+p*(.82+radius*.37+ripple);
  uv += (u_pointer-.5)*(.11*radius);
  float aspect=u_resolution.x/u_resolution.y;
  float sourceAspect=u_source.x/u_source.y;
  if(aspect<sourceAspect){uv.x=.5+(uv.x-.5)*aspect/sourceAspect;}
  else{uv.y=.5+(uv.y-.5)*sourceAspect/aspect;}
  vec2 fringe=normalize(p+vec2(.001))*pow(radius,3.)*.035;
  vec3 color=vec3(texture2D(u_video,uv+fringe).r,texture2D(u_video,uv).g,texture2D(u_video,uv-fringe).b);
  float rim=smoothstep(.37,.66,radius);
  color=mix(color,vec3(.83,.84,.97),rim*.38);
  gl_FragColor=vec4(color,1.);
}`;

/** A video texture with an actual refractive lens, retaining native video as fallback. */
function createRefraction(canvas: HTMLCanvasElement, video: HTMLVideoElement) {
  const gl=canvas.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power"});
  if(!gl)return null;
  const shaders:WebGLShader[]=[];
  function shader(type:number,source:string){const item=gl!.createShader(type);if(!item)return null;gl!.shaderSource(item,source);gl!.compileShader(item);shaders.push(item);return gl!.getShaderParameter(item,gl!.COMPILE_STATUS)?item:null;}
  const vertex=shader(gl.VERTEX_SHADER,vertexSource),fragment=shader(gl.FRAGMENT_SHADER,fragmentSource);
  if(!vertex||!fragment){shaders.forEach(item=>gl.deleteShader(item));return null;}
  const program=gl.createProgram();if(!program)return null;
  gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);shaders.forEach(item=>gl.deleteShader(item));return null;}
  gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,"a_position");gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  const resolution=gl.getUniformLocation(program,"u_resolution"),source=gl.getUniformLocation(program,"u_source"),pointer=gl.getUniformLocation(program,"u_pointer"),time=gl.getUniformLocation(program,"u_time");
  const target=[.5,.5],current=[.5,.5];let frame=0,last=0,active=false;
  const move=(event:PointerEvent)=>{const bounds=canvas.getBoundingClientRect();target[0]=(event.clientX-bounds.left)/bounds.width;target[1]=1-(event.clientY-bounds.top)/bounds.height;};
  const leave=()=>{target[0]=.5;target[1]=.5;};
  canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerleave",leave);
  const render=(now:number)=>{
    if(!active)return;
    frame=requestAnimationFrame(render);
    if(now-last<32||video.readyState<2)return;last=now;
    const width=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.5)),height=Math.round(canvas.clientHeight*Math.min(devicePixelRatio,1.5));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);}
    current[0]+=(target[0]-current[0])*.065;current[1]+=(target[1]-current[1])*.065;
    gl.uniform2f(resolution,width,height);gl.uniform2f(source,video.videoWidth,video.videoHeight);gl.uniform2f(pointer,current[0],current[1]);gl.uniform1f(time,now/1000);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,video);gl.drawArrays(gl.TRIANGLES,0,6);canvas.dataset.ready="true";
  };
  const lost=(event:Event)=>{event.preventDefault();active=false;cancelAnimationFrame(frame);delete canvas.dataset.ready;};
  canvas.addEventListener("webglcontextlost",lost);
  return {start(){if(!active&&!gl.isContextLost()){active=true;frame=requestAnimationFrame(render);}},stop(){active=false;cancelAnimationFrame(frame);},destroy(){active=false;cancelAnimationFrame(frame);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerleave",leave);canvas.removeEventListener("webglcontextlost",lost);delete canvas.dataset.ready;gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(item=>gl.deleteShader(item));}};
}

export function Reel({poster,compact=false,refract=false,rate=1,offset=0,className=""}:{poster:string;compact?:boolean;refract?:boolean;rate?:number;offset?:number;className?:string}){
  const videoRef=useRef<HTMLVideoElement>(null),canvasRef=useRef<HTMLCanvasElement>(null),rootRef=useRef<HTMLDivElement>(null);
  const {reduced}=useMotion();
  useEffect(()=>{
    const video=videoRef.current,root=rootRef.current;if(!video||!root||compact||reduced)return;
    let visible=false,disposed=false,attached=false;
    const lens=refract&&canvasRef.current?createRefraction(canvasRef.current,video):null;
    function sync(){
      if(!video||disposed)return;
      if(visible&&!document.hidden){
        if(!attached){attached=true;video.src=window.matchMedia("(max-width: 700px)").matches?"/media/concepts/reel-mobile.mp4":"/media/concepts/reel.mp4";video.load();}
        void video.play().then(()=>{if(!disposed&&visible&&!document.hidden)lens?.start();else video.pause();}).catch(()=>{delete root!.dataset.playing;});
      }else{video.pause();lens?.stop();}
    }
    const loaded=()=>{video.playbackRate=rate;if(offset)video.currentTime=Math.min(offset,Math.max(0,video.duration-.2));};
    const playing=()=>{root.dataset.playing="true";};
    const failed=()=>{delete root.dataset.playing;lens?.stop();if(canvasRef.current)delete canvasRef.current.dataset.ready;};
    video.addEventListener("loadedmetadata",loaded);video.addEventListener("playing",playing);video.addEventListener("error",failed);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:.02});observer.observe(root);
    document.addEventListener("visibilitychange",sync);
    return()=>{disposed=true;observer.disconnect();document.removeEventListener("visibilitychange",sync);video.removeEventListener("loadedmetadata",loaded);video.removeEventListener("playing",playing);video.removeEventListener("error",failed);video.pause();video.removeAttribute("src");video.load();delete root.dataset.playing;lens?.destroy();};
  },[compact,reduced,refract,rate,offset]);
  return <div className={`concept-reel ${className}`} ref={rootRef} aria-hidden="true">
    {/* Existing licensed film still; native img preserves the authored poster crop. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={poster} alt="" loading={compact?"lazy":"eager"} />
    {!compact&&<video ref={videoRef} muted loop playsInline preload="none" disablePictureInPicture tabIndex={-1} />}
    {refract&&!compact&&<canvas ref={canvasRef} />}
  </div>;
}
