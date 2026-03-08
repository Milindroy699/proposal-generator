"use client";

import { useEffect } from "react";
import type { ProposalStatus } from "@/types";

export default function ViewTracker({
  slug,
  status,
}: {
  slug: string;
  status: ProposalStatus;
}) {
  useEffect(() => {
    // Only update from 'sent' → 'viewed'
    if (status === "sent") {
      fetch(`/api/proposals/${slug}/view`, { method: "POST" }).catch(() => {
        // Non-critical — ignore errors
      });
    }
  }, [slug, status]);

  return null;
}
