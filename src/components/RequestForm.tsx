"use client";
import { useState } from "react";

export default function RequestForm({ providerId, providerName }: { providerId: string; providerName: string }) {
  const [form, setForm] = useState({
    customerName: "", customerPhone: "", serviceDesc: "", preferredDate: "", area: "", paymentMethod: "COD",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, providerId }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatus("done");
      setMsg("Request sent! The provider will contact you on phone/WhatsApp.");
    } else {
      setStatus("error");
      setMsg(data.error?.formErrors?.[0] || data.error || "Something went wrong");
    }
  };

  if (status === "done") {
    return <div className="bg-emerald-50 border border-emerald-200 rounded p-4 text-emerald-800">{msg}</div>;
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <h3 className="font-bold text-lg">Request service from {providerName}</h3>
      <input required placeholder="Your name" className="w-full border rounded px-3 py-2" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
      <input required placeholder="Phone number" className="w-full border rounded px-3 py-2" value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} />
      <textarea required placeholder="What do you need?" className="w-full border rounded px-3 py-2" rows={3} value={form.serviceDesc} onChange={(e) => setForm({ ...form, serviceDesc: e.target.value })} />
      <input placeholder="Preferred date/time" className="w-full border rounded px-3 py-2" value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} />
      <input required placeholder="Your area" className="w-full border rounded px-3 py-2" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
      <select className="w-full border rounded px-3 py-2" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
        <option value="COD">Pay after service (COD)</option>
        <option value="BKASH">bKash</option>
        <option value="PREPAID">Prepaid</option>
      </select>
      {status === "error" && <p className="text-red-600 text-sm">{msg}</p>}
      <button disabled={status === "loading"} className="w-full bg-emerald-600 text-white py-2.5 rounded font-semibold disabled:opacity-50">
        {status === "loading" ? "Sending..." : "Send request"}
      </button>
    </form>
  );
}
