"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

type Me = { id: string; name: string; role: string } | null;

export default function Nav() {
  const [me, setMe] = useState<Me>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setMe(d.user)).catch(() => {});
  }, []);

  const links = [
    { href: "/", label: "Home" },
    { href: "/providers", label: "Find Services" },
    { href: "/categories", label: "Categories" },
  ];

  return (
    <header className="border-b bg-white sticky top-0 z-30 animate-slide-down">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-bold text-emerald-700 text-lg">ShebaBazar</Link>
        <nav className="hidden md:flex gap-6 text-sm">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-emerald-700">{l.label}</Link>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-3 text-sm">
          {me ? (
            <>
              {me.role === "PROVIDER" && <Link href="/provider/dashboard" className="hover:text-emerald-700">Dashboard</Link>}
              {me.role === "ADMIN" && <Link href="/admin" className="hover:text-emerald-700">Admin</Link>}
              <span className="text-gray-600">{me.name}</span>
              <button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); location.reload(); }} className="text-red-600">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-emerald-700">Login</Link>
              <Link href="/register" className="bg-emerald-600 text-white px-3 py-1.5 rounded">Join as Provider</Link>
            </>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="md:hidden border-t px-4 py-3 flex flex-col gap-2 text-sm bg-white">
          {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>)}
          {me ? (
            <>
              {me.role === "PROVIDER" && <Link href="/provider/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>}
              {me.role === "ADMIN" && <Link href="/admin" onClick={() => setOpen(false)}>Admin</Link>}
              <button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); location.reload(); }} className="text-left text-red-600">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setOpen(false)}>Login</Link>
              <Link href="/register" onClick={() => setOpen(false)}>Join as Provider</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
