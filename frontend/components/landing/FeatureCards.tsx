"use client";

import { motion } from "framer-motion";
import { Calculator, KeyRound, ScanEye, Sparkles, Users, Wallet } from "lucide-react";

const FEATURES = [
  {
    icon: KeyRound,
    title: "Client-side encryption",
    body: "Every field is encrypted in your browser via the Zama Relayer SDK before a single byte reaches the network.",
  },
  {
    icon: Calculator,
    title: "Confidential computation",
    body: "Debt-to-income, risk tier, loan cap and interest tier are computed on-chain over ciphertexts using FHEVM's encrypted arithmetic.",
  },
  {
    icon: ScanEye,
    title: "Selective disclosure",
    body: "You choose which lender, if any, gets permission to decrypt your decision output — never your raw financial inputs.",
  },
  {
    icon: Wallet,
    title: "Self-custodied data",
    body: "There is no backend database. Your encrypted profile lives only in contract storage, gated by on-chain access control.",
  },
  {
    icon: Users,
    title: "Verifiable fairness",
    body: "The eligibility model is public Solidity code — anyone can audit exactly how decisions are made, even though the inputs stay private.",
  },
  {
    icon: Sparkles,
    title: "One wallet, instant decision",
    body: "Connect, enter your numbers, and get an eligibility result in the time it takes for two transactions to confirm.",
  },
];

export function FeatureCards() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-6 py-24">
      <div className="max-w-2xl mb-14">
        <span className="eyebrow">under the hood</span>
        <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-ash">
          Built for a confidential lending flow, end to end.
        </h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.45, delay: (i % 3) * 0.08 }}
            className="glass-panel-raised p-6 group"
          >
            <div className="h-10 w-10 rounded-full bg-cipher/10 text-cipher flex items-center justify-center mb-4 group-hover:bg-cipher/20 transition-colors">
              <f.icon className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <h3 className="font-display font-semibold text-ash mb-2">{f.title}</h3>
            <p className="text-sm text-ash-muted leading-relaxed">{f.body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
