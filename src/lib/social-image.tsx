import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Project } from "./projects";
import { originalFilm } from "./original-films";
import { localizedProject, type Locale } from "./language";
export async function socialImage(sourceProject?: Project, locale: Locale = "nb") {
  const project = sourceProject ? localizedProject(sourceProject,locale) : undefined;
  const [logo,font] = await Promise.all([readFile(join(process.cwd(),"public/brand/35mm.svg"),"utf8"),readFile(join(process.cwd(),"src/app/fonts/barlow-condensed-latin-600-fixed.woff"))]);
  const mark=logo.slice(logo.indexOf("<svg")).replace("<text/>","").replace("<svg",'<svg fill="#dce2df"');
  const studio = locale === "nb" ? "Film- og VFX-studio" : "Film and VFX studio";
  if (!project) return new ImageResponse(<div style={{display:"flex",width:"100%",height:"100%",background:"#101b1e",color:"#dce2df",fontFamily:"Display",padding:"45px 55px",position:"relative"}}>
    {/* Supplied master mark and what the studio makes, independent of projects. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="35MM" src={`data:image/svg+xml;base64,${Buffer.from(mark).toString("base64")}`} width={210} height={90} style={{position:"absolute",right:55,top:48}} />
    <div style={{display:"flex",flexDirection:"column",fontSize:136,lineHeight:.96,letterSpacing:-2}}><span>FILM.</span><span>{locale === "nb" ? "REKLAME." : "COMMERCIALS."}</span><span>CGI.</span></div>
    <span style={{position:"absolute",left:55,bottom:42,fontSize:28}}>{locale === "nb" ? "Reklamefilm, sosiale medier og 3D for alle bransjer." : "Commercials, social content and 3D for every industry."}</span>
  </div>,{width:1200,height:630,fonts:[{name:"Display",data:font,weight:600,style:"normal"}]});
  const film = originalFilm(project.slug);
  // The renderer draws JPEG, not the posters' WebP: scripts/social-images.mjs cuts one JPEG per film into this folder,
  // and reading from it alone keeps the rest of public/ (the videos) out of this route's bundle.
  const picture = await readFile(join(process.cwd(),"public","media","social",`${project.slug}.jpg`));
  return new ImageResponse(<div style={{display:"flex",width:"100%",height:"100%",background:"#101b1e",color:"#dce2df",fontFamily:"Instrument",position:"relative"}}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="" src={`data:image/jpeg;base64,${picture.toString("base64")}`} width={1200} height={630} style={{position:"absolute",inset:0,objectFit:"cover"}} />
    <div style={{display:"flex",position:"absolute",inset:0,background:"linear-gradient(0deg,rgba(0,0,0,.85),rgba(0,0,0,.12))"}} />
    <div style={{display:"flex",position:"absolute",right:0,top:0,bottom:0,width:12,background:"#d4aa75"}} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="35MM" src={`data:image/svg+xml;base64,${Buffer.from(mark).toString("base64")}`} width={155} height={50} style={{position:"absolute",left:45,top:34}} />
    <span style={{position:"absolute",right:95,top:45,fontSize:20}}>{studio}</span>
    <div style={{display:"flex",position:"absolute",left:40,bottom:100,fontSize:138,lineHeight:1,letterSpacing:-3,maxWidth:980,flexDirection:"column"}}>{project.title.toUpperCase()}</div>
    <span style={{position:"absolute",left:45,bottom:35,fontSize:17}}>{locale === "nb" ? film.categoryNb : film.category} · {film.duration}</span>
  </div>, {width:1200,height:630,fonts:[{name:"Instrument",data:font,weight:600,style:"normal"}]});
}
