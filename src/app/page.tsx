
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Reveal from "@/components/layout/Reveal";

import Hero from "@/components/home/Hero";
import StatsStrip from "@/components/home/StatsStrip";
import Features from "@/components/home/Features";
import AboutLogo from "@/components/home/AboutLogo";
import HowItWorks from "@/components/home/HowItWorks";
import FinalCTA from "@/components/home/FinalCTA";

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#050608]">
      <Navbar />

      <Hero />

      <Reveal>
        <StatsStrip />
      </Reveal>

      <Features />

      <AboutLogo />
      
      <HowItWorks />

      <Reveal>
        <FinalCTA />
      </Reveal>

      <Reveal>
        <Footer />
      </Reveal>
    </main>
  );
}
