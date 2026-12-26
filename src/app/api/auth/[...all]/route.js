import { NextResponse } from "next/server";
const retired=()=>NextResponse.json({error:"Legacy authentication endpoint retired. Use Supabase Auth."},{status:410});
export const GET=retired;
export const POST=retired;
