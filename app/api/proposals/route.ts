import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { nanoid } from "nanoid";

const CreateProposalSchema = z.object({
  clientName: z.string().min(1),
  clientCompany: z.string().min(1),
  clientEmail: z.string().email(),
  title: z.string().min(1),
  projectDescription: z.string().min(1),
  scope: z.string().min(1),
  deliverables: z.string().min(1),
  timeline: z.string().min(1),
  price: z.coerce.number().positive(),
  paymentTerms: z.enum(["50_upfront", "100_upfront", "milestone"]),
  notes: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = CreateProposalSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const {
    clientName,
    clientCompany,
    clientEmail,
    title,
    projectDescription,
    scope,
    deliverables,
    timeline,
    price,
    paymentTerms,
    notes,
  } = parsed.data;

  // Upsert client (match by email for this user)
  const { data: client, error: clientError } = await supabase
    .from("clients")
    .upsert(
      {
        user_id: user.id,
        name: clientName,
        company: clientCompany,
        email: clientEmail,
      },
      { onConflict: "user_id,email", ignoreDuplicates: false }
    )
    .select()
    .single();

  if (clientError || !client) {
    // If upsert fails (no unique constraint on user_id,email yet), just insert
    const { data: newClient, error: insertError } = await supabase
      .from("clients")
      .insert({
        user_id: user.id,
        name: clientName,
        company: clientCompany,
        email: clientEmail,
      })
      .select()
      .single();

    if (insertError || !newClient) {
      return NextResponse.json({ error: "Failed to create client" }, { status: 500 });
    }

    return createProposalRecord(supabase, user.id, newClient.id, {
      title, projectDescription, scope, deliverables, timeline, price, paymentTerms, notes,
    });
  }

  return createProposalRecord(supabase, user.id, client.id, {
    title, projectDescription, scope, deliverables, timeline, price, paymentTerms, notes,
  });
}

async function createProposalRecord(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: any,
  userId: string,
  clientId: string,
  content: {
    title: string;
    projectDescription: string;
    scope: string;
    deliverables: string;
    timeline: string;
    price: number;
    paymentTerms: string;
    notes?: string;
  }
) {
  const slug = nanoid(8);

  const { data: proposal, error: proposalError } = await supabase
    .from("proposals")
    .insert({
      user_id: userId,
      client_id: clientId,
      slug,
      title: content.title,
      status: "draft",
    })
    .select()
    .single();

  if (proposalError || !proposal) {
    return NextResponse.json({ error: "Failed to create proposal" }, { status: 500 });
  }

  const { error: contentError } = await supabase.from("proposal_content").insert({
    proposal_id: proposal.id,
    project_description: content.projectDescription,
    scope: content.scope,
    deliverables: content.deliverables,
    timeline: content.timeline,
    price: content.price,
    payment_terms: content.paymentTerms,
    notes: content.notes ?? null,
  });

  if (contentError) {
    return NextResponse.json({ error: "Failed to save proposal content" }, { status: 500 });
  }

  return NextResponse.json({ slug }, { status: 201 });
}

export async function GET() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: proposals } = await supabase
    .from("proposals")
    .select("*, clients(*), proposal_content(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return NextResponse.json({ proposals });
}
