
"use client";

import {
  Settings2,
  Bot,
  ChartNoAxesCombined,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const steps = [
  {
    number: "01",
    icon: Settings2,
    title: "Choose Your Interview",
    description:
      "Select your job role, experience level and interview difficulty.",
  },
  {
    number: "02",
    icon: Bot,
    title: "Meet Your AI Interviewer",
    description:
      "Answer questions through voice or text in a realistic interview environment.",
  },
  {
    number: "03",
    icon: ChartNoAxesCombined,
    title: "Analyze and Improve",
    description:
      "Receive detailed feedback, scores and personalized recommendations.",
  },
];

export default function HowItWorks() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden border-y border-white/[0.04] bg-[#080D14] px-5 py-28 md:px-10"
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#3478FF]/[0.035] blur-[130px]" />

      <div className="relative mx-auto max-w-7xl">

        <div className="mx-auto mb-16 max-w-2xl text-center">
          <span className="text-xs font-bold tracking-[0.2em] text-[#00FF88]">
            THE PROCESS
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-white md:text-5xl">
            From Preparation to Confidence
          </h2>
        </div>

        <div className="relative grid gap-12 md:grid-cols-3 md:gap-8">

          {/* CONNECTING LINE */}
          <div className="absolute left-[16.66%] right-[16.66%] top-10 hidden h-px bg-gradient-to-r from-[#00FF88]/10 via-[#00FF88]/50 to-[#3478FF]/10 md:block" />

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="relative flex flex-col items-center text-center"
              >
                <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#00FF88]/25 bg-[#0D1118] text-[#00FF88] shadow-[0_0_35px_rgba(0,255,136,0.06)]">
                  <Icon size={31} strokeWidth={1.6} />
                </div>

                <span className="mt-7 text-xs font-bold tracking-[0.2em] text-[#00FF88]">
                  STEP {step.number}
                </span>

                <h3 className="mt-3 text-xl font-semibold text-white">
                  {step.title}
                </h3>

                <p className="mt-4 max-w-xs text-sm leading-7 text-[#A1A7B3]">
                  {step.description}
                </p>
              </motion.div>
            );
          })}

        </div>
      </div>
    </section>
  );
}
