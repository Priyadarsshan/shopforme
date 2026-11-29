"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";

const emptyForm = { name: "", email: "", password: "", role: "USER", phone: "" };

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = () => api.get("/api/users/admin/all").then(({ data }) => setUsers(data.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm); setEditing({}); };
  const openEdit = (u) => { setForm({ name: u.name, email: u.email, password: "", role: u.role, phone: u.phone || "" }); setEditing(u); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing.id) {
        await api.patch(`/api/users/admin/${editing.id}`, { name: form.name, email: form.email, role: form.role, phone: form.phone });
        toast.success("User updated");
      } else {
        await api.post("/api/users/admin", form);
        toast.success("User created");
      }
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const handleToggle = async (id) => {
    await api.patch(`/api/users/admin/${id}/toggle-active`);
    toast.success("User status updated");
    load();
  };

  const handleDelete = async (u) => {
    if (u.role === "ADMIN") return toast.error("Admin accounts can't be deleted here.");
    if (!confirm(`Delete ${u.name}? This cannot be undone.`)) return;
    try {
      await api.delete(`/api/users/admin/${u.id}`);
      toast.success("User deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Users</h1>
        <button onClick={openNew} className="flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg">
          <Plus size={16} /> Add User
        </button>
      </div>

      <div className="border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Joined</th><th className="p-3">Status</th><th className="p-3"></th></tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3 text-gray-500">{u.email}</td>
                <td className="p-3">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${u.role === "ADMIN" ? "bg-purple-50 text-purple-600" : "bg-gray-100 text-gray-600"}`}>{u.role}</span>
                </td>
                <td className="p-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="p-3">
                  <button
                    onClick={() => handleToggle(u.id)}
                    disabled={u.role === "ADMIN"}
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full disabled:opacity-40 ${u.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}
                  >
                    {u.isActive ? "Active" : "Deactivated"}
                  </button>
                </td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => openEdit(u)} className="text-gray-400 hover:text-brand-600"><Pencil size={15} /></button>
                  <button onClick={() => handleDelete(u)} disabled={u.role === "ADMIN"} className="text-gray-400 hover:text-red-500 disabled:opacity-30"><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-lg">{editing.id ? "Edit User" : "New User"}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <input placeholder="Full name" required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input type="email" placeholder="Email" required className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input placeholder="Phone (optional)" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              {!editing.id && (
                <input type="password" placeholder="Password" required minLength={6} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              )}
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="USER">Customer</option>
                <option value="ADMIN">Admin</option>
              </select>
              <button type="submit" className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg">
                {editing.id ? "Save Changes" : "Create User"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
