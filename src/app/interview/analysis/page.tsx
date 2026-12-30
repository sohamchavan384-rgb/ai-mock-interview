
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  AlertCircle,
  Clock3,
  LoaderCircle,
  MessageSquare,
  TrendingUp,
  Target,
  Activity,
  Sparkles,
  UserRound,
  Bot,
  Brain,
  MessageCircle,
  Crosshair,
  Eye,
  ShieldCheck,
} from "lucide-react";

type HistoryItem = {
  role: "interviewer" | "candidate";
  text: string;
};

type CategoryScores = {
  communication?: number | null;
  relevance?: number | null;
  clarity?: number | null;
  confidence?: number | null;
  completeness?: number | null;
};

type EvaluationFields = {
  score?: number;
  feedback?: string;
  overallFeedback?: string;
  strengths?: string[];
  improvements?: string[];
  categoryScores?: CategoryScores;
};

type AnalysisData = EvaluationFields & {
  evaluation?: EvaluationFields;
  history?: HistoryItem[];
  transcript?: string;
  elapsedSeconds?: number;
  questionCount?: number;
  candidateName?: string;
  evaluationError?: string;
  error?: string;
};

const CATEGORY_CONFIG = [
  {
    key: "communication",
    label: "Communication",
    description: "How effectively you expressed your ideas.",
    icon: MessageCircle,
    color: "#00FF88",
  },
  {
    key: "relevance",
    label: "Relevance",
    description: "How accurately you addressed questions.",
    icon: Crosshair,
    color: "#3478FF",
  },
  {
    key: "clarity",
    label: "Clarity",
    description: "How clearly and logically you explained answers.",
    icon: Eye,
    color: "#A78BFA",
  },
  {
    key: "confidence",
    label: "Confidence",
    description: "How decisively you communicated your reasoning.",
    icon: ShieldCheck,
    color: "#F4B942",
  },
  {
    key: "completeness",
    label: "Completeness",
    description: "How thoroughly you developed your answers.",
    icon: Brain,
    color: "#22D3EE",
  },
] as const;

