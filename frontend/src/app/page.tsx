"use client";

import { useEffect, useState } from "react";
import { Users, FileText, ShieldCheck, ClipboardList } from "lucide-react";
import { customersApi, policiesApi, claimsApi, ApiError } from "@/services/api";
import type { Customer, Policy, Claim } from "@/types";
import {
  StatCard,
  Panel,
  LoadingState,
  ErrorState,
  EmptyState,
  Badge,
} from "@/components/ui";
import { formatIDR, formatDate } from "@/lib/format";
import { policyStatusBadge, claimStatusBadge } from "@/lib/status";

export default function DashboardPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      // Ambil ketiga data secara paralel.
      const [c, p, cl] = await Promise.all([
        customersApi.getAll(),
        policiesApi.getAll(),
        claimsApi.getAll(),
      ]);
      setCustomers(c);
      setPolicies(p);
      setClaims(cl);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Gagal memuat data dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (error) {
    return <ErrorState message={error} onRetry={load} />;
  }

  const activePolicies = policies.filter((p) => p.status === "Active").length;

  // Ambil 5 data terbaru (id terbesar = paling baru).
  const recent = <T extends { id: number }>(arr: T[]) =>
    [...arr].sort((a, b) => b.id - a.id).slice(0, 5);

  const recentCustomers = recent(customers);
  const recentPolicies = recent(policies);
  const recentClaims = recent(claims);

  return (
    <div className="space-y-6">
      {/* Kartu statistik */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Customers"
          value={customers.length}
          icon={<Users className="h-5 w-5" />}
          loading={loading}
        />
        <StatCard
          label="Total Policies"
          value={policies.length}
          icon={<FileText className="h-5 w-5" />}
          loading={loading}
        />
        <StatCard
          label="Active Policies"
          value={activePolicies}
          icon={<ShieldCheck className="h-5 w-5" />}
          loading={loading}
        />
        <StatCard
          label="Total Claims"
          value={claims.length}
          icon={<ClipboardList className="h-5 w-5" />}
          loading={loading}
        />
      </div>

      {loading ? (
        <LoadingState />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Recent Customers */}
          <Panel title="Recent Customers">
            {recentCustomers.length === 0 ? (
              <EmptyState label="Belum ada customer." />
            ) : (
              <ul className="divide-y divide-gray-100">
                {recentCustomers.map((c) => (
                  <li key={c.id} className="py-2.5">
                    <p className="text-sm font-medium text-gray-900">
                      {c.fullName}
                    </p>
                    <p className="text-xs text-gray-500">{c.email}</p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* Recent Policies */}
          <Panel title="Recent Policies">
            {recentPolicies.length === 0 ? (
              <EmptyState label="Belum ada polis." />
            ) : (
              <ul className="divide-y divide-gray-100">
                {recentPolicies.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {p.policyNumber}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatIDR(p.premium)}
                      </p>
                    </div>
                    <Badge className={policyStatusBadge(p.status)}>
                      {p.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* Recent Claims */}
          <Panel title="Recent Claims">
            {recentClaims.length === 0 ? (
              <EmptyState label="Belum ada klaim." />
            ) : (
              <ul className="divide-y divide-gray-100">
                {recentClaims.map((cl) => (
                  <li
                    key={cl.id}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {cl.claimNumber}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatIDR(cl.claimAmount)} · {formatDate(cl.claimDate)}
                      </p>
                    </div>
                    <Badge className={claimStatusBadge(cl.status)}>
                      {cl.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
