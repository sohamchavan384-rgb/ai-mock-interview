
"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, AudioLines, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const links = [
  { label: "Home", href: "/" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "For Students", href: "#for-students" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const closeMenu = () => setMenuOpen(false);

  return (
    <motion.header
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: -25 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.7,
        ease: "easeOut",
      }}
      className="fixed top-0 z-50 w-full px-4 pt-4"
    >
      <nav className="relative mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/[0.09] bg-[#0D1118]/90 px-5 py-3 backdrop-blur-xl md:px-7">

        {/* LOGO */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5"
          aria-label="INTERVIEW.AI Home"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00FF88]/10 text-[#00FF88]">
            <AudioLines size={22} strokeWidth={2.2} />
          </div>

          <span className="text-lg font-bold tracking-tight text-white">
            INTERVIEW<span className="text-[#00FF88]">.AI</span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`text-sm transition-colors duration-200 ${
                link.label === "Home"
                  ? "font-semibold text-[#00FF88]"
                  : "text-[#A1A7B3] hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* DESKTOP ACTIONS */}
        <div className="hidden items-center gap-5 md:flex">
          <Link
            href="/interview"
            className="text-sm font-medium text-[#A1A7B3] transition hover:text-white"
          >
            Interview Room
          </Link>

          <Link
            href="/interview"
            className="group flex items-center gap-2 rounded-full bg-[#00FF88] px-5 py-2.5 text-sm font-bold text-[#050608] transition hover:bg-[#00e67a]"
          >
            Start Practicing
            <ArrowUpRight
              size={16}
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="rounded-lg p-1 text-white transition hover:text-[#00FF88] md:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* MOBILE MENU */}
        {menuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: -8 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
            className="absolute left-0 right-0 top-[calc(100%+10px)] rounded-2xl border border-white/10 bg-[#0D1118] p-5 shadow-2xl md:hidden"
          >
            <div className="flex flex-col gap-5">
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={closeMenu}
                  className="text-sm text-[#A1A7B3] transition hover:text-[#00FF88]"
                >
                  {link.label}
                </Link>
              ))}

              <div className="h-px bg-white/10" />

              <Link
                href="/interview"
                onClick={closeMenu}
                className="text-sm text-white transition hover:text-[#00FF88]"
              >
                Interview Room
              </Link>

              <Link
                href="/interview"
                onClick={closeMenu}
                className="rounded-full bg-[#00FF88] px-5 py-3 text-center text-sm font-bold text-[#050608] transition hover:bg-[#00e67a]"
              >
                Start Practicing
                <ArrowUpRight
                  size={16}
                  className="ml-2 inline-block"
                />
              </Link>
            </div>
          </motion.div>
        )}
      </nav>
    </motion.header>
  );
}
