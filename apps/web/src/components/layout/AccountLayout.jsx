"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import toast from "react-hot-toast";

const LINKS = [
  { href: "/account", label: "Profile" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/wishlist", label: "Wishlist" },
];

export default function AccountLayout({ children }) {
  const { user, logout, hasHydrated } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!hasHydrated) return;
    if (!user) router.push(`/login?redirect=${pathname}`);
  }, [user, hasHydrated, router, pathname]);

  const handleLogout = async () => {
    await api.post("/api/auth/logout").catch(() => {});
    logout();
    toast.success("Logged out");
    router.push("/");
  };

  if (!hasHydrated) return <div className="container-x py-16 text-sm text-gray-400">Loading...</div>;
  if (!user) return null;

  return (
    <div className="container-x py-10">
      <div className="grid md:grid-cols-4 gap-8">
        <aside className="space-y-1">
          {LINKS.map((l) => (
            <Link
              key={l.href} href={l.href}
              className={`block px-4 py-2.5 rounded-lg text-sm font-medium ${pathname === l.href ? "bg-brand-50 text-brand-700" : "text-gray-600 hover:bg-gray-50"}`}
            >
              {l.label}
            </Link>
          ))}
          <button onClick={handleLogout} className="block w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50">
            Log Out
          </button>
        </aside>
        <div className="md:col-span-3">{children}</div>
      </div>
    </div>
  );
}
