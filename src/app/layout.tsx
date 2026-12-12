import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "ShebaBazar - Local Service Marketplace Bangladesh",
  description: "Find trusted local service providers near you. COD-friendly. List your service and get customers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <Nav />
        <main className="min-h-[calc(100vh-7rem)]">{children}</main>
        <footer className="border-t bg-white mt-12">
          <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-gray-500 flex flex-col md:flex-row justify-between gap-2">
            <span>© 2026 ShebaBazar. Serving Bangladesh.</span>
            <span>COD-friendly · bKash · Nagad supported by providers</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
