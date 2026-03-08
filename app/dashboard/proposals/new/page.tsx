"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const PAYMENT_TERMS = [
  { value: "50_upfront", label: "50% upfront, 50% on completion" },
  { value: "100_upfront", label: "100% upfront" },
  { value: "milestone", label: "Milestone-based" },
];

export default function NewProposalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    clientName: "",
    clientCompany: "",
    clientEmail: "",
    title: "",
    projectDescription: "",
    scope: "",
    deliverables: "",
    timeline: "",
    price: "",
    paymentTerms: "50_upfront",
    notes: "",
  });

  function set(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/proposals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Something went wrong");
      setLoading(false);
      return;
    }

    router.push(`/dashboard/proposals/${data.slug}`);
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
          ← All proposals
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">New proposal</h1>
        <p className="text-gray-500 text-sm mt-1">
          Fill in the details and we&apos;ll generate a professional proposal page.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Client */}
        <section className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Client details</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Client name" required>
              <input
                type="text"
                value={form.clientName}
                onChange={(e) => set("clientName", e.target.value)}
                required
                className={inputCls}
                placeholder="Jane Smith"
              />
            </Field>
            <Field label="Company" required>
              <input
                type="text"
                value={form.clientCompany}
                onChange={(e) => set("clientCompany", e.target.value)}
                required
                className={inputCls}
                placeholder="Acme Corp"
              />
            </Field>
            <Field label="Client email" required className="col-span-2">
              <input
                type="email"
                value={form.clientEmail}
                onChange={(e) => set("clientEmail", e.target.value)}
                required
                className={inputCls}
                placeholder="jane@acmecorp.com"
              />
            </Field>
          </div>
        </section>

        {/* Project */}
        <section className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Project details</h2>
          <div className="space-y-4">
            <Field label="Proposal title" required>
              <input
                type="text"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                required
                className={inputCls}
                placeholder="Website Redesign — Q2 2026"
              />
            </Field>
            <Field label="Project description" required>
              <textarea
                value={form.projectDescription}
                onChange={(e) => set("projectDescription", e.target.value)}
                required
                rows={3}
                className={inputCls}
                placeholder="A brief overview of what this project is about..."
              />
            </Field>
            <Field label="Scope of work" required>
              <textarea
                value={form.scope}
                onChange={(e) => set("scope", e.target.value)}
                required
                rows={4}
                className={inputCls}
                placeholder="• Discovery and research&#10;• Design mockups&#10;• Development..."
              />
            </Field>
            <Field label="Deliverables" required>
              <textarea
                value={form.deliverables}
                onChange={(e) => set("deliverables", e.target.value)}
                required
                rows={4}
                className={inputCls}
                placeholder="• Figma design files&#10;• Live website&#10;• Documentation..."
              />
            </Field>
          </div>
        </section>

        {/* Pricing */}
        <section className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Pricing &amp; timeline</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Timeline" required>
              <input
                type="text"
                value={form.timeline}
                onChange={(e) => set("timeline", e.target.value)}
                required
                className={inputCls}
                placeholder="6 weeks"
              />
            </Field>
            <Field label="Total price (USD)" required>
              <input
                type="number"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                required
                min={1}
                step="0.01"
                className={inputCls}
                placeholder="5000"
              />
            </Field>
            <Field label="Payment terms" required className="col-span-2">
              <select
                value={form.paymentTerms}
                onChange={(e) => set("paymentTerms", e.target.value)}
                className={inputCls}
              >
                {PAYMENT_TERMS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Additional notes / terms" className="col-span-2">
              <textarea
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                rows={3}
                className={inputCls}
                placeholder="Any additional terms, conditions, or notes..."
              />
            </Field>
          </div>
        </section>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-lg">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <Link
            href="/dashboard"
            className="px-5 py-2.5 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 text-sm font-semibold bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-50"
          >
            {loading ? "Generating..." : "Generate proposal"}
          </button>
        </div>
      </form>
    </div>
  );
}

const inputCls =
  "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none";

function Field({
  label,
  required,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
