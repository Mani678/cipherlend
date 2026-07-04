"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CipherVisualizer } from "./CipherVisualizer";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 bg-grid-fade opacity-[0.15] pointer-events-none"
        style={{ backgroundSize: "auto, 64px 64px, 64px 64px" }}
      />

      <div className="relative mx-auto max-w-7xl px-6 pt-20 pb-28 grid lg:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <span className="eyebrow">confidential lending, on-chain</span>
          <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-gradient-cipher">
            Prove you qualify.
            <br /> Reveal nothing else.
          </h1>
          <p className="mt-6 text-lg text-ash-muted max-w-xl leading-relaxed">
            CipherLend computes loan eligibility on financial data that stays encrypted
            end-to-end — salary, income, debt and savings are never readable by the
            protocol, the lender, or anyone but you. Only the decision comes back:
            eligible or not, how much, and at what tier.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="/dashboard" className="btn-primary">
              Check your eligibility <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#why-fhe" className="btn-secondary">
              Why FHE matters
            </a>
          </div>
          <div className="mt-10 flex items-center gap-6 text-xs font-mono text-ash-faint">
            <span>ZAMA FHEVM</span>
            <span className="h-1 w-1 rounded-full bg-ash-faint" />
            <span>SEPOLIA TESTNET</span>
            <span className="h-1 w-1 rounded-full bg-ash-faint" />
            <span>ZERO PLAINTEXT ON-CHAIN</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
          className="flex justify-center lg:justify-end"
        >
          <CipherVisualizer />
        </motion.div>
      </div>
    </section>
  );
}
