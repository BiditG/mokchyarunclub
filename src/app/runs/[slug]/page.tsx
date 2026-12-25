import {siteUrl} from "@/config/site";import type {Metadata} from "next";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;
 const {events}=await getClubData();
 const event=events.find(e=>e.id===slug||e.slug===slug);
 if(!event)return {title:"Event not found",robots:{index:false}};
 const description=event.description||`${event.title}: ${event.distanceMeters/1000} km community run at ${event.meetingLocation}.`;
 const path="/runs/"+encodeURIComponent(event.id);
 return {title:event.title,description,alternates:{canonical:path},openGraph:{title:event.title,description,url:path}};
}
export const dynamic="force-dynamic";
import Link from "next/link";
import {Page} from "@/components/page";
import {getClubData} from "@/lib/club-repository";
import {RunRegistration} from "@/components/run-registration";

export default async function Detail({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const {events,details:eventDetails}=await getClubData();
 let decoded=slug;try{decoded=decodeURIComponent(slug)}catch{}
 const e=events.find(x=>x.id===slug||x.slug===slug||x.slug===decoded);
 if(!e)return <Page title="RUN NOT FOUND"><Link href="/runs">Back to events</Link></Page>;
 const details=eventDetails[e.slug]??{feeNpr:null,bibCollection:null,inclusions:[]};
return <Page title={e.title}><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"SportsEvent",name:e.title,description:e.description,startDate:e.date+"T"+e.startTime+"+05:45",location:{"@type":"Place",name:e.meetingLocation,address:{"@type":"PostalAddress",addressLocality:"Kathmandu",addressCountry:"NP"}},organizer:{"@type":"SportsOrganization",name:"Mokchya Run Club",url:siteUrl},url:siteUrl+"/runs/"+e.id}).replace(/</g,"\u003c")}}/><Link className="text-link" href="/runs">← All events</Link>
 <div className="run-detail"><div><p className="lead">{e.description}</p>
 <dl className="run-facts"><div><dt>Date</dt><dd>{new Date(e.date+"T12:00:00").toLocaleDateString("en",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</dd></div><div><dt>Start</dt><dd>{e.startTime}</dd></div><div><dt>Meeting point</dt><dd>{e.meetingLocation}</dd></div><div><dt>Distance</dt><dd>{e.distanceMeters/1000} km</dd></div></dl>
 <p>{e.accessibilityInformation}</p><h2>What is included</h2><ul>{details.inclusions.map(item=><li key={item}>{item}</li>)}</ul><h2>Route map</h2>{details.routeMapImage?<img className="route-map" src={details.routeMapImage} alt="Event route map"/>:<p>Route map coming soon.</p>}<h2>Bib collection</h2><p>{details.bibCollection??"Collection point and time to be announced."}</p></div><RunRegistration open={e.registrationStatus==="Open"} eventId={e.id} details={details}/></div></Page>
}






