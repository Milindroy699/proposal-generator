"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function MarkSentButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleMarkSent() {
    setLoading(true);
    await fetch(`/api/proposals/${slug}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "sent" }),
    });
    router.refresh();
    setLoading(false);
  }

  return (
    <button
      onClick={handleMarkSent}
      disabled={loading}
      className="px-3 py-1.5 text-sm bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-50"
    >
      {loading ? "Marking..." : "Mark as sent"}
    </button>
  );
}
