// Tipe data yang mencerminkan DTO response dari backend.
// Nama field mengikuti JSON dari API (camelCase).

export interface Customer {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  address: string | null;
  createdAt: string;
}

// Status polis dikembalikan backend sebagai string.
export type PolicyStatusName = "Active" | "Inactive" | "Expired";

export interface Policy {
  id: number;
  customerId: number;
  policyNumber: string;
  policyType: string;
  premium: number;
  status: PolicyStatusName;
  startDate: string; // format "YYYY-MM-DD"
  endDate: string;
}

// Status klaim dikembalikan backend sebagai string.
export type ClaimStatusName = "Pending" | "Approved" | "Rejected";

export interface Claim {
  id: number;
  policyId: number;
  claimNumber: string;
  claimAmount: number;
  description: string | null;
  status: ClaimStatusName;
  claimDate: string; // format "YYYY-MM-DD"
}

// --- Payload untuk create/update (request body) ---
// Backend menerima enum Status sebagai integer.

export interface CustomerInput {
  fullName: string;
  email: string;
  phone?: string | null;
  address?: string | null;
}

export interface PolicyInput {
  customerId: number;
  policyNumber: string;
  policyType: string;
  premium: number;
  status: number; // 0=Active, 1=Inactive, 2=Expired
  startDate: string;
  endDate: string;
}

export interface ClaimInput {
  policyId: number;
  claimNumber: string;
  claimAmount: number;
  description?: string | null;
  status: number; // 0=Pending, 1=Approved, 2=Rejected
  claimDate: string;
}
