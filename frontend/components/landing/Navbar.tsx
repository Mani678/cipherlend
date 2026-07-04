"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, ShieldCheck } from "lucide-react";

const LINKS = [
  { href: "#why-fhe", label: "Why FHE" },
  { href: "#features", label: "Features" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-ink-border/60 bg-ink/80 backdrop-blur-xl">
      <nav className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-display font-semibold text-ash">
          <ShieldCheck className="h-5 w-5 text-cipher" strokeWidth={1.8} />
          CipherLend
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="text-sm text-ash-muted hover:text-ash transition-colors">
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link href="/dashboard" className="btn-primary">
            Launch App
          </Link>
        </div>

        <button className="md:hidden text-ash" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-ink-border px-6 py-4 flex flex-col gap-4">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="text-ash-muted" onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
          <Link href="/dashboard" className="btn-primary justify-center">
            Launch App
          </Link>
        </div>
      )}
    </header>
  );
}
