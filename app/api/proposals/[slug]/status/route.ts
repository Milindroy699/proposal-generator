import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const StatusSchema = z.object({
  status: z.enum(["draft", "sent", "viewed", "signed", "paid", "completed"]),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = StatusSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const updates: Record<string, unknown> = { status: parsed.data.status };
  if (parsed.data.status === "sent") {
    updates.sent_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("proposals")
    .update(updates)
    .eq("slug", slug)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
