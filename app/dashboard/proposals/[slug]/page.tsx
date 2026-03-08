import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PAYMENT_TERMS_LABELS } from "@/types";
import MarkSentButton from "@/components/dashboard/MarkSentButton";
import CopyLinkButton from "@/components/dashboard/CopyLinkButton";

export default async function ProposalDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: proposal } = await supabase
    .from("proposals")
    .select(
      `
      *,
      clients (*),
      proposal_content (*),
      signatures (*)
    `
    )
    .eq("slug", slug)
    .eq("user_id", user.id)
    .single();

  if (!proposal) notFound();

  const proposalUrl = `${process.env.NEXT_PUBLIC_APP_URL}/proposal/${slug}`;

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
          ← All proposals
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{proposal.title}</h1>
            <p className="text-gray-500 text-sm mt-1">
              {proposal.clients.name} · {proposal.clients.company}
            </p>
          </div>
          <StatusBadge status={proposal.status} />
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm mb-6">
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Client email</p>
            <p className="text-gray-700">{proposal.clients.email}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Price</p>
            <p className="text-gray-700 font-medium">
              ${Number(proposal.proposal_content?.price ?? 0).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Timeline</p>
            <p className="text-gray-700">{proposal.proposal_content?.timeline}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Payment terms</p>
            <p className="text-gray-700">
              {PAYMENT_TERMS_LABELS[proposal.proposal_content?.payment_terms as keyof typeof PAYMENT_TERMS_LABELS] ?? "—"}
            </p>
          </div>
        </div>

        {proposal.signatures && (
          <div className="bg-purple-50 rounded-lg px-4 py-3 text-sm text-purple-700 mb-6">
            Signed by <strong>{proposal.signatures.signer_name}</strong> on{" "}
            {new Date(proposal.signatures.signed_at).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        )}

        <div className="border-t border-gray-100 pt-6 flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-400 mb-1">Shareable proposal link</p>
            <p className="text-sm text-gray-600 truncate font-mono">{proposalUrl}</p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <CopyLinkButton url={proposalUrl} />
            <Link
              href={`/proposal/${slug}`}
              target="_blank"
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Preview
            </Link>
            {proposal.status === "draft" && <MarkSentButton slug={slug} />}
          </div>
        </div>
      </div>
    </div>
  );
}
