"use client";

import { useState } from "react";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.patch("/api/users/profile", { name, phone });
      setUser(data.data);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await api.patch("/api/users/change-password", passwords);
      toast.success("Password changed");
      setPasswords({ currentPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Password change failed");
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-xl font-bold mb-5">My Profile</h1>
        <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Full Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Email</label>
            <input value={user?.email} disabled className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 text-gray-400" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
          </div>
          <button type="submit" className="bg-gray-900 text-white text-sm font-semibold px-5 py-2.5 rounded-lg">Save Changes</button>
        </form>
      </div>

      <div>
        <h2 className="text-lg font-bold mb-5">Change Password</h2>
        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
          <input type="password" placeholder="Current password" value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
          <input type="password" placeholder="New password" value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
          <button type="submit" className="bg-gray-900 text-white text-sm font-semibold px-5 py-2.5 rounded-lg">Update Password</button>
        </form>
      </div>
    </div>
  );
}
