import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { z } from "zod";

const SignSchema = z.object({
  signerName: z.string().min(1, "Signer name is required"),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const supabase = await createAdminClient();

  const body = await request.json();
  const parsed = SignSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  // Find proposal
  const { data: proposal } = await supabase
    .from("proposals")
    .select("id, status")
    .eq("slug", slug)
    .single();

  if (!proposal) {
    return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
  }

  if (proposal.status === "signed" || proposal.status === "paid" || proposal.status === "completed") {
    return NextResponse.json({ error: "Proposal already signed" }, { status: 409 });
  }

  // Get IP from headers
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    request.headers.get("x-real-ip") ??
    null;

  const { error: sigError } = await supabase.from("signatures").insert({
    proposal_id: proposal.id,
    signer_name: parsed.data.signerName,
    ip_address: ip,
  });

  if (sigError) {
    return NextResponse.json({ error: "Failed to record signature" }, { status: 500 });
  }

  // Update proposal status to signed
  await supabase
    .from("proposals")
    .update({ status: "signed" })
    .eq("id", proposal.id);

  return NextResponse.json({ success: true });
}
