"use client";
import { useEffect, useState } from "react";

type AdminProvider = {
  id: string;
  businessName: string;
  category?: { name: string };
  area: string;
  city: string;
  user?: { email: string; name: string };
  approved: boolean;
  verified: boolean;
  featured: boolean;
  tier: string;
};
type AdminRequest = {
  id: string;
  customerName: string;
  provider?: { businessName: string };
  status: string;
  createdAt: string;
};
type AdminPayment = {
  id: string;
  provider?: { businessName: string };
  method: string;
  reference?: string;
  amount: number;
  status: string;
};
type AdminStats = { providers: number; pending: number; approved: number; requests: number; revenue: number };

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [providers, setProviders] = useState<AdminProvider[]>([]);
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [payForm, setPayForm] = useState({ providerId: "", amount: "", method: "bKash", reference: "", tier: "PAID", paidUntil: "" });

  const load = async () => {
    const [s, p, r, pm] = await Promise.all([
      fetch("/api/admin/stats").then((x) => x.json()),
      fetch("/api/admin/providers").then((x) => x.json()),
      fetch("/api/admin/requests").then((x) => x.json()),
      fetch("/api/admin/payments").then((x) => x.json()),
    ]);
    setStats(s);
    setProviders(p.providers || []);
    setRequests(r.requests || []);
    setPayments(pm.payments || []);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const approve = async (id: string, approved: boolean) => {
    await fetch(`/api/providers/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ approved }) });
    load();
  };
  const toggleFeature = async (id: string, featured: boolean) => {
    await fetch(`/api/providers/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ featured }) });
    load();
  };
  const verify = async (id: string, verified: boolean) => {
    await fetch(`/api/providers/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ verified }) });
    load();
  };
  const recordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payForm, amount: Number(payForm.amount) }),
    });
    setPayForm({ providerId: "", amount: "", method: "bKash", reference: "", tier: "PAID", paidUntil: "" });
    load();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      <h1 className="text-2xl font-bold">Admin dashboard</h1>

      {stats && (
        <div className="grid sm:grid-cols-2 md:grid-cols-5 gap-3 stagger">
          {[
            { label: "Providers", value: stats.providers },
            { label: "Pending", value: stats.pending },
            { label: "Approved", value: stats.approved },
            { label: "Requests", value: stats.requests },
            { label: "Revenue (৳)", value: stats.revenue },
          ].map((s) => (
            <div key={s.label} className="bg-white border rounded-xl p-4">
              <div className="text-xs text-gray-500">{s.label}</div>
              <div className="text-2xl font-bold">{s.value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white border rounded-xl p-6">
        <h2 className="font-bold text-lg mb-3">Providers</h2>
        <div className="space-y-2">
          {providers.map((p) => (
            <div key={p.id} className="border rounded p-3 text-sm flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold">{p.businessName}</span>
                <span className="text-gray-500 ml-2">{p.category?.name} · {p.area}, {p.city}</span>
                <span className="text-gray-400 ml-2">{p.user?.email}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className={`px-2 py-0.5 rounded text-xs ${p.approved ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{p.approved ? "Approved" : "Pending"}</span>
                <span className="px-2 py-0.5 rounded text-xs bg-gray-100">{p.tier}</span>
                <button onClick={() => approve(p.id, !p.approved)} className="bg-blue-600 text-white px-2 py-1 rounded text-xs">{p.approved ? "Unapprove" : "Approve"}</button>
                <button onClick={() => verify(p.id, !p.verified)} className="bg-gray-700 text-white px-2 py-1 rounded text-xs">{p.verified ? "Unverify" : "Verify"}</button>
                <button onClick={() => toggleFeature(p.id, !p.featured)} className="bg-amber-600 text-white px-2 py-1 rounded text-xs">{p.featured ? "Unfeature" : "Feature"}</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border rounded-xl p-6">
        <h2 className="font-bold text-lg mb-3">Record listing payment / upgrade</h2>
        <form onSubmit={recordPayment} className="grid sm:grid-cols-3 gap-3 text-sm">
          <select required className="border rounded px-3 py-2" value={payForm.providerId} onChange={(e) => setPayForm({ ...payForm, providerId: e.target.value })}>
            <option value="">Select provider</option>
            {providers.map((p) => <option key={p.id} value={p.id}>{p.businessName}</option>)}
          </select>
          <input required type="number" placeholder="Amount (৳)" className="border rounded px-3 py-2" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} />
          <input placeholder="Method" className="border rounded px-3 py-2" value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })} />
          <input placeholder="Reference" className="border rounded px-3 py-2" value={payForm.reference} onChange={(e) => setPayForm({ ...payForm, reference: e.target.value })} />
          <select className="border rounded px-3 py-2" value={payForm.tier} onChange={(e) => setPayForm({ ...payForm, tier: e.target.value })}>
            <option value="FREE">Free</option>
            <option value="PAID">Paid</option>
            <option value="FEATURED">Featured</option>
          </select>
          <input type="date" className="border rounded px-3 py-2" value={payForm.paidUntil} onChange={(e) => setPayForm({ ...payForm, paidUntil: e.target.value })} />
          <button className="bg-emerald-600 text-white px-4 py-2 rounded font-semibold sm:col-span-3">Record payment</button>
        </form>
        <div className="mt-4 space-y-1 text-sm">
          {payments.map((pm) => (
            <div key={pm.id} className="border-b last:border-0 py-1 flex justify-between">
              <span>{pm.provider?.businessName} · {pm.method} · {pm.reference}</span>
              <span>৳{pm.amount} · {pm.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border rounded-xl p-6">
        <h2 className="font-bold text-lg mb-3">Recent requests</h2>
        <div className="space-y-2 text-sm">
          {requests.slice(0, 20).map((r) => (
            <div key={r.id} className="border-b last:border-0 py-2 flex justify-between flex-wrap gap-2">
              <span>{r.customerName} → {r.provider?.businessName}</span>
              <span className="text-gray-500">{r.status} · {new Date(r.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
