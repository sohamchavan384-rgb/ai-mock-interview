
"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

export default function AboutLogo() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="about-logo"
      className="relative overflow-hidden bg-[#050608] px-6 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">

        {/* SECTION HEADING */}
        <motion.h2
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl"
        >
          About Our <span className="text-[#00FF88]">Logo</span>
        </motion.h2>

        {/* ANIMATED LOGO */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          animate={
            reduceMotion
              ? undefined
              : { y: [0, -12, 0] }
          }
          style={{ willChange: reduceMotion ? "auto" : "transform" }}
          className="relative my-8 flex h-64 w-64 items-center justify-center sm:my-10 sm:h-80 sm:w-80 lg:h-96 lg:w-96"
        >
          <Image
            src="/images/logo.png"
            alt="Mocker AI Logo"
            fill
            priority={false}
            sizes="(max-width: 640px) 256px, (max-width: 1024px) 320px, 384px"
            className="object-contain"
          />
        </motion.div>

        {/* LOGO DESCRIPTION */}
        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-base leading-8 text-[#A1A7B3] sm:text-lg sm:leading-9"
        >
          Our logo represents the connection between a candidate and an
          interviewer. Interviews can often feel stressful and intimidating,
          creating anxiety instead of confidence. Mocker AI aims to bridge
          that gap by creating a comfortable, supportive environment where
          candidates can practice, express themselves, and experience
          interviews with greater confidence.
        </motion.p>

      </div>
    </section>
  );
}
