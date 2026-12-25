import "server-only";
import {cookies} from "next/headers";
export const cookieName="mokchya_admin";
export const authUrl=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"");
const anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export async function authRequest(path:string,body?:unknown,token?:string){
 if(!authUrl||!anon)throw new Error("Supabase not configured");
 return fetch(`${authUrl}/auth/v1/${path}`,{method:body?"POST":"GET",headers:{apikey:anon,"Content-Type":"application/json",Authorization:`Bearer ${token||anon}`},...(body?{body:JSON.stringify(body)}:{}),cache:"no-store"});
}
export async function isAdmin(){
 const token=(await cookies()).get(cookieName)?.value;
 if(!token)return false;
 try{
  const res=await authRequest("user",undefined,token);
  if(!res.ok)return false;
  const user=await res.json();
  return user.app_metadata?.role==="admin";
 }catch{return false}
}
export function sameOrigin(req:Request){
 const origin=req.headers.get("origin");
 if(!origin)return false;
 try{return new URL(origin).host===new URL(req.url).host}catch{return false}
}
export async function adminRest(table:string,method="GET",body?:unknown,query=""){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"");
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)throw new Error("Supabase not configured");
 const res=await fetch(`${url}/rest/v1/${table}${query}`,{method,headers:{apikey:key,Authorization:`Bearer ${key}`,"Content-Type":"application/json",Prefer:"return=representation"},...(body?{body:JSON.stringify(body)}:{}),cache:"no-store"});
 if(!res.ok)throw new Error("Database operation failed");
 return res.json();
}
