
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
} from "lucide-react";

type HistoryItem = {
  role: "interviewer" | "candidate";
  text: string;
};

type AnalysisData = {
  evaluation?: {
    score?: number;
    feedback?: string;
    overallFeedback?: string;
    strengths?: string[];
    improvements?: string[];
  };
  history?: HistoryItem[];
  elapsedSeconds?: number;
  questionCount?: number;
  candidateName?: string;
  evaluationError?: string;
  error?: string;
};

function formatTime(seconds: number) {
  const safeSeconds = Math.max(0, seconds || 0);
  const minutes = Math.floor(safeSeconds / 60);
  const remaining = safeSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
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
        <LoaderCircle className="animate-spin text-[#00FF88]" size={30} />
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
          className="mt-7 rounded-xl bg-[#00FF88] px-6 py-3 text-sm font-bold text-[#050608]"
        >
          Start an Interview
        </Link>
      </main>
    );
  }

  const evaluation = data.evaluation;

  const score =
    typeof evaluation?.score === "number" &&
    Number.isFinite(evaluation.score)
      ? Math.max(0, Math.min(10, evaluation.score))
      : null;

  const overallFeedback =
    evaluation?.overallFeedback || evaluation?.feedback;

  const history = data.history || [];

  const candidateResponses = history.filter(
    (item) => item.role === "candidate"
  );

  return (
    <main className="min-h-screen bg-[#050608] px-5 py-8 text-white md:px-10 md:py-12">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}

        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Image
              src="/images/logo.png"
              alt="Mocker AI Logo"
              width={105}
              height={105}
              priority
              className="h-16 w-16 object-contain"
            />

            <span className="text-lg font-bold tracking-[-0.06em]">
              MOCKER <span className="text-[#00FF88]">AI</span>
            </span>
          </Link>

          <Link
            href="/interview"
            className="flex items-center gap-2 text-xs font-semibold text-[#A1A7B3] transition hover:text-[#00FF88]"
          >
            <ArrowLeft size={15} />
            Back to Interview
          </Link>
        </header>

        {/* PAGE TITLE */}

        <div className="mb-9">
          <span className="text-xs font-bold tracking-[0.2em] text-[#00FF88]">
            INTERVIEW RESULTS
          </span>

          <h1 className="mt-4 text-3xl font-bold tracking-tight md:text-5xl">
            Performance Analysis
          </h1>

          {data.candidateName && (
            <p className="mt-3 text-sm text-[#707783]">
              Interview report for{" "}
              <span className="font-semibold text-white">
                {data.candidateName}
              </span>
            </p>
          )}

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#A1A7B3]">
            Review your interview performance, understand your strengths,
            identify weaknesses and discover where you can improve.
          </p>
        </div>

        {/* EVALUATION ERROR */}

        {data.evaluationError && (
          <div className="mb-7 rounded-xl border border-[#F4B942]/20 bg-[#0D1118] p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F4B942]">
              <AlertCircle size={17} />
              Evaluation unavailable
            </div>

            <p className="mt-2 text-sm leading-6 text-[#A1A7B3]">
              Your interview transcript is available, but the AI evaluation
              could not be generated.
            </p>

            <p className="mt-2 text-xs leading-5 text-[#707783]">
              {data.evaluationError}
            </p>
          </div>
        )}

        {/* OVERALL SCORE */}

        <section className="grid gap-5 md:grid-cols-[0.8fr_1.2fr]">

          <div className="rounded-2xl border border-[#222A34] bg-[#0D1118] p-7">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Award size={18} className="text-[#00FF88]" />
              Overall Performance
            </div>

            {score !== null ? (
              <>
                <div className="mt-7 flex items-end gap-2">
                  <span className="text-6xl font-bold tracking-tight text-[#00FF88]">
                    {score.toFixed(1)}
                  </span>

                  <span className="mb-2 text-lg text-[#707783]">
                    / 10
                  </span>
                </div>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#252D38]">
                  <div
                    className="h-full rounded-full bg-[#00FF88] transition-all"
                    style={{ width: `${score * 10}%` }}
                  />
                </div>

                <p className="mt-3 text-xs text-[#707783]">
                  Based on your interview answers.
                </p>
              </>
            ) : (
              <p className="mt-6 text-sm text-[#A1A7B3]">
                No numerical score was returned.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[#222A34] bg-[#0D1118] p-7">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <TrendingUp size={18} className="text-[#00FF88]" />
              Overall Feedback
            </div>

            <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#A1A7B3]">
              {overallFeedback ||
                "Overall feedback is not available for this interview."}
            </p>
          </div>
        </section>

        {/* STRENGTHS AND IMPROVEMENTS */}

        <section className="mt-7 grid gap-5 md:grid-cols-2">

          <div className="rounded-2xl border border-[#00FF88]/20 bg-[#0D1118] p-6 md:p-7">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={21} className="text-[#00FF88]" />

              <h2 className="text-lg font-semibold">
                Where You Did Well
              </h2>
            </div>

            {evaluation?.strengths?.length ? (
              <ul className="mt-6 space-y-4">
                {evaluation.strengths.map((item, index) => (
                  <li
                    key={index}
                    className="flex gap-3 text-sm leading-6 text-[#A1A7B3]"
                  >
                    <CheckCircle2
                      size={16}
                      className="mt-1 shrink-0 text-[#00FF88]"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-[#707783]">
                No strengths were returned.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[#F4B942]/20 bg-[#0D1118] p-6 md:p-7">
            <div className="flex items-center gap-3">
              <AlertCircle size={21} className="text-[#F4B942]" />

              <h2 className="text-lg font-semibold">
                Areas to Improve
              </h2>
            </div>

            {evaluation?.improvements?.length ? (
              <ul className="mt-6 space-y-4">
                {evaluation.improvements.map((item, index) => (
                  <li
                    key={index}
                    className="flex gap-3 text-sm leading-6 text-[#A1A7B3]"
                  >
                    <AlertCircle
                      size={16}
                      className="mt-1 shrink-0 text-[#F4B942]"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-[#707783]">
                No improvement suggestions were returned.
              </p>
            )}
          </div>
        </section>

        {/* INTERVIEW SUMMARY */}

        <section className="mt-7 rounded-2xl border border-[#222A34] bg-[#0D1118] p-6 md:p-7">
          <div className="flex items-center gap-3">
            <Clock3 size={19} className="text-[#00FF88]" />

            <h2 className="text-lg font-semibold">
              Interview Summary
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">

            <div className="rounded-xl bg-[#080D14] p-4">
              <p className="text-xs text-[#707783]">Duration</p>

              <p className="mt-2 text-xl font-bold">
                {formatTime(data.elapsedSeconds || 0)}
              </p>
            </div>

            <div className="rounded-xl bg-[#080D14] p-4">
              <p className="text-xs text-[#707783]">Questions asked</p>

              <p className="mt-2 text-xl font-bold">
                {data.questionCount ?? 0}
              </p>
            </div>

            <div className="col-span-2 rounded-xl bg-[#080D14] p-4 md:col-span-1">
              <p className="text-xs text-[#707783]">Responses received</p>

              <p className="mt-2 text-xl font-bold">
                {candidateResponses.length}
              </p>
            </div>

          </div>
        </section>

        {/* TRANSCRIPT */}

        <section className="mt-7 rounded-2xl border border-[#222A34] bg-[#0D1118] p-6 md:p-7">
          <div className="flex items-center gap-3">
            <MessageSquare size={19} className="text-[#00FF88]" />

            <h2 className="text-lg font-semibold">
              Interview Transcript
            </h2>
          </div>

          {history.length ? (
            <div className="mt-6 space-y-5">
              {history.map((item, index) => (
                <div
                  key={index}
                  className={`rounded-xl p-4 ${
                    item.role === "candidate"
                      ? "border border-[#00FF88]/10 bg-[#00FF88]/[0.04]"
                      : "border border-[#222A34] bg-[#080D14]"
                  }`}
                >
                  <p
                    className={`mb-2 text-[10px] font-bold tracking-widest ${
                      item.role === "candidate"
                        ? "text-[#00FF88]"
                        : "text-[#A1A7B3]"
                    }`}
                  >
                    {item.role === "candidate"
                      ? "YOUR ANSWER"
                      : "INTERVIEWER"}
                  </p>

                  <p className="whitespace-pre-wrap text-sm leading-7 text-[#C1C7D0]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-5 text-sm text-[#707783]">
              No transcript is available.
            </p>
          )}
        </section>

        {/* FOOTER ACTION */}

        <div className="mt-10 flex flex-col items-center justify-between gap-5 border-t border-[#222A34] pt-7 sm:flex-row">
          <p className="text-xs text-[#707783]">
            Keep practising. Every interview is an opportunity to improve.
          </p>

          <Link
            href="/interview"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#00FF88] px-6 py-3.5 text-sm font-bold text-[#050608] transition hover:bg-[#00E67A]"
          >
            Practise Again
            <ArrowRight size={16} />
          </Link>
        </div>

      </div>
    </main>
  );
}
