"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, Loader2 } from "lucide-react";

export interface LoanFormValues {
  monthlySalary: string;
  monthlyIncome: string;
  existingDebt: string;
  savings: string;
  creditScore: string;
}

const FIELDS: { key: keyof LoanFormValues; label: string; hint: string; max?: number }[] = [
  { key: "monthlySalary", label: "Monthly salary", hint: "USD, before tax" },
  { key: "monthlyIncome", label: "Other monthly income", hint: "freelance, rental, etc." },
  { key: "existingDebt", label: "Existing monthly debt", hint: "loan + card payments" },
  { key: "savings", label: "Total savings", hint: "liquid savings balance" },
  { key: "creditScore", label: "Credit score estimate", hint: "0–999 scale", max: 999 },
];

const HEX = "0123456789abcdef";
function ghostHex(seed: string, len = 10) {
  // Deterministic-looking scramble driven off the current input, purely
  // cosmetic — the REAL encryption happens in lib/fhevm.ts on submit.
  let out = "";
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  for (let i = 0; i < len; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    out += HEX[h % 16];
  }
  return out;
}

export function LoanForm({
  onSubmit,
  isSubmitting,
}: {
  onSubmit: (values: LoanFormValues) => void;
  isSubmitting: boolean;
}) {
  const [values, setValues] = useState<LoanFormValues>({
    monthlySalary: "",
    monthlyIncome: "",
    existingDebt: "",
    savings: "",
    creditScore: "",
  });

  const isValid = Object.values(values).every((v) => v !== "" && Number(v) >= 0);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (isValid) onSubmit(values);
      }}
      className="glass-panel p-6 sm:p-8"
    >
      <div className="flex items-center gap-2 mb-1">
        <Lock className="h-4 w-4 text-cipher" />
        <h2 className="font-display font-semibold text-ash text-lg">Your financial profile</h2>
      </div>
      <p className="text-sm text-ash-muted mb-6">
        Every value below is encrypted in your browser the moment you submit — watch the
        preview update as you type.
      </p>

      <div className="space-y-5">
        {FIELDS.map((field) => (
          <div key={field.key}>
            <div className="flex items-center justify-between">
              <label className="field-label" htmlFor={field.key}>
                {field.label}
                <span className="text-ash-faint font-normal"> — {field.hint}</span>
              </label>
            </div>
            <div className="flex items-center gap-3">
              <input
                id={field.key}
                type="number"
                min={0}
                max={field.max}
                inputMode="decimal"
                required
                className="field-input"
                placeholder="0"
                value={values[field.key]}
                onChange={(e) => setValues((v) => ({ ...v, [field.key]: e.target.value }))}
              />
              <motion.span
                key={values[field.key]}
                initial={{ opacity: 0.3 }}
                animate={{ opacity: 1 }}
                className="hidden sm:block font-mono text-[11px] text-cipher/70 w-28 shrink-0 truncate"
              >
                {values[field.key] ? `0x${ghostHex(field.key + values[field.key])}…` : "awaiting input"}
              </motion.span>
            </div>
          </div>
        ))}
      </div>

      <button type="submit" className="btn-primary w-full mt-8" disabled={!isValid || isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Encrypting & submitting…
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" /> Encrypt & Submit Profile
          </>
        )}
      </button>
      <p className="mt-3 text-[11px] text-ash-faint text-center">
        Nothing above is sent in plaintext. Encryption happens locally via the Zama Relayer SDK.
      </p>
    </form>
  );
}
