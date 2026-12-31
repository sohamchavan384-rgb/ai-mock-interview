
"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const features = [
  {
    number: "01",
    title: "Multilingual Support",
    description:
      "Practice interviews in multiple languages and communicate confidently in the language you're most comfortable with.",
    visual: "languages",
  },
  {
    number: "02",
    title: "Adaptive Questions",
    description:
      "The AI understands your answers and asks relevant follow-up questions.",
    visual: "adaptive",
  },
  {
    number: "03",
    title: "Smart Hints",
    description:
      "Get progressive hints when you are stuck, without simply revealing the answer.",
    visual: "hints",
  },
  {
    number: "04",
    title: "Performance Analysis",
    description:
      "Understand your strengths, weaknesses, communication skills and areas for improvement.",
    visual: "analysis",
  },
];

const languages = ["EN", "HI", "MR", "ES", "FR", "DE"];

function MultilingualVisual({
  reduceMotion,
}: {
  reduceMotion: boolean;
}) {
  const waveHeights = [
    15, 25, 35, 20, 42, 28, 48, 22, 36, 16, 31, 45, 24, 38, 18, 30, 42,
  ];

  return (
    <div className="relative flex h-[145px] flex-col items-center justify-center overflow-hidden rounded-xl border border-[#222A34] bg-black">
      <div className="relative z-10 flex items-center gap-2">
        {languages.map((language, index) => (
          <motion.div
            key={language}
            animate={
              reduceMotion
                ? {}
                : {
                    y: [0, -5, 0],
                    borderColor: [
                      "#222A34",
                      index === 1 ? "#00FF88" : "#365044",
                      "#222A34",
                    ],
                  }
            }
            transition={{
              duration: 2.4,
              repeat: Infinity,
              delay: index * 0.18,
              ease: "easeInOut",
            }}
            className={`rounded-lg border px-2 py-1.5 text-[10px] font-semibold tracking-wider ${
              index === 1
                ? "bg-black text-[#00FF88]"
                : "bg-black text-[#89939F]"
            }`}
          >
            {language}
          </motion.div>
        ))}
      </div>

      <div className="relative z-10 mt-6 flex h-12 items-center justify-center gap-[4px]">
        {waveHeights.map((height, index) => (
          <motion.div
            key={index}
            className="w-[3px] rounded-full bg-[#00FF88]"
            animate={
              reduceMotion
                ? { height: 5 }
                : {
                    height: [5, height, 8, height * 0.65, 5],
                    opacity: [0.45, 1, 0.7, 1, 0.45],
                  }
            }
            transition={{
              duration: 1.15,
              repeat: Infinity,
              delay: index * 0.055,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <motion.span
        animate={reduceMotion ? {} : { opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="relative z-10 mt-2 text-[10px] tracking-[0.16em] text-[#89939F]"
      >
        SPEAK YOUR LANGUAGE
      </motion.span>
    </div>
  );
}

function AdaptiveVisual({
  reduceMotion,
}: {
  reduceMotion: boolean;
}) {
  return (
    <div className="relative flex h-[145px] items-center justify-center overflow-hidden rounded-xl border border-[#222A34] bg-black">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 340 145"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
      >
        <motion.path
          d="M170 43 V67 M170 67 L83 96 M170 67 L257 96"
          stroke="#00FF88"
          strokeWidth="1.5"
          strokeDasharray="4 5"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={
            reduceMotion
              ? { pathLength: 1, opacity: 0.7 }
              : { pathLength: [0, 1], opacity: [0.2, 0.8] }
          }
          transition={{
            duration: 1.8,
            repeat: reduceMotion ? 0 : Infinity,
            repeatDelay: 0.8,
          }}
        />

        <motion.circle
          cx="170"
          cy="67"
          r="3"
          fill="#00FF88"
          animate={reduceMotion ? {} : { opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      </svg>

      <div className="absolute top-[15px] z-10">
        <motion.div
          animate={reduceMotion ? {} : { y: [0, -3, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="rounded-lg border border-[#222A34] bg-black px-5 py-2 text-center"
        >
          <span className="block text-[9px] tracking-wider text-[#89939F]">
            YOUR ANSWER
          </span>
          <span className="text-[11px] font-medium text-white">
            Response received
          </span>
        </motion.div>
      </div>

      <div className="absolute bottom-[12px] left-[7%] z-10">
        <motion.div
          animate={
            reduceMotion ? {} : { opacity: [0.5, 1, 0.5], y: [3, 0, 3] }
          }
          transition={{ duration: 2.2, repeat: Infinity }}
          className="rounded-lg border border-[#365044] bg-black px-3 py-2 text-center"
        >
          <span className="block text-[9px] text-[#00FF88]">
            FOLLOW-UP 01
          </span>
          <span className="text-[10px] text-white">Why?</span>
        </motion.div>
      </div>

      <div className="absolute bottom-[12px] right-[7%] z-10">
        <motion.div
          animate={
            reduceMotion ? {} : { opacity: [0.5, 1, 0.5], y: [3, 0, 3] }
          }
          transition={{ duration: 2.2, delay: 0.5, repeat: Infinity }}
          className="rounded-lg border border-[#365044] bg-black px-3 py-2 text-center"
        >
          <span className="block text-[9px] text-[#00FF88]">
            FOLLOW-UP 02
          </span>
          <span className="text-[10px] text-white">How?</span>
        </motion.div>
      </div>
    </div>
  );
}

function SmartHintsVisual({
  reduceMotion,
}: {
  reduceMotion: boolean;
}) {
  const [lampOn, setLampOn] = useState(false);

  return (
    <div className="relative flex h-[145px] items-center justify-center overflow-hidden rounded-xl border border-[#222A34] bg-black">
      {/* Light emitted by the bulb, not a coloured background */}
      <motion.div
        animate={
          reduceMotion
            ? { opacity: lampOn ? 0.2 : 0 }
            : {
                opacity: lampOn ? [0.12, 0.24, 0.12] : 0,
                scale: lampOn ? [0.9, 1.12, 0.9] : 0.8,
              }
        }
        transition={{
          duration: 2,
          repeat: lampOn && !reduceMotion ? Infinity : 0,
        }}
        className="pointer-events-none absolute left-1/2 top-[45%] h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00FF88] blur-[35px]"
      />

      <div className="relative h-full w-full">
        <svg
          viewBox="0 0 180 145"
          className="absolute inset-0 h-full w-full overflow-visible"
          fill="none"
        >
          {/* Hanging cable */}
          <path
            d="M90 0 V13"
            stroke="#89939F"
            strokeWidth="1.5"
          />

          {/* Classic pear-shaped glass envelope */}
          <motion.path
            d="M90 12
               C64 12 49 30 49 51
               C49 70 61 82 72 94
               C77 99 78 104 78 108
               H102
               C102 104 103 99 108 94
               C119 82 131 70 131 51
               C131 30 116 12 90 12 Z"
            fill={lampOn ? "#00FF88" : "#151B1B"}
            fillOpacity={lampOn ? 0.13 : 0.07}
            stroke={lampOn ? "#00FF88" : "#A1A7B3"}
            strokeWidth="1.7"
            animate={
              reduceMotion
                ? {}
                : {
                    strokeOpacity: lampOn ? [0.8, 1, 0.8] : [0.55, 0.8, 0.55],
                  }
            }
            transition={{ duration: 2, repeat: Infinity }}
          />

          {/* Glass reflection */}
          <path
            d="M63 42 C65 28 76 21 88 20"
            stroke="#FFFFFF"
            strokeOpacity="0.3"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Filament support wires */}
          <path
            d="M82 88 L82 58 M98 88 L98 58"
            stroke={lampOn ? "#00FF88" : "#89939F"}
            strokeWidth="1.2"
          />

          {/* Traditional filament */}
          <motion.path
            d="M82 58
               C82 48 86 47 90 58
               C94 47 98 48 98 58"
            stroke={lampOn ? "#00FF88" : "#A1A7B3"}
            strokeWidth="1.8"
            strokeLinecap="round"
            animate={
              reduceMotion
                ? {}
                : {
                    opacity: lampOn ? [0.65, 1, 0.65] : 0.7,
                  }
            }
            transition={{ duration: 1.3, repeat: Infinity }}
          />

          {/* Narrow glass neck */}
          <path
            d="M78 108 V113 H102 V108"
            stroke={lampOn ? "#00FF88" : "#89939F"}
            strokeWidth="1.5"
          />

          {/* Screw base */}
          <path
            d="M78 113 H102 L100 126 H80 Z"
            fill="#252C32"
            stroke="#A1A7B3"
            strokeWidth="1.2"
          />

          {/* Screw threads */}
          {[116, 120, 124].map((y) => (
            <path
              key={y}
              d={`M80 ${y} H100`}
              stroke="#A1A7B3"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          ))}

          {/* Bottom electrical contact */}
          <path
            d="M84 127 H96 L94 131 H86 Z"
            fill="#89939F"
          />

          {/* Light rays */}
          {lampOn &&
            [
              "M90 3 V0",
              "M42 47 L37 44",
              "M138 47 L143 44",
              "M49 83 L44 86",
              "M131 83 L136 86",
            ].map((ray, index) => (
              <motion.path
                key={index}
                d={ray}
                stroke="#00FF88"
                strokeWidth="1.6"
                strokeLinecap="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.25, 1, 0.25] }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: index * 0.12,
                }}
              />
            ))}
        </svg>

        {/* Interactive pull cord */}
        <motion.div
          drag={reduceMotion ? false : "y"}
          dragConstraints={{ top: 0, bottom: 22 }}
          dragElastic={0.08}
          dragSnapToOrigin
          onDragEnd={(_, info) => {
            if (info.offset.y > 6) {
              setLampOn((previous) => !previous);
            }
          }}
          onTap={() => setLampOn((previous) => !previous)}
          className="absolute left-[calc(50%+15px)] top-[129px] z-20 flex cursor-grab flex-col items-center active:cursor-grabbing"
          style={{ touchAction: "none" }}
          role="button"
          aria-label="Pull the cord to toggle the hint lamp"
        >
          <div className="h-[7px] w-px bg-[#A1A7B3]" />
          <div
            className={`h-2.5 w-2.5 rounded-full border ${
              lampOn
                ? "border-[#00FF88] bg-[#00FF88] shadow-[0_0_10px_#00FF88]"
                : "border-[#89939F] bg-[#69737E]"
            }`}
          />
        </motion.div>
      </div>

      <span className="absolute bottom-[5px] left-1/2 z-30 -translate-x-1/2 whitespace-nowrap text-[9px] tracking-[0.15em] text-[#89939F]">
        {lampOn ? "HINT ACTIVATED" : "PULL TO REVEAL A HINT"}
      </span>
    </div>
  );
}

function AnalysisVisual({
  reduceMotion,
}: {
  reduceMotion: boolean;
}) {
  const points =
    "5,105 42,91 78,96 114,67 150,75 186,49 222,58 258,25 295,32 335,9";

  return (
    <div className="relative flex h-[145px] flex-col justify-between overflow-hidden rounded-xl border border-[#222A34] bg-black p-3">
      <div className="relative z-10 flex items-start justify-between">
        <div>
          <span className="text-[9px] tracking-[0.12em] text-[#89939F]">
            PERFORMANCE SCORE
          </span>

          <div className="flex items-baseline gap-1">
            <motion.span
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="text-2xl font-bold text-white"
            >
              86
            </motion.span>

            <span className="text-xs text-[#00FF88]">/100</span>
          </div>
        </div>

        <span className="rounded-full border border-[#365044] bg-black px-2 py-1 text-[9px] text-[#00FF88]">
          Improving
        </span>
      </div>

      {/* Graph reveals vertically from bottom to top */}
      <div className="relative z-10 h-[55px] w-full">
        <motion.div
          initial={
            reduceMotion
              ? false
              : { clipPath: "inset(100% 0 0 0)" }
          }
          whileInView={{ clipPath: "inset(0% 0 0 0)" }}
          viewport={{ once: true }}
          transition={{
            duration: 2,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="h-full w-full"
        >
          <svg
            viewBox="0 0 340 115"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            {[25, 55, 85, 115].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="340"
                y2={y}
                stroke="#222A34"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
            ))}

            <defs>
              <linearGradient
                id="performanceFill"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#00FF88"
                  stopOpacity="0.2"
                />
                <stop
                  offset="100%"
                  stopColor="#00FF88"
                  stopOpacity="0"
                />
              </linearGradient>
            </defs>

            <polygon
              points={`5,115 ${points} 335,115`}
              fill="url(#performanceFill)"
            />

            <polyline
              points={points}
              fill="none"
              stroke="#00FF88"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <motion.circle
              cx="335"
              cy="9"
              r="5"
              fill="#00FF88"
              animate={
                reduceMotion
                  ? {}
                  : {
                      opacity: [0.5, 1, 0.5],
                      r: [4, 6, 4],
                    }
              }
              transition={{ duration: 1.6, repeat: Infinity }}
            />
          </svg>
        </motion.div>
      </div>

      <div className="relative z-10 flex justify-between text-[9px] text-[#89939F]">
        <span>CLARITY</span>
        <span>CONFIDENCE</span>
        <span>RELEVANCE</span>
      </div>
    </div>
  );
}

function FeatureVisual({
  visual,
  reduceMotion,
}: {
  visual: string;
  reduceMotion: boolean;
}) {
  switch (visual) {
    case "languages":
      return <MultilingualVisual reduceMotion={reduceMotion} />;

    case "adaptive":
      return <AdaptiveVisual reduceMotion={reduceMotion} />;

    case "hints":
      return <SmartHintsVisual reduceMotion={reduceMotion} />;

    case "analysis":
      return <AnalysisVisual reduceMotion={reduceMotion} />;

    default:
      return null;
  }
}

function FeatureCard({
  feature,
  index,
  direction,
  reduceMotion,
}: {
  feature: (typeof features)[number];
  index: number;
  direction: "left" | "right";
  reduceMotion: boolean;
}) {
  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              x: direction === "left" ? -25 : 25,
              y: 15,
            }
      }
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay: index * 0.12 }}
      whileHover={reduceMotion ? {} : { y: -5 }}
      className="group relative overflow-hidden rounded-2xl border border-[#222A34] bg-black p-5 transition-colors duration-300 hover:border-[#00FF88]/35 md:p-6"
    >
      <div className="relative z-10 mb-5 flex items-center justify-between">
        <span className="text-[10px] font-semibold tracking-[0.2em] text-[#707783]">
          FEATURE {feature.number}
        </span>

        <span className="h-px w-8 bg-[#222A34] transition-all duration-300 group-hover:w-12 group-hover:bg-[#00FF88]/50" />
      </div>

      <div className="relative z-10 mb-5">
        <FeatureVisual
          visual={feature.visual}
          reduceMotion={reduceMotion}
        />
      </div>

      <div className="relative z-10">
        <h3 className="text-lg font-semibold text-white transition-colors duration-300 group-hover:text-[#00FF88]">
          {feature.title}
        </h3>

        <p className="mt-3 text-sm leading-7 text-[#A1A7B3]">
          {feature.description}
        </p>
      </div>
    </motion.div>
  );
}

export default function Features() {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <section
      id="features"
      className="relative overflow-hidden bg-black px-5 pt-16 pb-[38px] md:px-10 md:pt-20 md:pb-[38px]"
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
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.15fr_1fr] lg:gap-8">
          {/* Left Features */}
          <div className="flex flex-col gap-6">
            {features.slice(0, 2).map((feature, index) => (
              <FeatureCard
                key={feature.number}
                feature={feature}
                index={index}
                direction="left"
                reduceMotion={reduceMotion}
              />
            ))}
          </div>

          {/* Centre Robot Video */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="relative mx-auto flex h-full min-h-[580px] w-full max-w-[520px] items-end justify-center self-end"
          >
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
            {features.slice(2, 4).map((feature, index) => (
              <FeatureCard
                key={feature.number}
                feature={feature}
                index={index}
                direction="right"
                reduceMotion={reduceMotion}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
