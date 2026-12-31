
"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Menu,
  X,
  ArrowUpRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const links = [
  { label: "Home", href: "/" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "For Students", href: "#for-students" },
];

type AuthMode = "login" | "signup" | null;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const reduceMotion = useReducedMotion();

  const closeMenu = () => setMenuOpen(false);

  const openAuth = (mode: AuthMode) => {
    closeMenu();
    setMessage("");
    setShowPassword(false);
    setAuthMode(mode);
  };

  const closeAuth = () => {
    setAuthMode(null);
    setMessage("");
    setName("");
    setEmail("");
    setPassword("");
  };

  const handleAuth = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (authMode === "signup" && !name.trim()) {
      setMessage("Please enter your name.");
      return;
    }

    if (!email.trim() || !password.trim()) {
      setMessage("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    setMessage(
      authMode === "signup"
        ? "Demo only — account registration will be available soon."
        : "Demo only — login authentication will be available soon."
    );
  };

  return (
    <>
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: -25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.7,
          ease: "easeOut",
        }}
        className="fixed top-0 z-50 w-full px-4 pt-4 sm:px-6"
      >
        <nav className="relative mx-auto flex max-w-7xl items-center justify-between rounded-2xl bg-transparent px-4 py-2.5 sm:px-6 md:rounded-full md:px-7">
          {/* BRAND */}
          <Link
            href="/"
            onClick={closeMenu}
            className="flex shrink-0 items-center gap-3"
            aria-label="Mocker AI Home"
          >
            <Image
              src="/images/logo.png"
              alt="Mocker AI Logo"
              width={105}
              height={105}
              priority
              className="h-16 w-16 object-contain"
            />

            <span className="whitespace-nowrap text-lg font-bold tracking-tight text-white">
              MOCKER <span className="text-[#00FF88]">AI</span>
            </span>
          </Link>

          {/* DESKTOP PILL NAVIGATION */}
          <div className="absolute left-1/2 hidden -translate-x-1/2 md:block">
            <div className="flex h-[42px] w-[397px] items-center justify-between rounded-full border border-[#222A34] bg-[#0D1118] p-[4px] shadow-[0_4px_16px_rgba(0,0,0,0.2)]">
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`flex h-full items-center justify-center whitespace-nowrap rounded-full px-3 text-[13px] font-medium transition-all duration-200 ${
                    link.label === "Home"
                      ? "bg-[#1A2523] text-[#00FF88] shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
                      : "text-[#A1A7B3] hover:bg-[#121923] hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* DESKTOP AUTH ACTIONS */}
          <div className="hidden shrink-0 items-center gap-5 md:flex">
            <button
              type="button"
              onClick={() => openAuth("login")}
              className="text-[13px] font-medium text-[#A1A7B3] transition-colors duration-200 hover:text-white"
            >
              Log In
            </button>

            <button
              type="button"
              onClick={() => openAuth("signup")}
              className="rounded-full border border-[#00FF88]/40 bg-[#00FF88]/[0.06] px-5 py-2 text-[13px] font-semibold text-[#00FF88] transition-all duration-200 hover:border-[#00FF88] hover:bg-[#00FF88]/[0.12]"
            >
              Sign Up
            </button>
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-xl border border-[#222A34] bg-[#0D1118] p-2 text-white transition-colors hover:border-[#00FF88]/40 hover:text-[#00FF88] md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          {/* MOBILE MENU */}
          {menuOpen && (
            <motion.div
              id="mobile-navigation"
              initial={reduceMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className="absolute left-0 right-0 top-[calc(100%+10px)] rounded-2xl border border-[#222A34] bg-[#0D1118] p-5 shadow-[0_15px_45px_rgba(0,0,0,0.5)] backdrop-blur-xl md:hidden"
            >
              <div className="flex flex-col gap-2">
                {/* MOBILE NAVIGATION LINKS */}
                {links.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={closeMenu}
                    className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                      link.label === "Home"
                        ? "bg-[#121923] text-[#00FF88]"
                        : "text-[#A1A7B3] hover:bg-[#121923] hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}

                <div className="my-3 h-px bg-[#222A34]" />

                {/* MOBILE AUTH ACTIONS */}
                <button
                  type="button"
                  onClick={() => openAuth("login")}
                  className="rounded-xl px-4 py-3 text-left text-sm font-medium text-[#A1A7B3] transition-colors hover:bg-[#121923] hover:text-white"
                >
                  Log In
                </button>

                <button
                  type="button"
                  onClick={() => openAuth("signup")}
                  className="rounded-xl border border-[#00FF88]/40 bg-[#00FF88]/[0.06] py-3 text-center text-sm font-semibold text-[#00FF88] transition-colors hover:bg-[#00FF88]/[0.12]"
                >
                  Sign Up
                </button>
              </div>
            </motion.div>
          )}
        </nav>
      </motion.header>

      {/* AUTHENTICATION MODAL */}
      {authMode && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-md"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeAuth();
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") closeAuth();
          }}
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0D1118] p-7 shadow-2xl sm:p-9"
          >
            <button
              type="button"
              onClick={closeAuth}
              aria-label="Close authentication modal"
              className="absolute right-5 top-5 rounded-lg p-2 text-[#A1A7B3] transition hover:bg-white/5 hover:text-white"
            >
              <X size={20} />
            </button>

            {/* MODAL BRAND */}
            <div className="mb-7 flex flex-col items-center text-center">
              <Image
                src="/images/logo.png"
                alt="Mocker AI Logo"
                width={64}
                height={64}
                className="mb-4 h-16 w-16 object-contain"
              />

              <h2
                id="auth-title"
                className="text-2xl font-bold tracking-tight text-white"
              >
                {authMode === "login"
                  ? "Welcome Back"
                  : "Create Your Account"}
              </h2>

              <p className="mt-2 text-sm text-[#A1A7B3]">
                {authMode === "login"
                  ? "Continue your interview preparation journey."
                  : "Start preparing for your dream career with AI."}
              </p>
            </div>

            {/* AUTH FORM */}
            <form onSubmit={handleAuth} className="space-y-4">
              {authMode === "signup" && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#D1D5DB]">
                    Full Name
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080C12] px-4 transition focus-within:border-[#00FF88]/60">
                    <UserRound size={18} className="shrink-0 text-[#00FF88]" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      autoComplete="name"
                      className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-[#697180]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-[#D1D5DB]">
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080C12] px-4 transition focus-within:border-[#00FF88]/60">
                  <Mail size={18} className="shrink-0 text-[#00FF88]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-[#697180]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#D1D5DB]">
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080C12] px-4 transition focus-within:border-[#00FF88]/60">
                  <LockKeyhole size={18} className="shrink-0 text-[#00FF88]" />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete={
                      authMode === "login"
                        ? "current-password"
                        : "new-password"
                    }
                    minLength={6}
                    required
                    className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-[#697180]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((show) => !show)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="shrink-0 text-[#697180] transition hover:text-white"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {message && (
                <div
                  role="status"
                  className="rounded-xl border border-[#00FF88]/20 bg-[#00FF88]/5 px-4 py-3 text-center text-sm text-[#00FF88]"
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#00FF88] py-3.5 text-sm font-bold text-[#050608] transition hover:bg-[#00e67a]"
              >
                {authMode === "login" ? "Log In" : "Create Account"}

                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </button>
            </form>

            {/* SWITCH AUTH MODE */}
            <div className="mt-6 text-center text-sm text-[#A1A7B3]">
              {authMode === "login"
                ? "Don't have an account?"
                : "Already have an account?"}{" "}

              <button
                type="button"
                onClick={() =>
                  openAuth(authMode === "login" ? "signup" : "login")
                }
                className="font-semibold text-[#00FF88] transition hover:text-white"
              >
                {authMode === "login" ? "Sign Up" : "Log In"}
              </button>
            </div>

            <p className="mt-5 text-center text-[11px] leading-relaxed text-[#697180]">
              Demo interface only. Authentication will be enabled in a future update.
            </p>
          </motion.div>
        </div>
      )}
    </>
  );
}
