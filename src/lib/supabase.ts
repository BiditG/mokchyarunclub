import "server-only";

const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"");
const anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabaseConfigured=Boolean(url && anon);

export async function database<T>(path:string,options:{write?:boolean;body?:unknown}={}):Promise<T>{
 const key=options.write?process.env.SUPABASE_SERVICE_ROLE_KEY:anon;
 if(!url||!key)throw new Error("Supabase is not configured");
 const response=await fetch(`${url}/rest/v1/${path}`,{
  method:options.write?"POST":"GET",
  headers:{apikey:key,Authorization:`Bearer ${key}`,"Content-Type":"application/json",...(options.write?{Prefer:"return=representation"}:{})},
  ...(options.write?{body:JSON.stringify(options.body)}:{}),
  cache:"no-store"
 });
 if(!response.ok)throw new Error(`Database request failed (${response.status})`);
 return await response.json() as T;
}
