import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { PAYMENT_TERMS_LABELS } from "@/types";
import ViewTracker from "@/components/proposal/ViewTracker";
import SignatureBlock from "@/components/proposal/SignatureBlock";
import type { ProposalWithDetails } from "@/types";

export default async function ProposalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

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
    .single();

  if (!proposal) notFound();

  const p = proposal as unknown as ProposalWithDetails;
  const content = p.proposal_content;
  const isSigned = !!p.signatures;

  function formatBullets(text: string) {
    return text
      .split("\n")
      .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
      .filter(Boolean);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ViewTracker slug={slug} status={p.status} />

      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <header className="mb-10">
          <div className="flex items-center justify-between mb-8">
            <p className="text-sm text-gray-400">ProposalKit</p>
            <p className="text-sm text-gray-400">
              {new Date(p.created_at).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{p.title}</h1>
          <p className="text-gray-500">
            Prepared for{" "}
            <strong className="text-gray-700">{p.clients.name}</strong> at{" "}
            <strong className="text-gray-700">{p.clients.company}</strong>
          </p>
        </header>

        <div className="space-y-6">
          {/* Project Overview */}
          <Section title="Project Overview">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {content.project_description}
            </p>
          </Section>

          {/* Scope of Work */}
          <Section title="Scope of Work">
            <ul className="space-y-2">
              {formatBullets(content.scope).map((item, i) => (
                <li key={i} className="flex gap-2 text-gray-700">
                  <span className="text-brand-500 mt-0.5 flex-shrink-0">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Section>

          {/* Deliverables */}
          <Section title="Deliverables">
            <ul className="space-y-2">
              {formatBullets(content.deliverables).map((item, i) => (
                <li key={i} className="flex gap-2 text-gray-700">
                  <span className="text-brand-500 mt-0.5 flex-shrink-0">→</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Section>

          {/* Timeline & Pricing */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                Timeline
              </p>
              <p className="text-2xl font-bold text-gray-900">{content.timeline}</p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                Investment
              </p>
              <p className="text-2xl font-bold text-gray-900">
                ${Number(content.price).toLocaleString()}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {PAYMENT_TERMS_LABELS[content.payment_terms as keyof typeof PAYMENT_TERMS_LABELS]}
              </p>
            </div>
          </div>

          {/* Notes / Terms */}
          {content.notes && (
            <Section title="Terms & Notes">
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                {content.notes}
              </p>
            </Section>
          )}

          {/* Signature Block */}
          {!isSigned ? (
            <SignatureBlock slug={slug} />
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 p-8">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900">Proposal accepted</h3>
              </div>
              <p className="text-gray-500 text-sm">
                Signed by{" "}
                <strong className="text-gray-700">{p.signatures!.signer_name}</strong>{" "}
                on{" "}
                {new Date(p.signatures!.signed_at).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">{title}</h2>
      {children}
    </div>
  );
}
