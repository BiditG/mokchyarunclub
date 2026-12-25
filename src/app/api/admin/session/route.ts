import {NextResponse} from "next/server";
import {authRequest,cookieName,isAdmin,sameOrigin} from "@/lib/admin-auth";
export async function GET(){return NextResponse.json({admin:await isAdmin()})}
export async function POST(req:Request){
 if(!sameOrigin(req))return NextResponse.json({error:"Forbidden"},{status:403});
 try{
  const {email,password}=await req.json();
  if(typeof email!=="string"||typeof password!=="string")throw new Error();
  const res=await authRequest("token?grant_type=password",{email,password});
  if(!res.ok)throw new Error();
  const session=await res.json();
  if(session.user?.app_metadata?.role!=="admin"||!session.access_token)throw new Error();
  const out=NextResponse.json({ok:true});
  out.cookies.set(cookieName,session.access_token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:session.expires_in||3600});
  return out;
 }catch{return NextResponse.json({error:"Invalid credentials or admin access unavailable"},{status:401})}
}
export async function DELETE(req:Request){
 if(!sameOrigin(req))return NextResponse.json({error:"Forbidden"},{status:403});
 const out=NextResponse.json({ok:true});out.cookies.set(cookieName,"",{path:"/",maxAge:0});return out;
}
