import {randomUUID} from "node:crypto";
import {NextResponse} from "next/server";
import {isAdmin,sameOrigin} from "@/lib/admin-auth";

export async function POST(req:Request){
 if(!sameOrigin(req)||!await isAdmin())return NextResponse.json({error:"Forbidden"},{status:403});
 try{
  const length=Number(req.headers.get("content-length")||0);
  if(length>6*1024*1024)return NextResponse.json({error:"File too large"},{status:413});
  const form=await req.formData();
  const file=form.get("file");
  if(!(file instanceof File)||file.size>5*1024*1024||file.size===0)return NextResponse.json({error:"Choose an image up to 5 MB"},{status:400});
  const bytes=Buffer.from(await file.arrayBuffer());
  const ext=bytes[0]===0x89&&bytes.subarray(1,4).toString()==="PNG"?"png":bytes[0]===0xff&&bytes[1]===0xd8?"jpg":bytes.subarray(0,4).toString()==="RIFF"&&bytes.subarray(8,12).toString()==="WEBP"?"webp":null;
  if(!ext)return NextResponse.json({error:"Use PNG, JPEG or WebP"},{status:400});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"");
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)throw new Error();
  const path="events/"+randomUUID()+"."+ext;
  const contentType=ext==="jpg"?"image/jpeg":"image/"+ext;
  const res=await fetch(`${url}/storage/v1/object/mokchya-event-images/${path}`,{method:"POST",headers:{apikey:key,Authorization:`Bearer ${key}`,"Content-Type":contentType},body:bytes});
  if(!res.ok)throw new Error();
  return NextResponse.json({url:`${url}/storage/v1/object/public/mokchya-event-images/${path}`});
 }catch{return NextResponse.json({error:"Upload failed. Check the storage migration."},{status:500})}
}
