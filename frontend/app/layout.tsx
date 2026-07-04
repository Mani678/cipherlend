import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "@/styles/globals.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", display: "swap" });

export const metadata: Metadata = {
  title: "CipherLend — Confidential Lending Eligibility, Powered by FHE",
  description:
    "CipherLend evaluates loan eligibility on fully encrypted financial data. Salary, income, debt and savings never leave your device unencrypted — not even the lender can see them.",
  openGraph: {
    title: "CipherLend — Confidential Lending Eligibility",
    description: "Loan decisions computed on encrypted data, powered by Zama FHEVM.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} font-body`}>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: { background: "#12161F", color: "#E6E9EF", border: "1px solid #232938" },
          }}
        />
        {children}
      </body>
    </html>
  );
}
