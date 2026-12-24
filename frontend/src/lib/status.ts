// Pemetaan enum status antara nama (UI) dan integer (request backend).
// Nilai integer diverifikasi dari deklarasi enum di backend:
//   PolicyStatus { Active=0, Inactive=1, Expired=2 }
//   ClaimStatus  { Pending=0, Approved=1, Rejected=2 }

import type { PolicyStatusName, ClaimStatusName } from "@/types";

export const policyStatusToInt: Record<PolicyStatusName, number> = {
  Active: 0,
  Inactive: 1,
  Expired: 2,
};

export const policyStatusOptions: PolicyStatusName[] = [
  "Active",
  "Inactive",
  "Expired",
];

export const claimStatusToInt: Record<ClaimStatusName, number> = {
  Pending: 0,
  Approved: 1,
  Rejected: 2,
};

export const claimStatusOptions: ClaimStatusName[] = [
  "Pending",
  "Approved",
  "Rejected",
];

// Kelas Tailwind untuk badge status (warna sesuai makna).
export function policyStatusBadge(status: PolicyStatusName): string {
  switch (status) {
    case "Active":
      return "bg-green-100 text-green-700 ring-green-600/20";
    case "Inactive":
      return "bg-gray-100 text-gray-600 ring-gray-500/20";
    case "Expired":
      return "bg-red-100 text-red-700 ring-red-600/20";
  }
}

export function claimStatusBadge(status: ClaimStatusName): string {
  switch (status) {
    case "Pending":
      return "bg-amber-100 text-amber-700 ring-amber-600/20";
    case "Approved":
      return "bg-green-100 text-green-700 ring-green-600/20";
    case "Rejected":
      return "bg-red-100 text-red-700 ring-red-600/20";
  }
}
