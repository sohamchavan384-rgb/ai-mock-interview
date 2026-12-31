
"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import type { MouseEvent } from "react";

import {
  motion,
  useReducedMotion,
  useMotionValue,
  useSpring,
} from "framer-motion";

import LightTunnel from "./LightTunnel";
import SpecularButton from "./SpecularButton";

export default function Hero() {
  const reduceMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // Preserve the existing responsive mouse-follow movement.
  const robotX = useSpring(rawX, {
    stiffness: 130,
    damping: 18,
    mass: 0.45,
  });

  const robotY = useSpring(rawY, {
    stiffness: 130,
    damping: 18,
    mass: 0.45,
  });

  function handleMouseMove(event: MouseEvent<HTMLElement>) {
    if (reduceMotion) return;

    const bounds = event.currentTarget.getBoundingClientRect();

    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    rawX.set(x * 12);
    rawY.set(y * 10);
  }

  function handleMouseLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative isolate flex min-h-[780px] flex-col items-center overflow-hidden px-5 pb-20 pt-28 sm:px-8 md:pt-32 lg:pb-24"
    >
      {/* LIGHT TUNNEL BACKGROUND — ORIGINAL CONFIGURATION */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <LightTunnel
          cableColor="#00FF88"
          pulseColor="#FFFFFF"
          tunnelColor="#00FF88"
          tunnelOpacity={0.12}
          speed={0.12}
          flowDirection="inward"
          pulseSpeed={1.5}
          pulseLength={0.28}
          pulseBlend={0.65}
          pulseDensity={0.42}
          cableCount={64}
          thickness={0.25}
          rimWidth={0.2}
          waviness={0.3}
          sway={0.3}
          bend={0.3}
          size={1}
          glow={0.9}
          fadeNear={0.5}
          fadeFar={2.2}
          brightness={0.85}
          mouseInteraction
          mouseStrength={0.13}
          clickSurge
          intro
          opacity={0.72}
        />
      </div>

      {/* DARK OVERLAY — ORIGINAL */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#050608]/80 via-[#050608]/35 to-[#050608]/20" />

      {/* AMBIENT LIGHTING — PRESERVED */}
      <div className="pointer-events-none absolute -left-40 top-40 z-[2] h-[450px] w-[450px] rounded-full bg-[#00FF88]/[0.055] blur-[140px]" />

      <div className="pointer-events-none absolute right-0 top-20 z-[2] h-[500px] w-[500px] rounded-full bg-[#3478FF]/[0.07] blur-[150px]" />

      {/* SUBTLE CENTRAL AMBIENT LIGHT */}
      <div className="pointer-events-none absolute left-1/2 top-[48%] z-[2] h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00FF88]/[0.045] blur-[150px]" />

      {/* EDITORIAL HERO INTRO */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center text-center">
        <motion.h1
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.85,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="max-w-full text-[clamp(3.1rem,7.3vw,6.35rem)] leading-[0.96] tracking-[-0.045em] text-white"
          style={{
            fontFamily: "'Newsreader', Georgia, serif",
            fontWeight: 500,
          }}
        >
          <span className="block">Your Next Interview.</span>

          <span
            className="mt-1 block italic"
            style={{ fontWeight: 400 }}
          >
            Your{" "}
            <span className="bg-gradient-to-r from-[#00FF88] via-[#66EFB5] to-[#3478FF] bg-clip-text text-transparent">
              Best Performance.
            </span>
          </span>
        </motion.h1>

        {/* SUPPORTING DESCRIPTION */}
        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.75,
            delay: reduceMotion ? 0 : 0.18,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-7 max-w-2xl px-2 text-sm leading-7 text-[#A1A7B3] sm:text-base sm:leading-8 md:text-lg"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          Practice real-world interviews with an intelligent AI interviewer.
          Get instant feedback, improve your answers, and build the confidence
          to land your dream job.
        </motion.p>

        {/* ACTIONS — ORIGINAL BUTTONS AND PROPS */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
            delay: reduceMotion ? 0 : 0.3,
          }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          {/* SPECULAR START INTERVIEW BUTTON */}
          <SpecularButton
            size="lg"
            radius={18}
            tint="#ffffff"
            tintOpacity={0.04}
            blur={8}
            textColor="#050608"
            lineColor="#FFFFFF"
            baseColor="#00FF88"
            intensity={1.3}
            idleIntensity={0.45}
            shineSize={10}
            shineFade={34}
            thickness={1.5}
            glow={1}
            followMouse
            proximity={250}
            autoAnimate={!reduceMotion}
            speed={0.35}
            onClick={() => {
              window.location.href = "/interview";
            }}
            className="bg-[#00FF88] font-bold shadow-[0_0_30px_rgba(0,255,136,0.18)] hover:bg-[#00e67a]"
          >
            Start Interview
            <ArrowRight size={19} />
          </SpecularButton>

          {/* EXPLORE FEATURES */}
          <Link
            href="#features"
            className="flex items-center gap-3 rounded-full border border-[#222A34] px-7 py-4 font-semibold text-white transition-all duration-300 hover:border-[#00FF88]/50 hover:bg-white/[0.03]"
          >
            <Play size={16} className="text-[#00FF88]" />
            Explore Features
          </Link>
        </motion.div>
      </div>

      {/* ORBITAL ROBOT COMPOSITION */}
      <div className="relative z-10 mx-auto mt-10 flex w-full max-w-[1240px] flex-col items-center xl:mt-5 xl:block xl:h-[690px]">
        {/* CENTRAL ROBOT */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: reduceMotion ? 0 : 1.1,
            delay: reduceMotion ? 0 : 0.25,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={reduceMotion ? undefined : { x: robotX, y: robotY }}
          className="relative z-10 mx-auto flex w-full max-w-[570px] items-center justify-center xl:absolute xl:left-1/2 xl:top-1/2 xl:w-[570px] xl:max-w-none xl:-translate-x-1/2 xl:-translate-y-1/2"
        >
          {/* ROBOT AMBIENT GLOW */}
          <div className="pointer-events-none absolute inset-[12%] rounded-full bg-[#00FF88]/[0.09] blur-[105px]" />

          <div className="pointer-events-none absolute inset-[25%] rounded-full bg-[#3478FF]/[0.055] blur-[95px]" />

          {/* FLOATING ROBOT PNG */}
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -12, 0] }}
            transition={
              reduceMotion
                ? undefined
                : {
                    duration: 2.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            className="relative aspect-[4/5] w-full max-w-[570px]"
          >
            <Image
              src="/images/interview-robot.png"
              alt="Realistic humanoid AI robotic interviewer"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 570px"
              className="object-contain"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
