import type {Metadata} from "next"; export const metadata:Metadata={title:"Running Events",description:"Browse Mokchya community runs in Kathmandu, explore route details and register for upcoming events.",alternates:{canonical:"/runs"}};
export const dynamic="force-dynamic";
import Link from "next/link";
import {Page} from "@/components/page";
import {getClubData} from "@/lib/club-repository";

export default async function Runs(){ const {events,sample}=await getClubData();
 return <Page title="RUN EVENTS"><p className="lead">Find a run, check the details and register.</p>
 {sample&&<p className="quiet">Sample events</p>}
 {events.length===0&&<p className="quiet" role="status">No published events yet. Check back for upcoming runs.</p>}
 <div className="run-list">{events.map(e=>{
 const date=new Date(e.date+"T12:00:00");
 return <article className="run-item" key={e.id}>
 <div className="run-date"><span>{date.toLocaleDateString("en",{month:"short"})}</span><strong>{date.getDate()}</strong></div>
 <div className="run-info"><p className="run-meta">{e.startTime} · {e.distanceMeters/1000} km</p><h2>{e.title}</h2><p>{e.meetingLocation}</p><p className="quiet">{e.accessibilityInformation}</p></div>
 <Link className="run-action" href={`/runs/${encodeURIComponent(e.id)}`}>View & register →</Link>
 </article>})}</div></Page>
}





