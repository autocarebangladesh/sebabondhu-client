import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";

const OWNER_EMAIL = "sastrading52@gmail.com";

export async function GET(request) {
  const user = await getAuthenticatedUser(request);
  const authorized = user?.email?.toLowerCase() === OWNER_EMAIL;
  if (!authorized) {
    return NextResponse.json({ authorized: false, error: "Owner Admin অনুমতি প্রয়োজন।" }, { status: 403 });
  }
  return NextResponse.json({ authorized: true });
}
