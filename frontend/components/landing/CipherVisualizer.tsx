"use client";

import { useEffect, useState } from "react";

const HEX_CHARS = "0123456789abcdef";
const LABELS = ["salary", "income", "debt", "savings", "credit"];

function randomHex(length: number) {
  return Array.from({ length }, () => HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)]).join("");
}

/**
 * CipherVisualizer — the signature element of CipherLend's design system.
 * Renders a small row of "fields" that continuously scramble into fresh
 * hex ciphertext, visually literalizing the product's core claim: your
 * numbers become unreadable noise before they ever reach the chain.
 */
export function CipherVisualizer({ compact = false }: { compact?: boolean }) {
  // Start with a static placeholder so the server-rendered HTML and the
  // client's first render match exactly (Math.random() would otherwise
  // produce different strings on server vs. client and trigger a React
  // hydration mismatch). Real randomization kicks in after mount.
  const [ticks, setTicks] = useState<string[]>(() => LABELS.map(() => "000000000000"));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTicks(LABELS.map(() => randomHex(12)));
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      setTicks((prev) => prev.map((_, i) => (Math.random() > 0.3 ? randomHex(12) : prev[i])));
    }, 220);
    return () => clearInterval(interval);
  }, [mounted]);

  return (
    <div className={`glass-panel ${compact ? "p-4" : "p-6"} w-full max-w-md`} aria-hidden="true">
      <div className="flex items-center justify-between mb-3">
        <span className="eyebrow">encrypting locally</span>
        <span className="flex h-2 w-2 rounded-full bg-cipher animate-pulse" />
      </div>
      <div className="space-y-2 font-mono text-xs">
        {LABELS.map((label, i) => (
          <div key={label} className="flex items-center justify-between gap-3">
            <span className="text-ash-faint w-14 shrink-0">{label}</span>
            <span className="text-cipher/90 truncate tracking-tight animate-scramble">0x{ticks[i]}…</span>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t border-ink-border flex items-center gap-2 text-[11px] text-ash-muted">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-gold shrink-0">
          <path d="M12 2L4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6l-8-4z" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        never leaves your device unencrypted
      </div>
    </div>
  );
}
