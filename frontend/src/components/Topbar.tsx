"use client";

import { usePathname } from "next/navigation";
import { Bell, UserCircle } from "lucide-react";

const titles: Record<string, string> = {
  "/": "Dashboard",
  "/customers": "Customers",
  "/policies": "Policies",
  "/claims": "Claims",
};

export default function Topbar() {
  const pathname = usePathname();
  const key = pathname === "/" ? "/" : "/" + pathname.split("/")[1];
  const title = titles[key] ?? "Dashboard";

  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
      <div>
        <p className="text-xs text-gray-400">Home / {title}</p>
        <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <UserCircle className="h-7 w-7 text-gray-400" />
          <span className="hidden sm:inline">Admin</span>
        </div>
      </div>
    </header>
  );
}
