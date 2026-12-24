// Lapisan service API terpusat. Semua pemanggilan ke backend lewat sini,
// terpisah dari komponen UI.

import type {
  Customer,
  CustomerInput,
  Policy,
  PolicyInput,
  Claim,
  ClaimInput,
} from "@/types";

const BASE_URL = "http://localhost:5165";

// Error khusus agar UI bisa menampilkan pesan dari backend.
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// Helper umum untuk memanggil API dan menangani error.
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    // Gagal konek (backend mati / masalah jaringan / CORS).
    throw new ApiError(
      "Tidak dapat terhubung ke server. Pastikan backend berjalan di http://localhost:5165.",
      0
    );
  }

  if (!res.ok) {
    throw new ApiError(await extractError(res), res.status);
  }

  // 204 No Content tidak punya body.
  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

// Ambil pesan error yang ramah dari response backend.
async function extractError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data?.message === "string") return data.message;
    // Validasi [ApiController] mengembalikan objek "errors".
    if (data?.errors && typeof data.errors === "object") {
      const first = Object.values(data.errors)[0];
      if (Array.isArray(first) && first.length > 0) return String(first[0]);
    }
    if (typeof data?.title === "string") return data.title;
  } catch {
    // body bukan JSON
  }
  return `Terjadi kesalahan (HTTP ${res.status}).`;
}

// ---------- Customers ----------
export const customersApi = {
  getAll: () => request<Customer[]>("/api/Customers"),
  getById: (id: number) => request<Customer>(`/api/Customers/${id}`),
  create: (data: CustomerInput) =>
    request<Customer>("/api/Customers", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: number, data: CustomerInput) =>
    request<void>(`/api/Customers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  remove: (id: number) =>
    request<void>(`/api/Customers/${id}`, { method: "DELETE" }),
};

// ---------- Policies ----------
export const policiesApi = {
  getAll: () => request<Policy[]>("/api/Policies"),
  getById: (id: number) => request<Policy>(`/api/Policies/${id}`),
  create: (data: PolicyInput) =>
    request<Policy>("/api/Policies", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: number, data: PolicyInput) =>
    request<void>(`/api/Policies/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  remove: (id: number) =>
    request<void>(`/api/Policies/${id}`, { method: "DELETE" }),
};

// ---------- Claims ----------
export const claimsApi = {
  getAll: () => request<Claim[]>("/api/Claims"),
  getById: (id: number) => request<Claim>(`/api/Claims/${id}`),
  create: (data: ClaimInput) =>
    request<Claim>("/api/Claims", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: number, data: ClaimInput) =>
    request<void>(`/api/Claims/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  remove: (id: number) =>
    request<void>(`/api/Claims/${id}`, { method: "DELETE" }),
};
