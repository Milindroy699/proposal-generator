export type ProposalStatus =
  | "draft"
  | "sent"
  | "viewed"
  | "signed"
  | "completed";

export type PaymentTerms = "50_upfront" | "100_upfront" | "milestone";

export interface Client {
  id: string;
  user_id: string;
  name: string;
  company: string;
  email: string;
  created_at: string;
}

export interface Proposal {
  id: string;
  user_id: string;
  client_id: string;
  slug: string;
  title: string;
  status: ProposalStatus;
  created_at: string;
  sent_at: string | null;
  viewed_at: string | null;
  clients?: Client;
  proposal_content?: ProposalContent;
  signatures?: Signature;
}

export interface ProposalContent {
  id: string;
  proposal_id: string;
  project_description: string;
  scope: string;
  deliverables: string;
  timeline: string;
  price: number;
  payment_terms: PaymentTerms;
  notes: string | null;
}

export interface Signature {
  id: string;
  proposal_id: string;
  signer_name: string;
  signed_at: string;
  ip_address: string | null;
}

export interface ProposalWithDetails extends Proposal {
  clients: Client;
  proposal_content: ProposalContent;
  signatures?: Signature;
}

export const PAYMENT_TERMS_LABELS: Record<PaymentTerms, string> = {
  "50_upfront": "50% upfront, 50% on completion",
  "100_upfront": "100% upfront",
  milestone: "Milestone-based",
};

export const STATUS_LABELS: Record<ProposalStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  viewed: "Viewed",
  signed: "Signed",
  completed: "Completed",
};

export const STATUS_COLORS: Record<ProposalStatus, string> = {
  draft: "bg-gray-100 text-gray-700",
  sent: "bg-blue-100 text-blue-700",
  viewed: "bg-yellow-100 text-yellow-700",
  signed: "bg-purple-100 text-purple-700",
  completed: "bg-emerald-100 text-emerald-700",
};