function formatTime(seconds: number) {
  const safeSeconds = Math.max(0, seconds || 0);
  const minutes = Math.floor(safeSeconds / 60);
  const remaining = safeSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function RingMetric({
  value,
  max = 10,
  label,
  color = "#00FF88",
  displayValue,
  size = 150,
  strokeWidth = 8,
}: {
  value: number;
  max?: number;
  label: string;
  color?: string;
  displayValue: string;
  size?: number;
  strokeWidth?: number;
}) {
  const percentage = Math.max(0, Math.min(100, (value / max) * 100));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full -rotate-90 overflow-visible"
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#222A34"
            strokeWidth={strokeWidth}
          />

          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-out"
            style={{
              filter: `drop-shadow(0 0 5px ${color}55)`,
            }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tracking-tight text-white">
            {displayValue}
          </span>

          <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-[#707783]">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Award;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="rounded-xl border border-[#222A34] bg-[#121923] p-2.5">
        <Icon size={19} className="text-[#00FF88]" />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-white">{title}</h2>

        {description && (
          <p className="mt-1 text-xs leading-5 text-[#707783]">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function getScore(value: unknown): number | null {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return null;
  }

  return Math.max(1, Math.min(10, value));
}

function getScoreLabel(value: number | null) {
  if (value === null) return "Not available";
  if (value >= 9) return "Excellent";
  if (value >= 8) return "Very good";
  if (value >= 7) return "Good";
  if (value >= 5) return "Developing";
  return "Needs improvement";
}

export default function PerformanceAnalysisPage() {
  const [data, setData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("interviewAnalysis");

      if (stored) {
        setData(JSON.parse(stored) as AnalysisData);
      }
    } catch (error) {
      console.error("Could not load interview analysis:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#050608] text-white">
        <LoaderCircle
          className="animate-spin text-[#00FF88]"
          size={32}
        />
      </main>
    );
  }

  if (!data) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#050608] px-5 text-center text-white">
        <AlertCircle size={42} className="text-[#F4B942]" />

        <h1 className="mt-5 text-2xl font-bold">
          No interview report found
        </h1>

        <p className="mt-3 max-w-md text-sm leading-6 text-[#A1A7B3]">
          Complete an interview first to generate your performance analysis.
        </p>

        <Link
          href="/interview"
          className="mt-7 rounded-xl bg-[#00FF88] px-6 py-3 text-sm font-bold text-[#050608] transition hover:bg-[#00E67A]"
        >
          Start an Interview
        </Link>
      </main>
    );
  }

  // Supports nested and top-level evaluation responses.
  const evaluation = data.evaluation ?? data;

  const score = getScore(evaluation.score);

  const overallFeedback =
    evaluation.overallFeedback || evaluation.feedback;

  const categoryScores = evaluation.categoryScores ?? {};

  const history = Array.isArray(data.history)
    ? data.history
    : [];

  const candidateResponses = history.filter(
    (item) =>
      item.role === "candidate" &&
      item.text?.trim()
  );

  const interviewerMessages = history.filter(
    (item) =>
      item.role === "interviewer" &&
      item.text?.trim()
  );

  const questionCount = Math.max(
    0,
    data.questionCount ?? interviewerMessages.length
  );

  const responseCoverage =
    questionCount > 0
      ? Math.min(
          100,
          (candidateResponses.length / questionCount) * 100
        )
      : 0;

  const strengths = evaluation.strengths ?? [];
  const improvements = evaluation.improvements ?? [];

  const availableCategoryScores = CATEGORY_CONFIG.filter(
    (category) =>
      getScore(categoryScores[category.key]) !== null
  );

  return (
    <main className="min-h-screen overflow-hidden bg-[#050608] px-4 py-6 text-white sm:px-6 md:px-10 md:py-10">

      {/* BACKGROUND ATMOSPHERE */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-48 left-1/2 h-[450px] w-[650px] -translate-x-1/2 rounded-full bg-[#00FF88]/[0.035] blur-[130px]" />

        <div className="absolute right-0 top-[45%] h-[350px] w-[350px] rounded-full bg-[#3478FF]/[0.025] blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl">

        {/* HEADER */}
        <header className="mb-12 flex flex-wrap items-center justify-between gap-4 border-b border-[#222A34] pb-5">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Image
              src="/images/logo.png"
              alt="Mocker AI Logo"
              width={105}
              height={105}
              priority
              className="h-14 w-14 object-contain"
            />

            <span className="text-lg font-bold tracking-[-0.06em]">
              MOCKER <span className="text-[#00FF88]">AI</span>
            </span>
          </Link>

          <Link
            href="/interview"
            className="flex items-center gap-2 rounded-xl border border-[#222A34] bg-[#0D1118] px-4 py-2.5 text-xs font-semibold text-[#A1A7B3] transition hover:border-[#00FF88]/30 hover:text-[#00FF88]"
          >
            <ArrowLeft size={15} />
            Back to Interview
          </Link>
        </header>

        {/* PAGE INTRO */}
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-2 text-[10px] font-bold tracking-[0.25em] text-[#00FF88]">
            <Sparkles size={14} />
            AI PERFORMANCE REPORT
          </div>

          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
                Your Interview
                <span className="text-[#00FF88]"> Insights.</span>
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-[#A1A7B3]">
                A detailed breakdown of your interview performance,
                strengths, and opportunities to improve.
              </p>

              {data.candidateName && (
                <div className="mt-5 flex items-center gap-2 text-sm text-[#707783]">
                  <UserRound size={15} />
                  Report for{" "}
                  <span className="font-semibold text-white">
                    {data.candidateName}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-[#00FF88]/20 bg-[#00FF88]/[0.06] px-4 py-2 text-xs font-semibold text-[#00FF88] md:self-auto">
              <Activity size={14} />
              Interview completed
            </div>
          </div>
        </section>

        {/* EVALUATION ERROR */}
        {data.evaluationError && (
          <div className="mb-7 rounded-2xl border border-[#F4B942]/20 bg-[#0D1118] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F4B942]">
              <AlertCircle size={17} />
              AI evaluation unavailable
            </div>

            <p className="mt-2 text-sm leading-6 text-[#A1A7B3]">
              Your interview data is available, but the AI evaluation
              could not be generated.
            </p>

            <p className="mt-2 break-words text-xs leading-5 text-[#707783]">
              {data.evaluationError}
            </p>
          </div>
        )}

        {/* OVERALL SCORE AND FEEDBACK */}
        <section className="grid gap-5 lg:grid-cols-[0.85fr_1.5fr]">

          <div className="relative overflow-hidden rounded-3xl border border-[#00FF88]/15 bg-[#0D1118] p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#00FF88]/[0.06] blur-[70px]" />

            <div className="relative">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Award size={18} className="text-[#00FF88]" />
                Overall Performance
              </div>

              <div className="mt-8 flex flex-col items-center">
                {score !== null ? (
                  <>
                    <RingMetric
                      value={score}
                      max={10}
                      label="Your score"
                      displayValue={score.toFixed(1)}
                      size={190}
                      strokeWidth={7}
                    />

                    <p className="mt-5 text-sm font-semibold text-[#00FF88]">
                      {getScoreLabel(score)}
                    </p>

                    <p className="mt-1 text-xs text-[#707783]">
                      Out of 10 points
                    </p>
                  </>
                ) : (
                  <div className="flex h-[190px] flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-[#707783]">
                      N/A
                    </span>
                    <span className="mt-2 text-xs text-[#707783]">
                      Score unavailable
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-8 border-t border-[#222A34] pt-5">
                <p className="text-xs leading-6 text-[#707783]">
                  Your overall score is based on the AI evaluation
                  of your complete interview.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#222A34] bg-[#0D1118] p-6 sm:p-8">
            <SectionHeading
              icon={TrendingUp}
              title="AI Evaluation"
              description="Your interviewer's assessment of your performance"
            />

            {overallFeedback ? (
              <p className="whitespace-pre-wrap text-sm leading-8 text-[#A1A7B3]">
                {overallFeedback}
              </p>
            ) : (
              <p className="text-sm leading-7 text-[#707783]">
                Overall feedback is not available for this interview.
              </p>
            )}

            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#222A34] bg-[#080D14] p-4">
                <div className="flex items-center gap-2 text-xs text-[#707783]">
                  <MessageSquare size={14} />
                  Your answers
                </div>

                <p className="mt-3 text-2xl font-bold text-white">
                  {candidateResponses.length}
                </p>
              </div>

              <div className="rounded-2xl border border-[#222A34] bg-[#080D14] p-4">
                <div className="flex items-center gap-2 text-xs text-[#707783]">
                  <Target size={14} />
                  Questions asked
                </div>

                <p className="mt-3 text-2xl font-bold text-white">
                  {questionCount}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FIVE CATEGORY RING GRAPHS */}
        <section className="mt-7 rounded-3xl border border-[#222A34] bg-[#0D1118] p-6 sm:p-8">

          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <SectionHeading
                icon={Activity}
                title="Performance Breakdown"
                description="Five dimensions of your interview performance"
              />
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-[#222A34] bg-[#080D14] px-3 py-2 text-[10px] font-semibold text-[#A1A7B3]">
              <span className="h-2 w-2 rounded-full bg-[#00FF88]" />
              AI evaluated
            </div>
          </div>

          {availableCategoryScores.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {CATEGORY_CONFIG.map((category) => {
                const value = getScore(
                  categoryScores[category.key]
                );

                const Icon = category.icon;

                return (
                  <div
                    key={category.key}
                    className="group flex flex-col items-center rounded-2xl border border-[#222A34] bg-[#080D14] px-3 py-6 text-center transition duration-300 hover:-translate-y-1 hover:border-[#00FF88]/30 hover:bg-[#0D141B]"
                  >
                    <div
                      className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl border"
                      style={{
                        borderColor: `${category.color}30`,
                        backgroundColor: `${category.color}0D`,
                      }}
                    >
                      <Icon
                        size={17}
                        style={{ color: category.color }}
                      />
                    </div>

                    {value !== null ? (
                      <RingMetric
                        value={value}
                        max={10}
                        label="Score"
                        displayValue={value.toFixed(1)}
                        color={category.color}
                        size={120}
                        strokeWidth={7}
                      />
                    ) : (
                      <div className="flex h-[120px] flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-[#707783]">
                          N/A
                        </span>
                        <span className="mt-1 text-[9px] uppercase tracking-widest text-[#707783]">
                          Not scored
                        </span>
                      </div>
                    )}

                    <h3 className="mt-4 text-sm font-semibold text-white">
                      {category.label}
                    </h3>

                    <p
                      className="mt-1 text-[10px] font-semibold"
                      style={{ color: category.color }}
                    >
                      {getScoreLabel(value)}
                    </p>

                    <p className="mt-3 text-[10px] leading-5 text-[#707783]">
                      {category.description}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#222A34] bg-[#080D14] p-8 text-center">
              <AlertCircle
                size={25}
                className="mx-auto text-[#F4B942]"
              />

              <p className="mt-3 text-sm font-semibold text-white">
                Category scores unavailable
              </p>

              <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[#707783]">
                This report does not contain category-wise evaluation.
                Complete a new interview after updating the evaluation API
                to generate all five scores.
              </p>
            </div>
          )}

          <div className="mt-6 border-t border-[#222A34] pt-5">
            <p className="text-[11px] leading-6 text-[#707783]">
              Scores are generated from your interview transcript.
              Confidence reflects verbal evidence in your answers,
              not body language or visual behavior.
            </p>
          </div>
        </section>

        {/* INTERVIEW ACTIVITY */}
        <section className="mt-7 rounded-3xl border border-[#222A34] bg-[#0D1118] p-6 sm:p-8">
          <SectionHeading
            icon={Target}
            title="Interview Activity"
            description="A visual overview of your interview session"
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#080D14] px-4 py-6">
              <RingMetric
                value={responseCoverage}
                max={100}
                label="Answered"
                displayValue={
                  questionCount > 0
                    ? `${Math.round(responseCoverage)}%`
                    : "N/A"
                }
                color="#3478FF"
                size={135}
              />

              <p className="mt-4 text-sm font-semibold text-white">
                Response coverage
              </p>

              <p className="mt-1 text-xs text-[#707783]">
                Responses compared with interviewer messages
              </p>
            </div>

            <div className="flex flex-col justify-center gap-5 rounded-2xl bg-[#080D14] p-6">
              <div>
                <p className="text-xs text-[#707783]">
                  Interview duration
                </p>

                <div className="mt-2 flex items-center gap-3">
                  <Clock3 size={21} className="text-[#00FF88]" />

                  <span className="text-3xl font-bold text-white">
                    {formatTime(data.elapsedSeconds || 0)}
                  </span>
                </div>
              </div>

              <div className="h-px bg-[#222A34]" />

              <div>
                <p className="text-xs text-[#707783]">
                  Interviewer messages
                </p>

                <div className="mt-2 flex items-center gap-3">
                  <Bot size={21} className="text-[#3478FF]" />

                  <span className="text-2xl font-bold text-white">
                    {interviewerMessages.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-5 rounded-2xl bg-[#080D14] p-6">
              <div>
                <p className="text-xs text-[#707783]">
                  Questions asked
                </p>

                <div className="mt-2 flex items-center gap-3">
                  <Target size={21} className="text-[#00FF88]" />

                  <span className="text-3xl font-bold text-white">
                    {questionCount}
                  </span>
                </div>
              </div>

              <div className="h-px bg-[#222A34]" />

              <div>
                <p className="text-xs text-[#707783]">
                  Responses received
                </p>

                <div className="mt-2 flex items-center gap-3">
                  <UserRound size={21} className="text-[#3478FF]" />

                  <span className="text-2xl font-bold text-white">
                    {candidateResponses.length}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* STRENGTHS AND IMPROVEMENTS */}
        <section className="mt-7 grid gap-5 lg:grid-cols-2">

          <div className="rounded-3xl border border-[#00FF88]/15 bg-[#0D1118] p-6 sm:p-8">
            <SectionHeading
              icon={CheckCircle2}
              title="Your Strengths"
              description="What you did well during the interview"
            />

            {strengths.length > 0 ? (
              <ul className="space-y-4">
                {strengths.map((item, index) => (
                  <li key={index} className="flex gap-3">
                    <CheckCircle2
                      size={17}
                      className="mt-1 shrink-0 text-[#00FF88]"
                    />

                    <span className="text-sm leading-7 text-[#C1C7D0]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[#707783]">
                No strengths were returned.
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-[#F4B942]/15 bg-[#0D1118] p-6 sm:p-8">
            <SectionHeading
              icon={Target}
              title="Areas to Improve"
              description="Focus areas for your next interview"
            />

            {improvements.length > 0 ? (
              <ul className="space-y-4">
                {improvements.map((item, index) => (
                  <li key={index} className="flex gap-3">
                    <AlertCircle
                      size={17}
                      className="mt-1 shrink-0 text-[#F4B942]"
                    />

                    <span className="text-sm leading-7 text-[#C1C7D0]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[#707783]">
                No improvement suggestions were returned.
              </p>
            )}
          </div>

        </section>

        {/* INTERVIEW SUMMARY */}
        <section className="mt-7 rounded-3xl border border-[#222A34] bg-[#0D1118] p-6 sm:p-8">
          <SectionHeading
            icon={Clock3}
            title="Interview Summary"
            description="Key details from your completed session"
          />

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                label: "Duration",
                value: formatTime(data.elapsedSeconds || 0),
                icon: Clock3,
              },
              {
                label: "Questions asked",
                value: String(questionCount),
                icon: MessageSquare,
              },
              {
                label: "Responses received",
                value: String(candidateResponses.length),
                icon: UserRound,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[#222A34] bg-[#080D14] p-5"
              >
                <item.icon
                  size={19}
                  className="text-[#00FF88]"
                />

                <p className="mt-4 text-xs text-[#707783]">
                  {item.label}
                </p>

                <p className="mt-2 text-2xl font-bold text-white">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* TRANSCRIPT */}
        <section className="mt-7 rounded-3xl border border-[#222A34] bg-[#0D1118] p-6 sm:p-8">
          <SectionHeading
            icon={MessageSquare}
            title="Interview Transcript"
            description="Review the conversation from your interview"
          />

          {history.length > 0 ? (
            <div className="space-y-4">
              {history.map((item, index) => (
                <div
                  key={index}
                  className={`rounded-2xl border p-5 ${
                    item.role === "candidate"
                      ? "border-[#00FF88]/15 bg-[#00FF88]/[0.035]"
                      : "border-[#222A34] bg-[#080D14]"
                  }`}
                >
                  <div className="mb-3 flex items-center gap-2">
                    {item.role === "candidate" ? (
                      <UserRound
                        size={15}
                        className="text-[#00FF88]"
                      />
                    ) : (
                      <Bot
                        size={15}
                        className="text-[#3478FF]"
                      />
                    )}

                    <p
                      className={`text-[10px] font-bold tracking-[0.18em] ${
                        item.role === "candidate"
                          ? "text-[#00FF88]"
                          : "text-[#8FAEFF]"
                      }`}
                    >
                      {item.role === "candidate"
                        ? "YOUR ANSWER"
                        : "MOCKER AI"}
                    </p>
                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-7 text-[#C1C7D0]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#707783]">
              No transcript is available.
            </p>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-10 flex flex-col items-center justify-between gap-5 border-t border-[#222A34] pt-7 sm:flex-row">
          <div>
            <p className="text-sm font-semibold text-white">
              Every interview makes you better.
            </p>

            <p className="mt-1 text-xs text-[#707783]">
              Keep practising and track your progress.
            </p>
          </div>

          <Link
            href="/interview"
            className="group flex items-center justify-center gap-2 rounded-xl bg-[#00FF88] px-6 py-3.5 text-sm font-bold text-[#050608] shadow-[0_0_25px_rgba(0,255,136,0.12)] transition hover:bg-[#00E67A] hover:shadow-[0_0_30px_rgba(0,255,136,0.2)]"
          >
            Practise Again

            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </footer>

      </div>
    </main>
  );
}
