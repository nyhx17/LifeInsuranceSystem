"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search, Loader2, FileText } from "lucide-react";
import { policiesApi, customersApi, ApiError } from "@/services/api";
import type { Customer, Policy, PolicyInput, PolicyStatusName } from "@/types";
import { LoadingState, EmptyState, ErrorState, Badge } from "@/components/ui";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import Toast, { type ToastData } from "@/components/Toast";
import { formatIDR, formatDate } from "@/lib/format";
import {
  policyStatusOptions,
  policyStatusToInt,
  policyStatusBadge,
} from "@/lib/status";

// Bentuk form (string agar mudah dikontrol input).
interface FormState {
  customerId: string;
  policyNumber: string;
  policyType: string;
  premium: string;
  status: PolicyStatusName;
  startDate: string;
  endDate: string;
}

const emptyForm: FormState = {
  customerId: "",
  policyNumber: "",
  policyType: "",
  premium: "",
  status: "Active",
  startDate: "",
  endDate: "",
};

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | PolicyStatusName>("");
  const [toast, setToast] = useState<ToastData | null>(null);

  // Modal form.
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Policy | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  // Konfirmasi hapus.
  const [deleteTarget, setDeleteTarget] = useState<Policy | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      // Ambil policies + customers paralel (customers untuk tampilkan nama).
      const [p, c] = await Promise.all([
        policiesApi.getAll(),
        customersApi.getAll(),
      ]);
      setPolicies(p);
      setCustomers(c);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Gagal memuat data polis."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // Peta id customer -> nama, untuk tampilan tabel dan pencarian.
  const customerName = useMemo(() => {
    const map = new Map<number, string>();
    customers.forEach((c) => map.set(c.id, c.fullName));
    return map;
  }, [customers]);

  // Filter pencarian + status.
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return policies.filter((p) => {
      if (statusFilter && p.status !== statusFilter) return false;
      if (!q) return true;
      const name = (customerName.get(p.customerId) ?? "").toLowerCase();
      return (
        p.policyNumber.toLowerCase().includes(q) ||
        p.policyType.toLowerCase().includes(q) ||
        name.includes(q)
      );
    });
  }, [policies, search, statusFilter, customerName]);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalOpen(true);
  }

  function openEdit(p: Policy) {
    setEditing(p);
    setForm({
      customerId: String(p.customerId),
      policyNumber: p.policyNumber,
      policyType: p.policyType,
      premium: String(p.premium),
      status: p.status,
      startDate: p.startDate,
      endDate: p.endDate,
    });
    setFormErrors({});
    setModalOpen(true);
  }

  function validate(): boolean {
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (!form.customerId) errs.customerId = "Customer wajib dipilih.";
    if (!form.policyNumber.trim()) errs.policyNumber = "Nomor polis wajib diisi.";
    if (!form.policyType.trim()) errs.policyType = "Jenis polis wajib diisi.";

    const premiumNum = Number(form.premium);
    if (!form.premium.trim()) {
      errs.premium = "Premi wajib diisi.";
    } else if (isNaN(premiumNum) || premiumNum <= 0) {
      errs.premium = "Premi harus berupa angka positif.";
    }

    if (!form.startDate) errs.startDate = "Tanggal mulai wajib diisi.";
    if (!form.endDate) errs.endDate = "Tanggal berakhir wajib diisi.";
    if (form.startDate && form.endDate && form.endDate <= form.startDate) {
      errs.endDate = "Tanggal berakhir harus setelah tanggal mulai.";
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const payload: PolicyInput = {
      customerId: Number(form.customerId),
      policyNumber: form.policyNumber.trim(),
      policyType: form.policyType.trim(),
      premium: Number(form.premium),
      status: policyStatusToInt[form.status],
      startDate: form.startDate,
      endDate: form.endDate,
    };

    setSubmitting(true);
    try {
      if (editing) {
        await policiesApi.update(editing.id, payload);
        setToast({ kind: "success", message: "Polis berhasil diperbarui." });
      } else {
        await policiesApi.create(payload);
        setToast({ kind: "success", message: "Polis berhasil ditambahkan." });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setToast({
        kind: "error",
        message: err instanceof ApiError ? err.message : "Gagal menyimpan polis.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await policiesApi.remove(deleteTarget.id);
      setToast({ kind: "success", message: "Polis berhasil dihapus." });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      // Backend membalas 409 jika polis masih punya klaim.
      setToast({
        kind: "error",
        message: err instanceof ApiError ? err.message : "Gagal menghapus polis.",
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
              placeholder="Cari nomor polis, customer, jenis..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm text-gray-900 outline-none focus:border-[#1e3a5f] focus:ring-1 focus:ring-[#1e3a5f]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "" | PolicyStatusName)
            }
            className="rounded-lg border border-gray-300 py-2 px-3 text-sm text-gray-900 outline-none focus:border-[#1e3a5f] focus:ring-1 focus:ring-[#1e3a5f]"
          >
            <option value="">Semua Status</option>
            {policyStatusOptions.map((s) => (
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
          Add Policy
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
                ? "Tidak ada polis yang cocok dengan filter."
                : "Belum ada polis. Klik \"Add Policy\" untuk menambah."
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Policy Number</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Premium</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Start Date</th>
                  <th className="px-4 py-3">End Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{p.id}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {p.policyNumber}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {customerName.get(p.customerId) ?? `#${p.customerId}`}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{p.policyType}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {formatIDR(p.premium)}
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={policyStatusBadge(p.status)}>
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {formatDate(p.startDate)}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {formatDate(p.endDate)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-[#1e3a5f]"
                          aria-label="Edit"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="rounded-md p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600"
                          aria-label="Delete"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Ringkasan */}
      {!loading && !error && filtered.length > 0 && (
        <p className="flex items-center gap-1.5 text-xs text-gray-400">
          <FileText className="h-3.5 w-3.5" />
          Menampilkan {filtered.length} dari {policies.length} polis
        </p>
      )}

      {/* Modal tambah/edit */}
      <Modal
        open={modalOpen}
        title={editing ? "Edit Policy" : "Add Policy"}
        onClose={() => (submitting ? undefined : setModalOpen(false))}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Customer dropdown */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Customer <span className="text-red-500">*</span>
            </label>
            <select
              value={form.customerId}
              onChange={(e) => setForm({ ...form, customerId: e.target.value })}
              className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-900 outline-none focus:ring-1 ${
                formErrors.customerId
                  ? "border-red-400 focus:border-red-400 focus:ring-red-400"
                  : "border-gray-300 focus:border-[#1e3a5f] focus:ring-[#1e3a5f]"
              }`}
            >
              <option value="">— Pilih customer —</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName}
                </option>
              ))}
            </select>
            {formErrors.customerId && (
              <p className="mt-1 text-xs text-red-600">{formErrors.customerId}</p>
            )}
            {customers.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                Belum ada customer. Tambahkan customer terlebih dahulu.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Policy Number"
              required
              value={form.policyNumber}
              error={formErrors.policyNumber}
              onChange={(v) => setForm({ ...form, policyNumber: v })}
            />
            <Field
              label="Policy Type"
              required
              value={form.policyType}
              error={formErrors.policyType}
              onChange={(v) => setForm({ ...form, policyType: v })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Premium (IDR)"
              required
              type="number"
              value={form.premium}
              error={formErrors.premium}
              onChange={(v) => setForm({ ...form, premium: v })}
            />
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as PolicyStatusName })
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#1e3a5f] focus:ring-1 focus:ring-[#1e3a5f]"
              >
                {policyStatusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Start Date"
              required
              type="date"
              value={form.startDate}
              error={formErrors.startDate}
              onChange={(v) => setForm({ ...form, startDate: v })}
            />
            <Field
              label="End Date"
              required
              type="date"
              value={form.endDate}
              error={formErrors.endDate}
              onChange={(v) => setForm({ ...form, endDate: v })}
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
        title="Hapus Polis"
        message={
          deleteTarget
            ? `Yakin ingin menghapus polis "${deleteTarget.policyNumber}"? Tindakan ini tidak dapat dibatalkan.`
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
