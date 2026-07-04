"use client";

import { motion } from "framer-motion";
import { EyeOff, GitCompare, Lock, ShieldAlert } from "lucide-react";

const COMPARISONS = [
  {
    icon: EyeOff,
    title: "Plaintext lending apps",
    body: "Your salary, debt and savings sit in a database in the clear. One breach, one subpoena, one insider — and your entire financial picture is exposed.",
    negative: true,
  },
  {
    icon: GitCompare,
    title: "Zero-knowledge proofs alone",
    body: "ZK proves a single static claim (\"income > $50k\") against a fixed threshold. Lending eligibility needs live arithmetic across five interacting variables per application — that requires computation, not just a proof of a pre-set condition.",
    negative: true,
  },
  {
    icon: Lock,
    title: "CipherLend on FHEVM",
    body: "Every value stays ciphertext from your browser to contract storage. The contract itself adds, multiplies and compares encrypted numbers — DTI ratio, risk tier, loan cap — without ever decrypting them.",
    negative: false,
  },
];

export function WhyFHE() {
  return (
    <section id="why-fhe" className="mx-auto max-w-7xl px-6 py-24">
      <div className="max-w-2xl">
        <span className="eyebrow">the core problem</span>
        <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-ash">
          Lending needs computation on private numbers — not just a proof.
        </h2>
        <p className="mt-4 text-ash-muted leading-relaxed">
          A real underwriting decision depends on how several private figures relate to
          each other at once: debt against income, savings against risk, credit against
          rate. Fully Homomorphic Encryption is the only primitive that lets a smart
          contract run that arithmetic directly on encrypted inputs and emit only the
          conclusion.
        </p>
      </div>

      <div className="mt-14 grid md:grid-cols-3 gap-6">
        {COMPARISONS.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className={`glass-panel p-6 ${!item.negative ? "border-cipher/30 shadow-cipher" : ""}`}
          >
            <div
              className={`h-10 w-10 rounded-full flex items-center justify-center mb-4 ${
                item.negative ? "bg-risk-high/10 text-risk-high" : "bg-cipher/10 text-cipher"
              }`}
            >
              <item.icon className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <h3 className="font-display font-semibold text-ash mb-2">{item.title}</h3>
            <p className="text-sm text-ash-muted leading-relaxed">{item.body}</p>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 glass-panel p-5 flex items-start gap-3 border-gold/20">
        <ShieldAlert className="h-5 w-5 text-gold shrink-0 mt-0.5" strokeWidth={1.8} />
        <p className="text-sm text-ash-muted">
          <span className="text-ash font-medium">This is only practical with FHE.</span> A
          plaintext contract would expose every applicant&apos;s finances to the chain. An
          off-chain oracle would just relocate the trust problem. FHEVM lets the
          eligibility model run publicly, verifiably, and confidentially, all at once.
        </p>
      </div>
    </section>
  );
}
