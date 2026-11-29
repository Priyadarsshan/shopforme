"use client";

import { useState } from "react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { Mail, Phone, MapPin } from "lucide-react";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/api/contact", form);
      toast.success("Message sent! We'll get back to you soon.");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-x py-14">
      <h1 className="text-3xl font-bold mb-2">Contact Us</h1>
      <p className="text-gray-500 mb-10">We'd love to hear from you. Send us a message below.</p>

      <div className="grid md:grid-cols-3 gap-10">
        <div className="space-y-5 text-sm">
          <div className="flex gap-3"><Mail size={18} className="text-brand-600" /> <span>support@mystore.com</span></div>
          <div className="flex gap-3"><Phone size={18} className="text-brand-600" /> <span>+1 (555) 000-0000</span></div>
          <div className="flex gap-3"><MapPin size={18} className="text-brand-600" /> <span>123 Market Street, Your City</span></div>
        </div>

        <form onSubmit={handleSubmit} className="md:col-span-2 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input placeholder="Your name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
            <input type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
          </div>
          <input placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
          <textarea placeholder="Your message" required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm" />
          <button disabled={loading} type="submit" className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 rounded-xl">
            {loading ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
