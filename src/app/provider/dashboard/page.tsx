"use client";
import { useEffect, useState } from "react";

type Profile = {
  id: string;
  businessName: string;
  description: string;
  categoryId: string;
  area: string;
  city: string;
  phone: string;
  whatsapp?: string | null;
  priceRange?: string | null;
  approved: boolean;
  tier: string;
  verified: boolean;
  featured: boolean;
};
type Req = {
  id: string;
  customerName: string;
  customerPhone: string;
  serviceDesc: string;
  area: string;
  paymentMethod: string;
  status: string;
  createdAt: string;
};

export default function ProviderDashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [requests, setRequests] = useState<Req[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  type FormState = {
    businessName: string;
    description: string;
    categoryId: string;
    area: string;
    city: string;
    phone: string;
    whatsapp: string;
    priceRange: string;
    photos: string[];
  };
  const [form, setForm] = useState<FormState>({
    businessName: "", description: "", categoryId: "", area: "", city: "", phone: "", whatsapp: "", priceRange: "", photos: [],
  });
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const load = async () => {
    const [p, r, c] = await Promise.all([
      fetch("/api/provider/mine").then((x) => x.json()),
      fetch("/api/requests").then((x) => x.json()),
      fetch("/api/categories").then((x) => x.json()),
    ]);
    setProfile(p.profile);
    setRequests(r.requests || []);
    setCategories(c.categories || []);
    setLoaded(true);
    if (p.profile) {
      setForm({
        businessName: p.profile.businessName,
        description: p.profile.description,
        categoryId: p.profile.categoryId,
        area: p.profile.area,
        city: p.profile.city,
        phone: p.profile.phone,
        whatsapp: p.profile.whatsapp || "",
        priceRange: p.profile.priceRange || "",
        photos: [],
      });
    } else {
      setForm({ businessName: "", description: "", categoryId: "", area: "", city: "", phone: "", whatsapp: "", priceRange: "", photos: [] });
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    const res = await fetch("/api/providers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    setSaving(false);
    if (res.ok) { setMsg("Profile saved. Awaiting admin approval if new."); load(); }
    else setMsg(data.error?.formErrors?.[0] || "Save failed");
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/requests/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    load();
  };

  if (!loaded) return <div className="max-w-6xl mx-auto px-4 py-8">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Provider dashboard</h1>
        {profile && (
          <span className={`text-sm px-3 py-1 rounded ${profile.approved ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
            {profile.approved ? "Approved" : "Pending approval"}
          </span>
        )}
      </div>

      {profile && (
        <div className="bg-white border rounded-xl p-4 text-sm grid sm:grid-cols-3 gap-2">
          <div><span className="text-gray-500">Listing tier:</span> {profile.tier}</div>
          <div><span className="text-gray-500">Verified:</span> {profile.verified ? "Yes" : "No"}</div>
          <div><span className="text-gray-500">Featured:</span> {profile.featured ? "Yes" : "No"}</div>
        </div>
      )}

      <form onSubmit={save} className="bg-white border rounded-xl p-6 space-y-3 animate-slide-up">
        <h2 className="font-bold text-lg">Your service profile</h2>
        <input required placeholder="Business name" className="w-full border rounded px-3 py-2" value={form.businessName || ""} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
        <textarea required placeholder="Description" className="w-full border rounded px-3 py-2" rows={4} value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <select required className="w-full border rounded px-3 py-2" value={form.categoryId || ""} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
          <option value="">Select category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div className="grid sm:grid-cols-2 gap-3">
          <input required placeholder="Area" className="border rounded px-3 py-2" value={form.area || ""} onChange={(e) => setForm({ ...form, area: e.target.value })} />
          <input required placeholder="City" className="border rounded px-3 py-2" value={form.city || ""} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <input required placeholder="Phone" className="border rounded px-3 py-2" value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input placeholder="WhatsApp number" className="border rounded px-3 py-2" value={form.whatsapp || ""} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
        </div>
        <input placeholder="Price range (e.g. ৳500-1500)" className="w-full border rounded px-3 py-2" value={form.priceRange || ""} onChange={(e) => setForm({ ...form, priceRange: e.target.value })} />
        {msg && <p className="text-sm text-emerald-700">{msg}</p>}
        <button disabled={saving} className="bg-emerald-600 text-white px-5 py-2.5 rounded font-semibold disabled:opacity-50">{saving ? "Saving..." : "Save profile"}</button>
      </form>

      <div className="bg-white border rounded-xl p-6 animate-slide-up">
        <h2 className="font-bold text-lg mb-3">Service requests (leads)</h2>
        {requests.length === 0 && <p className="text-gray-500 text-sm">No requests yet.</p>}
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r.id} className="border rounded p-4 text-sm">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-semibold">{r.customerName} · {r.customerPhone}</span>
                <span className={`px-2 py-0.5 rounded text-xs ${r.status === "COMPLETED" ? "bg-emerald-100 text-emerald-800" : r.status === "CANCELLED" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>{r.status}</span>
              </div>
              <p className="mt-1">{r.serviceDesc}</p>
              <p className="text-gray-500 mt-1">Area: {r.area} · Payment: {r.paymentMethod} · {new Date(r.createdAt).toLocaleDateString()}</p>
              {r.status === "PENDING" && (
                <div className="mt-2 flex gap-2">
                  <button onClick={() => updateStatus(r.id, "ACCEPTED")} className="bg-blue-600 text-white px-3 py-1 rounded text-xs">Accept</button>
                  <button onClick={() => updateStatus(r.id, "CANCELLED")} className="bg-red-600 text-white px-3 py-1 rounded text-xs">Cancel</button>
                </div>
              )}
              {r.status === "ACCEPTED" && (
                <button onClick={() => updateStatus(r.id, "COMPLETED")} className="mt-2 bg-emerald-600 text-white px-3 py-1 rounded text-xs">Mark completed (paid)</button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
