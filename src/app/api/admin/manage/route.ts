import {NextResponse} from "next/server";
import {adminRest,isAdmin,sameOrigin} from "@/lib/admin-auth";
const fields:Record<string,string[]>={
 run_events:["slug","title","description","event_date","start_time","meeting_location","distance_meters","accessibility_information","registration_status","published","fee_npr","qr_image","route_map_image","bib_collection","inclusions"],
 runners:["name","slug","public_profile","division"],
 run_results:["runner_id","event_id","distance_meters","finish_time_seconds","result_date","publication_status"],
 registrations:["payment_status"],
 membership_requests:[]
};
export async function GET(){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized"},{status:401});
 try{
  const names=Object.keys(fields);
  const rows=await Promise.all(names.map(async t=>{const all:unknown[]=[];for(let offset=0;;offset+=1000){const page=await adminRest(t,"GET",undefined,`?order=id.asc&limit=1000&offset=${offset}`) as unknown[];all.push(...page);if(page.length<1000)break}return all}));
  return NextResponse.json(Object.fromEntries(names.map((t,i)=>[t,rows[i]])),{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"Unable to load dashboard"},{status:500})}
}
export async function POST(req:Request){
 if(!sameOrigin(req)||!await isAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 try{
  const {table,action,id,data}=await req.json();
  if(action==="assign"){
   if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||!Number.isInteger(data?.seconds)||data.seconds<1||data.seconds>604800||data.consent!==true)return NextResponse.json({error:"Invalid timing or consent"},{status:400});
   return NextResponse.json(await adminRest("rpc/assign_run_time","POST",{registration_id:id,seconds:data.seconds,public_consent:true}));
  }
  if(!Object.hasOwn(fields,table)||!["create","update","delete"].includes(action)||table==="membership_requests"||(table==="registrations"&&action!=="update")||(action!=="create"&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)))return NextResponse.json({error:"Invalid operation"},{status:400});
  const clean=Object.fromEntries(Object.entries(data||{}).filter(([k])=>fields[table].includes(k)));
  const result=await adminRest(table,action==="create"?"POST":action==="update"?"PATCH":"DELETE",action==="delete"?undefined:clean,action==="create"?"":`?id=eq.${id}`);
  return NextResponse.json(result);
 }catch{return NextResponse.json({error:"Could not save. Check required fields and linked records."},{status:400})}
}



