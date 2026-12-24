
import Link from "next/link";
import { AudioLines, ArrowUpRight } from "lucide-react";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How It Works", href: "#how-it-works" },
      { label: "Start Practicing", href: "/interview" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "For Students", href: "#for-students" },
      { label: "Interview Preparation", href: "/interview" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#050608] px-5 pb-8 pt-16 md:px-10">
      <div className="mx-auto max-w-7xl">

        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr_1fr]">

          {/* BRAND */}
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00FF88]/10 text-[#00FF88]">
                <AudioLines size={22} />
              </div>

              <span className="text-lg font-bold text-white">
                INTERVIEW<span className="text-[#00FF88]">.AI</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-[#707783]">
              An AI-powered interview preparation platform designed to help you
              practice, improve and approach your next interview with confidence.
            </p>
          </div>

          {/* LINK COLUMNS */}
          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="mb-5 text-sm font-semibold text-white">
                {column.title}
              </h3>

              <ul className="space-y-4">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#707783] transition hover:text-[#00FF88]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* CONTACT */}
          <div>
            <h3 className="mb-5 text-sm font-semibold text-white">
              Contact
            </h3>

            <p className="text-sm leading-7 text-[#707783]">
              Have a question about INTERVIEW.AI?
            </p>

            <a
              href="mailto:sohamchavan384@gmail.com"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#00FF88] transition hover:text-white"
            >
              Get in touch
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>

        {/* BOTTOM */}
        <div className="mt-16 flex flex-col gap-4 border-t border-white/[0.08] pt-7 text-xs text-[#707783] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} INTERVIEW.AI. All rights reserved.
          </p>

          <p>Built for your next big opportunity.</p>
        </div>

      </div>
    </footer>
  );
}
