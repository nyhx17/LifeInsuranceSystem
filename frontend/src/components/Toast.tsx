"use client";

import { useEffect } from "react";
import { CheckCircle2, XCircle, X } from "lucide-react";

export type ToastKind = "success" | "error";

export interface ToastData {
  kind: ToastKind;
  message: string;
}

// Notifikasi mengambang yang hilang otomatis setelah beberapa detik.
export default function Toast({
  toast,
  onClose,
}: {
  toast: ToastData | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;

  const success = toast.kind === "success";

  return (
    <div className="fixed bottom-6 right-6 z-[60] w-full max-w-sm">
      <div
        className={`flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg ${
          success
            ? "border-green-200 bg-green-50 text-green-800"
            : "border-red-200 bg-red-50 text-red-800"
        }`}
      >
        {success ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
        ) : (
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        )}
        <p className="flex-1 text-sm">{toast.message}</p>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 text-gray-400 hover:text-gray-600"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
