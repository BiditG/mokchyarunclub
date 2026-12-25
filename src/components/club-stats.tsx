import {StatCounter} from "./stat-counter";

export function ClubStats({members,distance,sample}:{members:number;distance:number;sample:boolean}){
 return <section className="club-summary" aria-label="Club statistics">
 <div className="club-summary-inner">
 <div className="summary-heading"><span className="eyebrow">Mokchya Run Club</span><h2>Our movement in numbers</h2>{sample&&<p>Sample statistics</p>}</div>
 <div className="summary-stats">
 <StatCounter value={members} label="Club members"/>
 <StatCounter value={distance} suffix=" km" label="Total distance run"/>
 </div>
 <svg className="summary-orbit" viewBox="0 0 240 240" fill="none" aria-hidden="true">
 <g className="orbit-rings" stroke="currentColor" strokeWidth="1">
 {[26,42,58,74,90,106].map(r=><circle key={r} cx="120" cy="120" r={r}/>)}
 <path d="M14 120h212M120 14v212M45 45l150 150M195 45 45 195"/>
 </g><circle cx="120" cy="120" r="5" fill="var(--accent)"/>
 </svg>
 </div></section>
}
