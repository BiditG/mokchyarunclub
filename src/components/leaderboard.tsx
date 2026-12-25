"use client";
import {useState} from "react";
import {Page} from "@/components/page";
import type {ClubData} from "@/data/club-types";
import {formatTime,pace,rank} from "@/lib/ranking";

export default function Board({data,initialEvent}:{data:ClubData;initialEvent?:string}){ const {runners,results,events,sample}=data;
 const [mode,setMode]=useState<"all"|"event">(events.some(e=>e.id===initialEvent)?"event":"all");
 const [distance,setDistance]=useState(5000);
 const [event,setEvent]=useState(events.find(e=>e.id===initialEvent)?.id??events[0]?.id??"");
 const [query,setQuery]=useState(""); const [division,setDivision]=useState<"all"|"female"|"male">("all");
 const eligible=results.filter(r=>(division==="all"||runners.find(n=>n.id===r.runnerId)?.division===division) && r.publicationStatus==="published" && (mode==="event"?r.eventId===event:r.distanceMeters===distance));
 const best=new Map<string,typeof eligible[number]>();
 for(const r of eligible){const old=best.get(r.runnerId);if(!old||r.finishTimeSeconds<old.finishTimeSeconds)best.set(r.runnerId,r)}
 const rows=rank(mode==="all"?[...best.values()]:eligible).map(r=>({...r,name:runners.find(n=>n.id===r.runnerId)?.name??"Unknown runner"})).filter(r=>r.name.toLowerCase().includes(query.toLowerCase()));
 return <Page title="LEADERBOARD"><p className="lead">Every journey has its own rhythm.</p>
 <div className="division-tabs board-tabs" aria-label="Leaderboard division">{(["all","female","male"] as const).map(d=><button key={d} aria-pressed={division===d} onClick={()=>setDivision(d)}>{d==="all"?"Overall":d==="female"?"Female":"Male"}</button>)}</div>
 <div className="board-controls">
 <div className="board-tabs">{(["all","event"] as const).map(m=><button key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m==="all"?"All time":"By event"}</button>)}</div>
 {mode==="event"?<label>Event<select value={event} onChange={e=>setEvent(e.target.value)}>{events.map(e=><option key={e.id} value={e.id}>{e.title}</option>)}</select></label>:<label>Distance<select value={distance} onChange={e=>setDistance(Number(e.target.value))}>{[3000,5000,10000,21097.5,42195].map(d=><option key={d} value={d}>{d===21097.5?"Half marathon":d===42195?"Marathon":d/1000+" km"}</option>)}</select></label>}
 <label>Find a runner<input placeholder="Runner name" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 </div><p className="quiet">{sample?"Sample results · ":""}{mode==="all"?"Personal bests":"Event rankings"}</p>
 {!query&&rows.length>0&&<section className="podium-section" aria-label="Top three runners">
 <div className="podium-heading"><span className="eyebrow">Leaderboard</span><h2>Top three</h2></div>
 <div className="podium" key={mode+"-"+division+"-"+distance+"-"+event}>
 {rows.slice(0,3).map((r,i)=><article className={`podium-place slot-${i+1}`} key={r.id}>
 <div className="podium-seal" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="20"/><circle cx="24" cy="24" r="15"/><path d="M24 4v40M4 24h40M10 10l28 28M38 10 10 38"/></svg></div>
 <span className="podium-rank">{r.rank===1?"1st":r.rank===2?"2nd":r.rank===3?"3rd":`#${r.rank}`}</span>
 <strong>{r.name}</strong><span className="podium-time">{formatTime(r.finishTimeSeconds)}</span>
 <span className="podium-pace">{pace(r.finishTimeSeconds,r.distanceMeters)}</span>
 </article>)}
 </div></section>}
 {rows.length?rows.map(r=><div className="record" key={r.id}><b>{r.rank}</b><strong>{r.name}</strong><b>{formatTime(r.finishTimeSeconds)}</b><span>{pace(r.finishTimeSeconds,r.distanceMeters)}</span></div>):<p>No matching results. Try another filter.</p>}</Page>
}





