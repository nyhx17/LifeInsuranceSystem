"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search, Loader2, Users } from "lucide-react";
import { customersApi, ApiError } from "@/services/api";
import type { Customer, CustomerInput } from "@/types";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui";
import Modal from "@/components/Modal";
import ConfirmDialog from "@/components/ConfirmDialog";
import Toast, { type ToastData } from "@/components/Toast";
import { formatDate } from "@/lib/format";

// Bentuk form (semua string agar mudah dikontrol input).
interface FormState {
  fullName: string;
  email: string;
  phone: string;
  address: string;
}

const emptyForm: FormState = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<ToastData | null>(null);

  // State modal form (tambah/edit).
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<FormState>>({});
  const [submitting, setSubmitting] = useState(false);

  // State konfirmasi hapus.
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setCustomers(await customersApi.getAll());
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Gagal memuat data customer."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  // Filter pencarian: nama, email, atau telepon.
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone ?? "").toLowerCase().includes(q)
    );
  }, [customers, search]);

  // --- Buka modal tambah ---
  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setModalOpen(true);
  }

  // --- Buka modal edit ---
  function openEdit(c: Customer) {
    setEditing(c);
    setForm({
      fullName: c.fullName,
      email: c.email,
      phone: c.phone ?? "",
      address: c.address ?? "",
    });
    setFormErrors({});
    setModalOpen(true);
  }

  // Validasi field wajib + format email.
  function validate(): boolean {
    const errs: Partial<FormState> = {};
    if (!form.fullName.trim()) errs.fullName = "Nama lengkap wajib diisi.";
    if (!form.email.trim()) {
      errs.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = "Format email tidak valid.";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // --- Submit form (tambah / edit) ---
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const payload: CustomerInput = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      address: form.address.trim() || null,
    };

    setSubmitting(true);
    try {
      if (editing) {
        await customersApi.update(editing.id, payload);
        setToast({ kind: "success", message: "Customer berhasil diperbarui." });
      } else {
        await customersApi.create(payload);
        setToast({ kind: "success", message: "Customer berhasil ditambahkan." });
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setToast({
        kind: "error",
        message:
          err instanceof ApiError ? err.message : "Gagal menyimpan customer.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  // --- Hapus customer ---
  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await customersApi.remove(deleteTarget.id);
      setToast({ kind: "success", message: "Customer berhasil dihapus." });
      setDeleteTarget(null);
      await load();
    } catch (err) {
      // Backend membalas 409 jika customer masih punya polis.
      setToast({
        kind: "error",
        message:
          err instanceof ApiError ? err.message : "Gagal menghapus customer.",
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
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, atau telepon..."
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm text-gray-900 outline-none focus:border-[#1e3a5f] focus:ring-1 focus:ring-[#1e3a5f]"
          />
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1e3a5f] px-4 py-2 text-sm font-medium text-white hover:bg-[#162c48]"
        >
          <Plus className="h-4 w-4" />
          Add Customer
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
              search
                ? "Tidak ada customer yang cocok dengan pencarian."
                : "Belum ada customer. Klik \"Add Customer\" untuk menambah."
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Address</th>
                  <th className="px-4 py-3">Created At</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">{c.id}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {c.fullName}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{c.email}</td>
                    <td className="px-4 py-3 text-gray-700">
                      {c.phone || "-"}
                    </td>
                    <td className="max-w-[220px] truncate px-4 py-3 text-gray-700">
                      {c.address || "-"}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100 hover:text-[#1e3a5f]"
                          aria-label="Edit"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(c)}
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

      {/* Ringkasan jumlah */}
      {!loading && !error && filtered.length > 0 && (
        <p className="flex items-center gap-1.5 text-xs text-gray-400">
          <Users className="h-3.5 w-3.5" />
          Menampilkan {filtered.length} dari {customers.length} customer
        </p>
      )}

      {/* Modal tambah/edit */}
      <Modal
        open={modalOpen}
        title={editing ? "Edit Customer" : "Add Customer"}
        onClose={() => (submitting ? undefined : setModalOpen(false))}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            label="Full Name"
            required
            value={form.fullName}
            error={formErrors.fullName}
            onChange={(v) => setForm({ ...form, fullName: v })}
          />
          <Field
            label="Email"
            required
            type="email"
            value={form.email}
            error={formErrors.email}
            onChange={(v) => setForm({ ...form, email: v })}
          />
          <Field
            label="Phone"
            value={form.phone}
            onChange={(v) => setForm({ ...form, phone: v })}
          />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Address
            </label>
            <textarea
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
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
        title="Hapus Customer"
        message={
          deleteTarget
            ? `Yakin ingin menghapus "${deleteTarget.fullName}"? Tindakan ini tidak dapat dibatalkan.`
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
