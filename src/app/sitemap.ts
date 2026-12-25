import type {MetadataRoute} from "next";
import {siteUrl} from "@/config/site";
import {getClubData} from "@/lib/club-repository";
export const dynamic="force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const {events}=await getClubData();
 return ["/","/about","/runs","/leaderboard","/join",...events.map(e=>"/runs/"+encodeURIComponent(e.id))].map(path=>({url:siteUrl+path}));
}
