import {NextResponse} from "next/server";
import {database} from "@/lib/supabase";
export async function POST(req:Request){
 try{
  const b=await req.json();
  const valid=(v:unknown,max:number)=>typeof v==="string"&&v.trim().length>0&&v.length<=max;
  const age=Number(b.age);
  if(!valid(b.name,120)||!valid(b.phone,30)||!valid(b.email,254)||!/^\S+@\S+\.\S+$/.test(b.email)||!valid(b.address,300)||!Number.isInteger(age)||age<1||age>120||!["New to running","Recreational runner","Regular runner","Competitive runner"].includes(b.experience)||(b.alternatePhone&& !valid(b.alternatePhone,30))||(b.volunteering&& !valid(b.volunteering,100)))return NextResponse.json({error:"Invalid details"},{status:400});
  await database("membership_requests",{write:true,body:{full_name:b.name.trim(),phone:b.phone.trim(),email:b.email.trim(),alternate_phone:b.alternatePhone||null,age,address:b.address.trim(),running_experience:b.experience,volunteering_role:b.volunteering||null}});
  return NextResponse.json({ok:true},{status:201});
 }catch{return NextResponse.json({error:"Unable to save request"},{status:500})}
}
