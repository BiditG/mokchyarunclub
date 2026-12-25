"use client";
import {useEffect,useState} from "react";import {DoneModal} from "@/components/done-modal";

type Row=Record<string,string|number|boolean|null|string[]>;
type Table="run_events"|"runners"|"run_results"|"registrations"|"membership_requests";
type Data=Record<Table,Row[]>;
type Field={key:string;label:string;type?:string;options?:string[];optional?:boolean};
const schemas:Record<string,Field[]>={
 run_events:[
  {key:"title",label:"Event name"},{key:"slug",label:"URL slug"},{key:"description",label:"Description",type:"textarea",optional:true},
  {key:"event_date",label:"Date",type:"date"},{key:"start_time",label:"Start time",type:"time"},
  {key:"meeting_location",label:"Meeting point"},{key:"distance_meters",label:"Distance in kilometres",type:"number"},
  {key:"accessibility_information",label:"Accessibility",optional:true},{key:"registration_status",label:"Registration",options:["Closed","Open"]},
  {key:"published",label:"Published",type:"checkbox"},{key:"fee_npr",label:"Fee (NPR)",type:"number",optional:true},
  {key:"qr_image",label:"Payment QR image URL",optional:true},{key:"route_map_image",label:"Route map image URL",optional:true},
  {key:"bib_collection",label:"Bib collection point and time",optional:true},{key:"inclusions",label:"Included items (comma separated)",optional:true}],
 runners:[{key:"name",label:"Runner name"},{key:"slug",label:"URL slug"},{key:"division",label:"Division",options:["unspecified","female","male"]},{key:"public_profile",label:"Public profile",type:"checkbox"}],
 run_results:[{key:"runner_id",label:"Runner",type:"runner"},{key:"event_id",label:"Event",type:"event"},
 {key:"distance_meters",label:"Distance in kilometres",type:"number"},{key:"finish_time_seconds",label:"Finish time (HH:MM:SS)",type:"timeDuration"},
 {key:"result_date",label:"Result date",type:"date"},{key:"publication_status",label:"Status",options:["draft","published"]}]
};
export function AdminDashboard(){
 const [data,setData]=useState<Data|null>(null);
 const [checking,setChecking]=useState(true);
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");
 const [tab,setTab]=useState("Overview");const [error,setError]=useState("");
 const [event,setEvent]=useState("");const [search,setSearch]=useState("");
 const [editing,setEditing]=useState<{table:string;row:Row}|null>(null);
 const [form,setForm]=useState<Row>({});
 const [doneMessage,setDoneMessage]=useState("");const [busy,setBusy]=useState(false);const [publishedEvent,setPublishedEvent]=useState("");
 async function load(){
  const res=await fetch("/api/admin/manage",{cache:"no-store"});
  if(!res.ok){setData(null);return}
  setData(await res.json());
 }
 useEffect(()=>{fetch("/api/admin/session").then(r=>r.json()).then(async s=>{if(s.admin)await load()}).catch(()=>setError("Unable to connect.")).finally(()=>setChecking(false))},[]);
 async function login(e:React.FormEvent){
  e.preventDefault();setError("");setBusy(true);
  try{const r=await fetch("/api/admin/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});if(!r.ok)throw new Error();await load();setPassword("")}
  catch{setError("Sign in failed. Check your admin account.")}finally{setBusy(false)}
 }
 async function mutate(table:string,action:string,id:unknown,values:Row){
  setBusy(true);setError("");
  try{
   const r=await fetch("/api/admin/manage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({table,action,id,data:values})});
   if(!r.ok)throw new Error();
   setEditing(null);setDoneMessage(action==="delete"?"Record deleted.":"Changes saved.");await load();
  }catch{setError("Could not save. Check the fields and linked records.")}finally{setBusy(false)}
 }
 function edit(table:string,row:Row={}){
  setEditing({table,row});setForm({...row,...(row.distance_meters?{distance_meters:Number(row.distance_meters)/1000}:{}),...(row.finish_time_seconds?{finish_time_seconds:[Math.floor(Number(row.finish_time_seconds)/3600),Math.floor(Number(row.finish_time_seconds)%3600/60),Number(row.finish_time_seconds)%60].map(n=>String(n).padStart(2,"0")).join(":")} :{}),...(Array.isArray(row.inclusions)?{inclusions:row.inclusions.join(", ")}:{})});
 }
 function save(e:React.FormEvent){
  e.preventDefault();if(!editing)return;
  const values:Row={};
  for(const f of schemas[editing.table]){
   const v=form[f.key];
   if(f.key==="distance_meters")values[f.key]=Math.round(Number(v)*1000*100)/100;
   else if(f.type==="number")values[f.key]=v===""||v==null?null:Number(v);
   else if(f.type==="timeDuration"){const p=String(v||"").split(":").map(Number);if(p.length!==3||p.some(n=>!Number.isInteger(n)||n<0)||p[1]>59||p[2]>59){setError("Enter a valid HH:MM:SS time.");return}values[f.key]=p[0]*3600+p[1]*60+p[2]}
   else if(f.key==="division")values[f.key]=!v||v==="unspecified"?null:v;
   else if(f.key==="inclusions")values[f.key]=String(v||"").split(",").map(x=>x.trim()).filter(Boolean);
   else values[f.key]=v??(f.type==="checkbox"?false:f.optional?null:"");
  }
  void mutate(editing.table,editing.row.id?"update":"create",editing.row.id,values);
 }
 function timing(r:Row){return data?.run_results.find(x=>x.runner_id===r.runner_id&&x.event_id===r.event_id)}
 function assign(r:Row){
  setError("");setEditing({table:"assign",row:r});const seconds=Number(timing(r)?.finish_time_seconds??0);setForm(seconds?{duration:[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,"0")).join(":")} :{});
 }
 async function publishTime(e:React.FormEvent){
  e.preventDefault();if(!editing)return;
  const p=String(form.duration??"").split(":").map(Number);
  if(p.length!==3||p.some(n=>!Number.isInteger(n)||n<0)||p[1]>59||p[2]>59){setError("Enter a valid HH:MM:SS time.");return}
  const seconds=p[0]*3600+p[1]*60+p[2];
  if(seconds<1||seconds>604800||!form.consent){setError("Enter a valid time and confirm consent.");return}
  setBusy(true);setError("");
  try{
   const res=await fetch("/api/admin/manage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"assign",id:editing.row.id,data:{seconds,consent:true}})});
   if(!res.ok)throw new Error();setDoneMessage("Finish time published to the leaderboard.");setPublishedEvent(String(editing.row.event_id));setEditing(null);await load();
  }catch{setError("Could not publish timing. Check the admin migration and try again.")}finally{setBusy(false)}
 }
 if(checking)return <p>Loading admin…</p>;
 if(!data)return <form className="run-register admin-login" onSubmit={login}><h2>Admin sign in</h2><label>Email<input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy} className="cta">Sign in</button><p role="alert">{error}</p></form>;
 const tables:Record<string,Table>={Events:"run_events",Runners:"runners",Results:"run_results",Registrations:"registrations",Members:"membership_requests"};
 const table=tables[tab];
 const filtered=table?data[table].filter(r=>(!event||table!=="registrations"||r.event_id===event)&&(!search||[r.full_name,r.name,r.title].some(v=>String(v??"").toLowerCase().includes(search.toLowerCase())))):[];
 return <div className="admin-dashboard"><DoneModal open={Boolean(doneMessage)} message={doneMessage} onClose={()=>setDoneMessage("")}/>
 <div className="admin-bar"><div className="board-tabs">{["Overview",...Object.keys(tables)].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>{setTab(t);setEditing(null);setSearch("");setError("")}}>{t}</button>)}</div>
 <button onClick={async()=>{await fetch("/api/admin/session",{method:"DELETE"});setData(null)}}>Sign out</button></div>
 {publishedEvent&&<p role="status" className="timing-notice">Result published. <a href={`/leaderboard?event=${publishedEvent}`}>View event leaderboard →</a> <button onClick={()=>setPublishedEvent("")}>Dismiss</button></p>}
 {tab==="Overview"?<>
 <div className="admin-metrics">{[["Events",data.run_events.length],["Registrations",data.registrations.length],["Verified payments",data.registrations.filter(r=>r.payment_status==="verified").length],["Published results",data.run_results.filter(r=>r.publication_status==="published").length],["Membership requests",data.membership_requests.length]].map(([label,n])=><article key={label}><strong>{n}</strong><span>{label}</span></article>)}</div>
 <h2>Enrollment by event</h2>{data.run_events.map(e=><div className="admin-row" key={String(e.id)}><strong>{e.title}</strong><span>{data.registrations.filter(r=>r.event_id===e.id).length} registered</span><button onClick={()=>{setEvent(String(e.id));setTab("Registrations")}}>View</button></div>)}
 </>:<>
 <div className="admin-tools"><h2>{tab}</h2>{schemas[table]&&<button className="cta" onClick={()=>edit(table)}>Add new</button>}</div>
 <div className="board-controls"><label>Search names<input value={search} onChange={e=>setSearch(e.target.value)}/></label>
 {table==="registrations"&&<label>Event<select value={event} onChange={e=>setEvent(e.target.value)}><option value="">All events</option>{data.run_events.map(e=><option key={String(e.id)} value={String(e.id)}>{e.title}</option>)}</select></label>}</div>
 {filtered.length===0&&<p>No matching records.</p>}
 {filtered.map(r=><article className="admin-row" key={String(r.id)}><div><strong>{String(r.title??r.full_name??r.name??data.runners.find(x=>x.id===r.runner_id)?.name??"Result")}</strong>
 <p className="quiet">{table==="registrations"?`${data.run_events.find(e=>e.id===r.event_id)?.title??""} · ${r.phone} · ${r.payment_status}`:table==="run_results"?`${data.run_events.find(e=>e.id===r.event_id)?.title??""} · ${r.finish_time_seconds}s · ${r.publication_status}`:table==="membership_requests"?String(r.email??""):table==="run_events"?String(r.event_date):String(r.slug??"")}</p>
 {table==="registrations"&&<p className="timing-status">{timing(r)?`Finish: ${formatDuration(Number(timing(r)?.finish_time_seconds))} · ${timing(r)?.publication_status}`:"No finish time assigned"}</p>}
 {table==="registrations"&&<details><summary>Registration details</summary><p>Reference {String(r.payment_reference)} · NPR {String(r.fee_npr)}</p><p>{String(r.running_experience)} · {String(r.injury_notes??"No injury notes")}</p></details>}</div>
 <div className="admin-actions">
 {schemas[table]&&<><button onClick={()=>edit(table,r)}>Edit</button><button onClick={()=>{if(window.confirm("Delete this record? Related results may also be deleted."))void mutate(table,"delete",r.id,{})}}>Delete</button></>}
 {table==="registrations"&&<><button onClick={()=>void mutate(table,"update",r.id,{payment_status:r.payment_status==="verified"?"pending":"verified"})}>{r.payment_status==="verified"?"Mark pending":"Verify payment"}</button><button onClick={()=>assign(r)}>{timing(r)?"Edit time":"Assign time"}</button></>}
 </div></article>)}
 </>}
 {editing&&editing.table==="assign"&&<form className="run-register admin-editor" onSubmit={publishTime}><h2>Assign finish time</h2><p>{String(editing.row.full_name)} · {String(data.run_events.find(e=>e.id===editing.row.event_id)?.title??"")}</p><label>Finish time (HH:MM:SS)<input required placeholder="00:25:30" value={String(form.duration??"")} onChange={e=>setForm({...form,duration:e.target.value})}/></label><label className="consent"><input required type="checkbox" checked={Boolean(form.consent)} onChange={e=>setForm({...form,consent:e.target.checked})}/> Runner agreed to public display of their name and result.</label><button className="cta" disabled={busy}>Publish result</button><button type="button" onClick={()=>setEditing(null)}>Cancel</button></form>}{editing&&editing.table!=="assign"&&<form className="run-register admin-editor" onSubmit={save}><h2>{editing.row.id?"Edit":"Create"} {editing.table.replaceAll("_"," ")}</h2>
 {editing.table==="run_events"&&<div className="upload-fields"><ImageUpload label="Upload payment QR" onUploaded={url=>setForm(old=>({...old,qr_image:url}))}/><ImageUpload label="Upload route map" onUploaded={url=>setForm(old=>({...old,route_map_image:url}))}/></div>}
 {schemas[editing.table].map(f=><label key={f.key}>{f.label}{
 f.type==="runner"||f.type==="event"?<select required value={String(form[f.key]??"")} onChange={e=>setForm({...form,[f.key]:e.target.value})}><option value="">Select</option>{(f.type==="runner"?data.runners:data.run_events).map(r=><option key={String(r.id)} value={String(r.id)}>{String(r.name??r.title)}</option>)}</select>:
 f.options?<select value={String(form[f.key]??f.options[0])} onChange={e=>setForm({...form,[f.key]:e.target.value})}>{f.options.map(o=><option key={o}>{o}</option>)}</select>:
 f.type==="textarea"?<textarea value={String(form[f.key]??"")} onChange={e=>setForm({...form,[f.key]:e.target.value})}/>:
 <input type={f.type==="timeDuration"?"text":f.type??"text"} required={!f.optional&&f.type!=="checkbox"} placeholder={f.type==="timeDuration"?"00:25:30":undefined} min={f.type==="number"?0:undefined} step={f.type==="number"?"any":undefined} checked={f.type==="checkbox"?Boolean(form[f.key]):undefined} value={f.type==="checkbox"?undefined:String(form[f.key]??"")} onChange={e=>setForm({...form,[f.key]:f.type==="checkbox"?e.target.checked:e.target.value})}/>
 }</label>)}
 <div className="admin-actions"><button className="cta" disabled={busy}>Save</button><button type="button" onClick={()=>setEditing(null)}>Cancel</button></div></form>}
 {error&&<p role="alert">{error}</p>}
 </div>
}




function ImageUpload({label,onUploaded}:{label:string;onUploaded:(url:string)=>void}){
 const [message,setMessage]=useState("");
 async function upload(file:File){
  setMessage("Uploading…");
  try{
   const body=new FormData();body.set("file",file);
   const res=await fetch("/api/admin/upload",{method:"POST",body});
   if(!res.ok)throw new Error();
   const {url}=await res.json();onUploaded(url);setMessage("Image uploaded. Save the event to apply.");
  }catch{setMessage("Upload failed. Use PNG, JPEG or WebP up to 5 MB and check the storage migration.")}
 }
 return <div className="image-upload"><label>{label}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{const file=e.target.files?.[0];if(file)void upload(file)}}/></label><small role="status">{message}</small></div>
}


function formatDuration(seconds:number){
 return [Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
}



