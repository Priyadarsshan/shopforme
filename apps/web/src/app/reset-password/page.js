"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import toast from "react-hot-toast";

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return toast.error("Passwords do not match.");
    if (!token || !email) return toast.error("Invalid or missing reset link.");

    setLoading(true);
    try {
      await api.post("/api/auth/reset-password", { email, token, newPassword });
      toast.success("Password reset! Please log in.");
      router.push("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset failed.");
    } finally {
      setLoading(false);
    }
  };

  if (!token || !email) {
    return (
      <div className="container-x py-16 max-w-md text-center">
        <p className="text-gray-500">This reset link is invalid or incomplete.</p>
        <Link href="/forgot-password" className="text-brand-700 font-semibold text-sm mt-3 inline-block">Request a new link</Link>
      </div>
    );
  }

  return (
    <div className="container-x py-16 max-w-md">
      <h1 className="text-2xl font-bold mb-1">Reset Password</h1>
      <p className="text-gray-500 text-sm mb-8">Resetting password for <span className="font-medium">{email}</span></p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="password" required minLength={6} placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        <input type="password" required placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        <button disabled={loading} type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl">
          {loading ? "Resetting..." : "Reset Password"}
        </button>
      </form>
    </div>
  );
}
