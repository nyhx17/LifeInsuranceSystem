"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search, Loader2, ClipboardList } from "lucide-react";
import { claimsApi, policiesApi, customersApi, ApiError } from "@/services/api";
import type {
  Claim,
  ClaimInput,
  ClaimStatusName,
  Policy,
  Customer,
} from "@/types";
import { LoadingState, EmptyState, ErrorState, Badge } from "@/components/ui";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import Toast, { type ToastData } from "@/components/Toast";
import { formatIDR, formatDate } from "@/lib/format";
import {
  claimStatusOptions,
  claimStatusToInt,
  claimStatusBadge,
} from "@/lib/status";

// Bentuk form (string agar mudah dikontrol input).
interface FormState {
  policyId: string;
  claimNumber: string;
  claimAmount: string;
  description: string;
  status: ClaimStatusName;
  claimDate: string;
}

const emptyForm: FormState = {
  policyId: "",
  claimNumber: "",
  claimAmount: "",
  description: "",
  status: "Pending",
  claimDate: "",
};

export default function ClaimsPage() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | ClaimStatusName>("");
  const [toast, setToast] = useState<ToastData | null>(null);

  // Modal form.
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Claim | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  // Konfirmasi hapus.
  const [deleteTarget, setDeleteTarget] = useState<Claim | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      // Ambil claims + policies + customers paralel untuk tampilan relasi.
      const [cl, p, c] = await Promise.all([
        claimsApi.getAll(),
        policiesApi.getAll(),
        customersApi.getAll(),
      ]);
      setClaims(cl);
      setPolicies(p);
      setCustomers(c);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Gagal memuat data klaim."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // Peta id customer -> nama.
  const customerName = useMemo(() => {
    const map = new Map<number, string>();
    customers.forEach((c) => map.set(c.id, c.fullName));
    return map;
  }, [customers]);

  // Peta id policy -> { nomor polis, nama customer }.
  const policyInfo = useMemo(() => {
    const map = new Map<number, { number: string; customer: string }>();
    policies.forEach((p) =>
      map.set(p.id, {
        number: p.policyNumber,
        customer: customerName.get(p.customerId) ?? `#${p.customerId}`,
      })
    );
    return map;
  }, [policies, customerName]);

  // Filter pencarian + status.
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return claims.filter((cl) => {
      if (statusFilter && cl.status !== statusFilter) return false;
      if (!q) return true;
      const info = policyInfo.get(cl.policyId);
      const policyNumber = (info?.number ?? "").toLowerCase();
      const customer = (info?.customer ?? "").toLowerCase();
      return (
        cl.claimNumber.toLowerCase().includes(q) ||
        policyNumber.includes(q) ||
        customer.includes(q)
      );
    });
  }, [claims, search, statusFilter, policyInfo]);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalOpen(true);
  }

  function openEdit(cl: Claim) {
    setEditing(cl);
    setForm({
      policyId: String(cl.policyId),
      claimNumber: cl.claimNumber,
      claimAmount: String(cl.claimAmount),
      description: cl.description ?? "",
      status: cl.status,
      claimDate: cl.claimDate,
    });
    setFormErrors({});
    setModalOpen(true);
  }

  function validate(): boolean {
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (!form.policyId) errs.policyId = "Policy wajib dipilih.";
    if (!form.claimNumber.trim()) errs.claimNumber = "Nomor klaim wajib diisi.";

    const amountNum = Number(form.claimAmount);
    if (!form.claimAmount.trim()) {
      errs.claimAmount = "Jumlah klaim wajib diisi.";
    } else if (isNaN(amountNum) || amountNum <= 0) {
      errs.claimAmount = "Jumlah klaim harus lebih besar dari nol.";
    }

    if (!form.claimDate) errs.claimDate = "Tanggal klaim wajib diisi.";

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const payload: ClaimInput = {
      policyId: Number(form.policyId),
      claimNumber: form.claimNumber.trim(),
      claimAmount: Number(form.claimAmount),
      description: form.description.trim() || null,
      status: claimStatusToInt[form.status],
      claimDate: form.claimDate,
    };

    setSubmitting(true);
    try {
      if (editing) {
        await claimsApi.update(editing.id, payload);
        setToast({ kind: "success", message: "Klaim berhasil diperbarui." });
      } else {
        await claimsApi.create(payload);
        setToast({ kind: "success", message: "Klaim berhasil ditambahkan." });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setToast({
        kind: "error",
        message: err instanceof ApiError ? err.message : "Gagal menyimpan klaim.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await claimsApi.remove(deleteTarget.id);
      setToast({ kind: "success", message: "Klaim berhasil dihapus." });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setToast({
        kind: "error",
        message: err instanceof ApiError ? err.message : "Gagal menghapus klaim.",
      });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header + aksi */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor klaim, polis, customer..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm text-gray-900 outline-none focus:border-[#1e3a5f] focus:ring-1 focus:ring-[#1e3a5f]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "" | ClaimStatusName)
            }
            className="rounded-lg border border-gray-300 py-2 px-3 text-sm text-gray-900 outline-none focus:border-[#1e3a5f] focus:ring-1 focus:ring-[#1e3a5f]"
          >
            <option value="">Semua Status</option>
            {claimStatusOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#162c48]"
        >
          <Plus className="h-4 w-4" />
          Add Claim
        </button>
      </div>

      {/* Tabel */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : filtered.length === 0 ? (
          <EmptyState
            label={
              search || statusFilter
                ? "Tidak ada klaim yang cocok dengan filter."
                : "Belum ada klaim. Klik \"Add Claim\" untuk menambah."
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Claim Number</th>
                  <th className="px-4 py-3">Policy Number</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Claim Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((cl) => {
                  const info = policyInfo.get(cl.policyId);
                  return (
                    <tr key={cl.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-500">{cl.id}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {cl.claimNumber}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {info?.number ?? `#${cl.policyId}`}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {info?.customer ?? "-"}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {formatIDR(cl.claimAmount)}
                      </td>
                      <td className="max-w-[220px] truncate px-4 py-3 text-gray-700">
                        {cl.description || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={claimStatusBadge(cl.status)}>
                          {cl.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {formatDate(cl.claimDate)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(cl)}
                            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-[#1e3a5f]"
                            aria-label="Edit"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(cl)}
                            className="rounded-md p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600"
                            aria-label="Delete"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ringkasan */}
      {!loading && !error && filtered.length > 0 && (
        <p className="flex items-center gap-1.5 text-xs text-gray-400">
          <ClipboardList className="h-3.5 w-3.5" />
          Menampilkan {filtered.length} dari {claims.length} klaim
        </p>
      )}

      {/* Modal tambah/edit */}
      <Modal
        open={modalOpen}
        title={editing ? "Edit Claim" : "Add Claim"}
        onClose={() => (submitting ? undefined : setModalOpen(false))}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Policy dropdown */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Policy <span className="text-red-500">*</span>
            </label>
            <select
              value={form.policyId}
              onChange={(e) => setForm({ ...form, policyId: e.target.value })}
              className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 outline-none focus:ring-1 ${
                formErrors.policyId
                  ? "border-red-400 focus:border-red-400 focus:ring-red-400"
                  : "border-gray-300 focus:border-[#1e3a5f] focus:ring-[#1e3a5f]"
              }`}
            >
              <option value="">— Pilih polis —</option>
              {policies.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.policyNumber} — {customerName.get(p.customerId) ?? `#${p.customerId}`}
                </option>
              ))}
            </select>
            {formErrors.policyId && (
              <p className="mt-1 text-xs text-red-600">{formErrors.policyId}</p>
            )}
            {policies.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                Belum ada polis. Tambahkan polis terlebih dahulu.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Claim Number"
              required
              value={form.claimNumber}
              error={formErrors.claimNumber}
              onChange={(v) => setForm({ ...form, claimNumber: v })}
            />
            <Field
              label="Claim Amount (IDR)"
              required
              type="number"
              value={form.claimAmount}
              error={formErrors.claimAmount}
              onChange={(v) => setForm({ ...form, claimAmount: v })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ClaimStatusName })
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1e3a5f] focus:ring-1 focus:ring-[#1e3a5f]"
              >
                {claimStatusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <Field
              label="Claim Date"
              required
              type="date"
              value={form.claimDate}
              error={formErrors.claimDate}
              onChange={(v) => setForm({ ...form, claimDate: v })}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1e3a5f] focus:ring-1 focus:ring-[#1e3a5f]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#162c48] disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {editing ? "Simpan Perubahan" : "Tambah"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Konfirmasi hapus */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title="Hapus Klaim"
        message={
          deleteTarget
            ? `Yakin ingin menghapus klaim "${deleteTarget.claimNumber}"? Tindakan ini tidak dapat dibatalkan.`
            : ""
        }
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => (deleting ? undefined : setDeleteTarget(null))}
      />

      {/* Notifikasi */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

// Komponen input teks dengan label + pesan error.
function Field({
  label,
  value,
  onChange,
  required,
  type = "text",
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
  error?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type={type}
        value={value}
        min={type === "number" ? 0 : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 outline-none focus:ring-1 ${
          error
            ? "border-red-400 focus:border-red-400 focus:ring-red-400"
            : "border-gray-300 focus:border-[#1e3a5f] focus:ring-[#1e3a5f]"
        }`}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
