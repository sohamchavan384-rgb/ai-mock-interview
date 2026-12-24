
import {
  Bot,
  GitBranch,
  ChartNoAxesCombined,
  Lightbulb,
} from "lucide-react";

const items = [
  {
    icon: Bot,
    title: "AI-Powered",
    description: "Interview Simulation",
  },
  {
    icon: GitBranch,
    title: "Adaptive",
    description: "Follow-Up Questions",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Instant",
    description: "Performance Analysis",
  },
  {
    icon: Lightbulb,
    title: "Personalized",
    description: "Improvement Guidance",
  },
];

export default function StatsStrip() {
  return (
    <section className="relative z-20 mx-auto -mt-16 max-w-7xl px-5 md:px-10">
      <div className="grid grid-cols-1 divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-[#222A34] bg-[#0D1118] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="flex items-center gap-4 px-6 py-7 transition-colors hover:bg-white/[0.02] md:px-7"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#00FF88]/15 bg-[#00FF88]/[0.06] text-[#00FF88]">
                <Icon size={21} strokeWidth={1.8} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#A1A7B3]">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
