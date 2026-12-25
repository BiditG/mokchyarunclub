import type {Metadata} from "next"; export const metadata:Metadata={alternates:{canonical:"/"}};
import {siteUrl,siteName} from "@/config/site";import {ChakraSection} from "@/components/chakra-section";export const dynamic="force-dynamic";
import {getClubData} from "@/lib/club-repository";import Image from "next/image";import Link from "next/link"; import {Nav,Footer} from "@/components/site";import {EnergyField} from "@/components/energy-field";import {ClubStats} from "@/components/club-stats"; export default async function Home(){const {runners,results,sample,memberCount,totalDistanceMeters}=await getClubData(); const published=results.filter(r=>r.publicationStatus==="published"); const distance=totalDistanceMeters; return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"SportsOrganization",name:siteName,url:siteUrl,logo:siteUrl+"/brand/mokchya-mark.svg",address:{"@type":"PostalAddress",addressLocality:"Kathmandu",addressCountry:"NP"},contactPoint:{"@type":"ContactPoint",telephone:"+9779803526374",contactType:"Community inquiries"}}).replace(/</g,"\\u003c")}}/><Nav/><main><section className="hero"><EnergyField/><div className="hero-copy"><h1>BEYOND<br/>THE BODY.<br/><em>Into the self.</em></h1><p>Every Person. Every Pace.</p><Link className="cta" href="/runs">Register now →</Link>　<Link href="/runs">Run with us →</Link></div></section><section className="section wrap"><div className="eyebrow">01 — Awakening</div><p className="manifesto">The body moves.<br/><span className="serif">The mind arrives.</span></p><p className="muted">Every pace. Every person. Every journey.</p></section><ClubStats members={memberCount} distance={Math.round(distance/1000)} sample={sample}/><ChakraSection/><section className="section records"><div className="wrap"><div className="eyebrow">03 — Awareness · Different journeys. Shared progress.</div><h2 className="manifesto">THE RECORDS</h2><p>Every journey has its own rhythm.</p>{published.filter(r=>r.distanceMeters===5000).sort((a,b)=>a.finishTimeSeconds-b.finishTimeSeconds).slice(0,3).map((r,i)=><div className="record" key={r.id}><b>0{i+1}</b><strong>{runners.find(n=>n.id===r.runnerId)?.name}</strong><b>{Math.floor(r.finishTimeSeconds/60)}:{String(r.finishTimeSeconds%60).padStart(2,"0")}</b><span>5 KM{sample?" · SAMPLE":""}</span></div>)}<Link href="/leaderboard">View all records →</Link></div></section></main><Footer/></>}
















