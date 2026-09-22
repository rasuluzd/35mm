import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Project } from "./projects";
import { localizedProject, type Locale } from "./language";
export async function socialImage(sourceProject?: Project, locale: Locale = "nb") {
  const project = sourceProject ? localizedProject(sourceProject,locale) : undefined;
  const [logo,font] = await Promise.all([readFile(join(process.cwd(),"public/brand/35mm.svg"),"utf8"),readFile(join(process.cwd(),"src/app/fonts/barlow-condensed-latin-600-fixed.woff"))]);
  const mark=logo.slice(logo.indexOf("<svg")).replace("<text/>","").replace("<svg",'<svg fill="#dce2df"');
  if (!project) return new ImageResponse(<div style={{display:"flex",width:"100%",height:"100%",background:"#101b1e",color:"#dce2df",fontFamily:"Display",padding:"45px 55px",position:"relative"}}>
    {/* Supplied master mark and an honest company proposition, independent of projects. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="35MM" src={`data:image/svg+xml;base64,${Buffer.from(mark).toString("base64")}`} width={210} height={90} style={{position:"absolute",right:55,top:48}} />
    <div style={{display:"flex",flexDirection:"column",fontSize:136,lineHeight:.96,letterSpacing:-2}}><span>FILM.</span><span>{locale === "nb" ? "KAMPANJE." : "CAMPAIGN."}</span><span>{locale === "nb" ? "INNHOLD." : "CONTENT."}</span></div>
    <span style={{position:"absolute",left:55,bottom:42,fontSize:28}}>{locale === "nb" ? "Kreativ produksjon for merkevarer, byråer og artister." : "Creative production for brands, agencies and artists."}</span>
  </div>,{width:1200,height:630,fonts:[{name:"Display",data:font,weight:600,style:"normal"}]});
  const picture = await readFile(join(process.cwd(),"public",project.socialImage));
  return new ImageResponse(<div style={{display:"flex",width:"100%",height:"100%",background:"#101b1e",color:"#dce2df",fontFamily:"Instrument",position:"relative"}}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="" src={`data:image/jpeg;base64,${picture.toString("base64")}`} width={1200} height={630} style={{position:"absolute",inset:0,objectFit:"cover"}} />
    <div style={{display:"flex",position:"absolute",inset:0,background:"linear-gradient(0deg,rgba(0,0,0,.85),rgba(0,0,0,.12))"}} />
    <div style={{display:"flex",position:"absolute",right:0,top:0,bottom:0,width:12,background:"#d4aa75"}} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="35MM" src={`data:image/svg+xml;base64,${Buffer.from(mark).toString("base64")}`} width={155} height={50} style={{position:"absolute",left:45,top:34}} />
    <span style={{position:"absolute",right:95,top:45,fontSize:20}}>{locale === "nb" ? "Kreativ produksjon" : "Creative production"} / Syntax</span>
    <div style={{display:"flex",position:"absolute",left:40,bottom:100,fontSize:project?138:106,lineHeight:1,letterSpacing:-3,maxWidth:980,flexDirection:"column"}}>{project ? project.title.toUpperCase() : locale === "nb" ? "TENK STØRRE." : "THINK BIGGER."}</div>
    <span style={{position:"absolute",left:45,bottom:35,fontSize:17}}>{project?.study ? locale === "nb" ? "Filmstudie / Lisensierte opptak" : "Motion study / Licensed footage" : locale === "nb" ? "For merkevarer, byråer og artister." : "For brands, agencies and artists."}</span>
  </div>, {width:1200,height:630,fonts:[{name:"Instrument",data:font,weight:600,style:"normal"}]});
}


