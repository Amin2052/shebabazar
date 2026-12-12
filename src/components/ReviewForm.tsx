"use client";
import { useState } from "react";

export default function ReviewForm({ providerId }: { providerId: string }) {
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [msg, setMsg] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ providerId, authorName, rating, comment }),
    });
    if (res.ok) {
      setMsg("Thanks for your review!");
      setAuthorName(""); setComment(""); setRating(5);
      setTimeout(() => location.reload(), 800);
    } else {
      setMsg("Could not submit review.");
    }
  };

  return (
    <form onSubmit={submit} className="space-y-2 mt-4">
      <h4 className="font-semibold">Leave a review</h4>
      <input required placeholder="Your name" className="w-full border rounded px-3 py-2 text-sm" value={authorName} onChange={(e) => setAuthorName(e.target.value)} />
      <select className="border rounded px-3 py-2 text-sm" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
        {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} star{r > 1 ? "s" : ""}</option>)}
      </select>
      <textarea placeholder="Comment (optional)" className="w-full border rounded px-3 py-2 text-sm" rows={2} value={comment} onChange={(e) => setComment(e.target.value)} />
      <button className="bg-gray-800 text-white px-4 py-2 rounded text-sm">Submit review</button>
      {msg && <p className="text-sm text-gray-600">{msg}</p>}
    </form>
  );
}
