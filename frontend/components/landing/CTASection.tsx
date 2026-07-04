"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck } from "lucide-react";

export function CTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="glass-panel relative overflow-hidden px-8 py-16 text-center border-cipher/30 shadow-cipher"
      >
        <div className="absolute inset-0 shimmer-bg animate-shimmer pointer-events-none" />
        <div className="relative">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ash max-w-2xl mx-auto">
            Find out what you qualify for, without giving up your numbers.
          </h2>
          <p className="mt-4 text-ash-muted max-w-xl mx-auto">
            Connect a wallet, encrypt your financials locally, and get an eligibility
            decision in minutes.
          </p>
          <div className="mt-8">
            <Link href="/dashboard" className="btn-primary">
              Launch CipherLend <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-ink-border">
      <div className="mx-auto max-w-7xl px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-ash font-display font-medium">
          <ShieldCheck className="h-4 w-4 text-cipher" />
          CipherLend
        </div>
        <p className="text-xs text-ash-faint font-mono">
          Built for the Zama Developer Program — Mainnet Season 3, Builder Track
        </p>
      </div>
    </footer>
  );
}
