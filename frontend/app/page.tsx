import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { WhyFHE } from "@/components/landing/WhyFHE";
import { FeatureCards } from "@/components/landing/FeatureCards";
import { FAQ } from "@/components/landing/FAQ";
import { CTA, Footer } from "@/components/landing/CTASection";

export default function LandingPage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <WhyFHE />
      <FeatureCards />
      <FAQ />
      <CTA />
      <Footer />
    </main>
  );
}
