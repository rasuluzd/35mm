import localFont from "next/font/local";
import "./directions.css";
const archivo = localFont({src:"../fonts/direction-archivo.ttf", variable:"--font-archivo",display:"swap"});
const bodoni = localFont({src:"../fonts/direction-bodoni-italic.ttf", variable:"--font-bodoni",style:"italic",weight:"400 900",display:"swap"});
const unbounded = localFont({src:"../fonts/direction-unbounded.ttf", variable:"--font-unbounded",weight:"200 900",display:"swap"});
export default function DirectionLayout({children}:{children:React.ReactNode}) {return <div className={`direction-lab ${archivo.variable} ${bodoni.variable} ${unbounded.variable}`}>{children}</div>;}
