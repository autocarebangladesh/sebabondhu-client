import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
const ADMIN_EMAIL = "sastrading52@gmail.com";
export async function POST(req) {
 const user = await getAuthenticatedUser(req);
 if (user?.email?.toLowerCase() !== ADMIN_EMAIL) return NextResponse.json({error:"অ্যাডমিন অনুমতি প্রয়োজন।"},{status:403});
 try {
  const {id}=await req.json();
  if(!/^[0-9a-f-]{36}$/i.test(String(id||""))) return NextResponse.json({error:"সঠিক কর্মী নির্বাচন করুন।"},{status:400});
  const key=(process.env.SUPABASE_SECRET_KEY || (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY));
  if(!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured on the server.");
  const url="https://udirqzemmlqivsgsvlsf.supabase.co/rest/v1/company_workers?id=eq."+id;
  const r=await fetch(url,{method:"PATCH",cache:"no-store",headers:{apikey:key,...(process.env.SUPABASE_SECRET_KEY?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json",Prefer:"return=representation"},body:JSON.stringify({verification_status:"verified",availability_status:"available",updated_at:new Date().toISOString()})});
  const rows=await r.json().catch(()=>[]);
  if(!r.ok) throw new Error(rows?.message||"কর্মী যাচাই করা যায়নি।");
  return NextResponse.json({worker:rows?.[0],message:"কর্মী যাচাই সম্পন্ন।"});
 } catch(e){return NextResponse.json({error:e.message},{status:503});}
}