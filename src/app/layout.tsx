import "./globals.css";
import type {Metadata} from "next";
import localFont from "next/font/local";
import {siteName,siteUrl} from "@/config/site";
const manrope=localFont({src:"../../public/Manrope.ttf",weight:"200 800",display:"swap"});
export const metadata:Metadata={
 metadataBase:new URL(siteUrl),
 title:{default:"Mokchya Run Club | Kathmandu Running Community",template:"%s | Mokchya Run Club"},
 description:"Explore community runs, race registration and running records with Mokchya Run Club in Kathmandu, Nepal. Every person. Every pace.",
 openGraph:{type:"website",siteName,title:siteName,description:"A welcoming running community in Kathmandu, Nepal.",images:[{url:"/images/banner.png",alt:"Mokchya Run Club"}]},
 twitter:{card:"summary_large_image",title:siteName,description:"Community runs in Kathmandu, Nepal.",images:["/images/banner.png"]}
};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body className={manrope.className}>{children}</body></html>}
