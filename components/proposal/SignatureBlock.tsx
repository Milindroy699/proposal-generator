"use client";

import { useState } from "react";

export default function SignatureBlock({ slug }: { slug: string }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSign(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch(`/api/proposals/${slug}/sign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ signerName: name }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Failed to sign");
      setLoading(false);
      return;
    }

    setDone(true);
    // Reload the page to show the signed state
    window.location.reload();
  }

  if (done) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-2">
        Accept this proposal
      </h2>
      <p className="text-gray-500 text-sm mb-6">
        By typing your full name below, you agree to the terms and scope outlined
        in this proposal.
      </p>

      <form onSubmit={handleSign} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full name (digital signature)
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            placeholder="Jane Smith"
          />
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !name.trim()}
          className="w-full py-3 px-4 bg-brand-600 text-white rounded-lg font-semibold text-sm hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Signing..." : "Accept & Sign"}
        </button>

        <p className="text-xs text-gray-400 text-center">
          This constitutes a legally binding digital signature.
        </p>
      </form>
    </div>
  );
}
