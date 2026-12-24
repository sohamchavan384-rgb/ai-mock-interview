
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function FinalCTA() {
  return (
    <section id="for-students" className="px-5 py-24 md:px-10">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-[#222A34] bg-[#0D1118] px-7 py-20 text-center md:px-16">

        {/* BACKGROUND EFFECTS */}
        <div className="pointer-events-none absolute -left-20 -top-32 h-80 w-80 rounded-full bg-[#00FF88]/[0.07] blur-[110px]" />

        <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-[#3478FF]/[0.08] blur-[110px]" />

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold tracking-tight text-white md:text-5xl">
            Your Dream Job Starts With Preparation.
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-[#A1A7B3]">
            Step into your next interview with confidence. Start practicing today.
          </p>

          <Link
            href="/interview"
            className="group mx-auto mt-9 inline-flex items-center gap-3 rounded-full bg-[#00FF88] px-8 py-4 font-bold text-[#050608] transition-all duration-300 hover:-translate-y-1 hover:bg-[#00e67a]"
          >
            Start Your First Interview
            <ArrowRight
              size={19}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
