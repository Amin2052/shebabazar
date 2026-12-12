"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      if (data.user.role === "ADMIN") router.push("/admin");
      else if (data.user.role === "PROVIDER") router.push("/provider/dashboard");
      else router.push("/");
      router.refresh();
    } else {
      setErr(data.error || "Login failed");
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 animate-fade-in">
      <h1 className="text-2xl font-bold mb-6 animate-slide-up">Login</h1>
      <form onSubmit={submit} className="bg-white border rounded-xl p-6 space-y-4 animate-scale-in">
        <input required type="email" placeholder="Email" className="w-full border rounded px-3 py-2" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input required type="password" placeholder="Password" className="w-full border rounded px-3 py-2" value={password} onChange={(e) => setPassword(e.target.value)} />
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button disabled={loading} className="w-full bg-emerald-600 text-white py-2.5 rounded font-semibold disabled:opacity-50">{loading ? "Logging in..." : "Login"}</button>
        <p className="text-sm text-gray-600 text-center">No account? <Link href="/register" className="text-emerald-700">Register</Link></p>
      </form>
    </div>
  );
}
