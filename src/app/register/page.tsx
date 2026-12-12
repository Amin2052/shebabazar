"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", role: "CUSTOMER" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      if (data.user.role === "PROVIDER") router.push("/provider/dashboard");
      else router.push("/");
      router.refresh();
    } else {
      setErr(typeof data.error === "string" ? data.error : "Registration failed");
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 animate-fade-in">
      <h1 className="text-2xl font-bold mb-6 animate-slide-up">Create account</h1>
      <form onSubmit={submit} className="bg-white border rounded-xl p-6 space-y-4 animate-scale-in">
        <input required placeholder="Full name" className="w-full border rounded px-3 py-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input required type="email" placeholder="Email" className="w-full border rounded px-3 py-2" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input required type="password" placeholder="Password (min 6)" className="w-full border rounded px-3 py-2" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <input placeholder="Phone" className="w-full border rounded px-3 py-2" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <select className="w-full border rounded px-3 py-2" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="CUSTOMER">I want to find services</option>
          <option value="PROVIDER">I want to offer services</option>
        </select>
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button disabled={loading} className="w-full bg-emerald-600 text-white py-2.5 rounded font-semibold disabled:opacity-50">{loading ? "Creating..." : "Register"}</button>
        <p className="text-sm text-gray-600 text-center">Already have an account? <Link href="/login" className="text-emerald-700">Login</Link></p>
      </form>
    </div>
  );
}
