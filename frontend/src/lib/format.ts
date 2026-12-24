// Fungsi bantu untuk format tampilan.

// Format angka menjadi Rupiah (IDR), mis. 5000000 -> "Rp 5.000.000".
export function formatIDR(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

// Format tanggal "YYYY-MM-DD" menjadi "DD MMM YYYY" (mis. "15 Feb 2025").
export function formatDate(value: string): string {
  if (!value) return "-";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}
