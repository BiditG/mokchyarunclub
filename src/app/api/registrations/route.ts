import {NextResponse} from "next/server";
import {database} from "@/lib/supabase";
export const runtime="nodejs";
export async function POST(req:Request){
 try{
  const body=await req.json();
  const valid=(v:unknown,max:number)=>typeof v==="string"&&v.trim().length>0&&v.length<=max;
  if(typeof body.eventId!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.eventId)||!valid(body.name,120)||!valid(body.phone,30)||!valid(body.paymentReference,100)||!["Beginner","Recreational","Experienced"].includes(body.experience)||body.consent!=="on"||(body.injuries!=null&&(typeof body.injuries!=="string"||body.injuries.length>500)))return NextResponse.json({error:"Invalid registration"},{status:400});
  const events=await database<{id:string;fee_npr:number|null;qr_image:string|null}[]>(`run_events?select=id,fee_npr,qr_image&id=eq.${body.eventId}&published=eq.true&registration_status=eq.Open`);
  if(!events[0]?.fee_npr||!events[0]?.qr_image)return NextResponse.json({error:"Registration closed"},{status:400});
  const rows=await database<{id:string}[]>("registrations",{write:true,body:{event_id:events[0].id,full_name:body.name.trim(),phone:body.phone.trim(),running_experience:body.experience,injury_notes:body.injuries?.trim()||null,payment_reference:body.paymentReference.trim(),fee_npr:events[0].fee_npr,consent:true}});
  return NextResponse.json({id:rows[0].id},{status:201});
 }catch(error){if(error instanceof Error&&error.message.includes("(409)"))return NextResponse.json({error:"This payment reference is already registered."},{status:409});return NextResponse.json({error:"Unable to save registration. Please try again."},{status:500})}
}


