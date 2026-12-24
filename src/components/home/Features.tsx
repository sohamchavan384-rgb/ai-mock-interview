
"use client";

import {
  Bot,
  GitBranch,
  Lightbulb,
  ChartNoAxesCombined,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const features = [
  {
    icon: Bot,
    number: "01",
    title: "AI Mock Interviews",
    description:
      "Practice with an intelligent interviewer that asks realistic, role-specific questions.",
  },
  {
    icon: GitBranch,
    number: "02",
    title: "Adaptive Questions",
    description:
      "The AI understands your answers and asks relevant follow-up questions.",
  },
  {
    icon: Lightbulb,
    number: "03",
    title: "Smart Hints",
    description:
      "Get progressive hints when you are stuck, without simply revealing the answer.",
  },
  {
    icon: ChartNoAxesCombined,
    number: "04",
    title: "Performance Analysis",
    description:
      "Understand your strengths, weaknesses, communication skills and areas for improvement.",
  },
];

export default function Features() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="features" className="px-5 py-28 md:px-10">
      <div className="mx-auto max-w-7xl">

        <div className="mb-14 max-w-2xl">
          <span className="text-xs font-bold tracking-[0.2em] text-[#00FF88]">
            PLATFORM FEATURES
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-white md:text-5xl">
            Everything You Need to Ace Your Interview
          </h2>

          <p className="mt-5 text-base leading-7 text-[#A1A7B3]">
            More than practice. A complete interview preparation experience.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.number}
                initial={reduceMotion ? false : { opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="group flex gap-6 rounded-2xl border border-[#222A34] bg-[#0D1118] p-7 transition-all duration-300 hover:border-[#00FF88]/30 hover:bg-[#101720] md:p-9"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#00FF88]/15 bg-[#00FF88]/[0.06] text-[#00FF88] transition-colors group-hover:bg-[#00FF88]/10">
                  <Icon size={25} strokeWidth={1.7} />
                </div>

                <div>
                  <div className="mb-3 text-xs font-semibold tracking-widest text-[#707783]">
                    {feature.number}
                  </div>

                  <h3 className="text-xl font-semibold text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#A1A7B3]">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
