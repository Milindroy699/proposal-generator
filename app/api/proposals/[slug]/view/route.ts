import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  // Use admin client so unauthenticated clients can trigger the view
  const supabase = await createAdminClient();

  // Only update if current status is 'sent' → 'viewed'
  await supabase
    .from("proposals")
    .update({ status: "viewed", viewed_at: new Date().toISOString() })
    .eq("slug", slug)
    .eq("status", "sent");

  return NextResponse.json({ success: true });
}
