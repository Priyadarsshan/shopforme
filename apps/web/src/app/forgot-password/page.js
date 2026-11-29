"use client";

import { useState } from "react";
import Link from "next/link";
import api from "@/lib/api";
import toast from "react-hot-toast";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/forgot-password", { email });
      setSent(true);
      if (data.data?.resetUrl) setDevResetUrl(data.data.resetUrl); // dev-only, until email is wired up
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-x py-16 max-w-md">
      <h1 className="text-2xl font-bold mb-1">Forgot Password</h1>
      <p className="text-gray-500 text-sm mb-8">Enter your email and we&apos;ll send you a reset link.</p>

      {sent ? (
        <div className="space-y-4">
          <p className="text-sm text-green-700 bg-green-50 border border-green-100 rounded-lg p-3">
            If an account exists for that email, a reset link has been generated.
          </p>
          {devResetUrl && (
            <div className="text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded-lg p-3">
              <p className="font-semibold mb-1">Dev mode — no email service configured yet:</p>
              <a href={devResetUrl} className="underline break-all">{devResetUrl}</a>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          <button disabled={loading} type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl">
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
      )}

      <p className="text-sm text-gray-500 mt-6 text-center">
        <Link href="/login" className="text-brand-700 font-semibold">Back to log in</Link>
      </p>
    </div>
  );
}
