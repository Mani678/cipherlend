"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Does anyone ever see my raw financial numbers?",
    a: "No. Salary, income, debt, savings and your credit-score estimate are encrypted in your browser before they're submitted. The smart contract computes on ciphertexts and only your wallet can decrypt your own inputs.",
  },
  {
    q: "What does the lender actually see?",
    a: "Only what you explicitly authorize: eligibility (yes/no), maximum loan amount, risk category, and interest tier. They never receive access to the underlying profile ciphertexts.",
  },
  {
    q: "How is this different from a normal encrypted database?",
    a: "A normal database decrypts data to compute on it — creating a moment where plaintext exists server-side. FHEVM computes directly on ciphertexts, so no decryption ever happens during the eligibility calculation itself.",
  },
  {
    q: "What network does CipherLend run on?",
    a: "The current deployment targets Ethereum Sepolia testnet using Zama's FHEVM coprocessor, Gateway and Relayer infrastructure.",
  },
  {
    q: "Can I revoke a lender's access later?",
    a: "Yes. You can revoke a lender's authorization at any time, which stops them from being granted access to any future recomputed decision.",
  },
  {
    q: "Is the eligibility model itself public?",
    a: "Yes — the Solidity source implementing the debt-to-income thresholds, risk tiering and loan-cap logic is open and auditable. Only your inputs are private, not the rules.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="mx-auto max-w-3xl px-6 py-24">
      <div className="text-center mb-12">
        <span className="eyebrow">frequently asked</span>
        <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-ash">Questions, answered plainly.</h2>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={item.q} className="glass-panel overflow-hidden">
              <button
                className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                onClick={() => setOpenIndex(isOpen ? null : i)}
                aria-expanded={isOpen}
              >
                <span className="font-display font-medium text-ash">{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 text-cipher shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              <div
                className="grid transition-all duration-300 ease-out"
                style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
              >
                <div className="overflow-hidden">
                  <p className="px-6 pb-5 text-sm text-ash-muted leading-relaxed">{item.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
