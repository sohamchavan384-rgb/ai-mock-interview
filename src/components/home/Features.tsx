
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
    title: "Multilingual Support",
    description:
      "Practice interviews in multiple languages and communicate confidently in the language you're most comfortable with.",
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
    <section
      id="features"
     className="relative overflow-hidden bg-black px-5 pt-16 pb-0 md:px-10 md:pt-20"
    >
      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-10 max-w-3xl text-center"
        >
          <span className="text-xs font-bold tracking-[0.2em] text-[#00FF88]">
            PLATFORM FEATURES
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-white md:text-5xl">
            Everything You Need to Ace Your Interview
          </h2>

          <p className="mt-5 text-base leading-7 text-[#A1A7B3]">
            More than practice. A complete interview preparation experience.
          </p>
        </motion.div>

        {/* Features Around Robot */}
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.15fr_1fr] lg:gap-8">

          {/* Left Features */}
          <div className="flex flex-col gap-6">
            {features.slice(0, 2).map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.number}
                  initial={reduceMotion ? false : { opacity: 0, x: -25 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: index * 0.12 }}
                  className="group rounded-2xl border border-[#222A34] bg-[#0D1118] p-5 transition-all duration-300 hover:border-[#00FF88]/30 hover:bg-[#101720] md:p-5"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#00FF88]/15 bg-[#00FF88]/[0.06] text-[#00FF88] transition-colors group-hover:bg-[#00FF88]/10">
                      <Icon size={23} strokeWidth={1.7} />
                    </div>

                    <span className="text-xs font-semibold tracking-widest text-[#707783]">
                      {feature.number}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#A1A7B3]">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>

         {/* Centre Robot Video */}
<motion.div
  initial={reduceMotion ? false : { opacity: 0, y: 25 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.2 }}
  transition={{ duration: 0.7 }}
  className="relative mx-auto flex h-full min-h-[580px] w-full max-w-[520px] items-end justify-center self-end"
>
  <div className="pointer-events-none absolute inset-10 rounded-full bg-[#00FF88]/[0.07] blur-[90px]" />

  <video
    src="/models/talking-robot.mp4"
    autoPlay
    muted
    loop
    playsInline
    preload="metadata"
    className="relative z-10 h-[580px] w-full object-contain object-bottom"
  />
</motion.div>

          {/* Right Features */}
          <div className="flex flex-col gap-6">
            {features.slice(2, 4).map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.number}
                  initial={reduceMotion ? false : { opacity: 0, x: 25 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: index * 0.12 }}
                  className="group rounded-2xl border border-[#222A34] bg-[#0D1118] p-6 transition-all duration-300 hover:border-[#00FF88]/30 hover:bg-[#101720] md:p-7"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#00FF88]/15 bg-[#00FF88]/[0.06] text-[#00FF88] transition-colors group-hover:bg-[#00FF88]/10">
                      <Icon size={23} strokeWidth={1.7} />
                    </div>

                    <span className="text-xs font-semibold tracking-widest text-[#707783]">
                      {feature.number}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-white">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#A1A7B3]">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
