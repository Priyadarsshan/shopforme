"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Package, ShoppingCart, FolderTree, Tag, FileText, MessageSquare, Settings, Image as ImageIcon, LogOut, Layers, Ticket, Users, LayoutGrid } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import toast from "react-hot-toast";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/home-sections", label: "Home Page", icon: LayoutGrid },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/brands", label: "Brands", icon: Tag },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/pages", label: "Pages", icon: Layers },
  { href: "/admin/blogs", label: "Blogs", icon: FileText },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }) {
  const { user, hasHydrated, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage || !hasHydrated) return;
    if (!user) router.push("/admin/login");
    else if (user.role !== "ADMIN") router.push("/");
  }, [user, hasHydrated, router, isLoginPage]);

  // The admin login page renders standalone, without the sidebar/guard.
  if (isLoginPage) return children;

  if (!hasHydrated) return <div className="p-10 text-sm text-gray-400">Loading...</div>;
  if (!user || user.role !== "ADMIN") return null;

  const handleLogout = async () => {
    await api.post("/api/auth/logout").catch(() => {});
    logout();
    toast.success("Logged out");
    router.push("/admin/login");
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      <aside className="w-56 shrink-0 border-r border-gray-100 py-6 px-3 hidden md:flex md:flex-col">
        <p className="text-xs font-semibold text-gray-400 uppercase px-3 mb-3">Admin Panel</p>
        <nav className="space-y-1 flex-1">
          {LINKS.map((l) => {
            const Icon = l.icon;
            const active = pathname === l.href;
            return (
              <Link key={l.href} href={l.href} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${active ? "bg-brand-50 text-brand-700" : "text-gray-600 hover:bg-gray-50"}`}>
                <Icon size={16} /> {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-gray-100 pt-3 mt-3">
          <p className="px-3 text-xs text-gray-400 mb-2 truncate">{user.name} · {user.email}</p>
          <button onClick={handleLogout} className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 w-full">
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </aside>
      <div className="flex-1 p-6 md:p-8 overflow-x-auto">{children}</div>
    </div>
  );
}
