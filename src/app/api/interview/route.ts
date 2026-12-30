
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type HistoryItem = {
  role: "interviewer" | "candidate";
  text: string;
};

type CategoryScores = {
  communication: number | null;
  relevance: number | null;
  clarity: number | null;
  confidence: number | null;
  completeness: number | null;
};

type FinalEvaluation = {
  transcript: string;
  score: number;
  categoryScores: CategoryScores;
  feedback: string;
  strengths: string[];
  improvements: string[];
  nextQuestion: string;
};

type EvaluationResult = {
  score?: unknown;
  categoryScores?: {
    communication?: unknown;
    relevance?: unknown;
    clarity?: unknown;
    confidence?: unknown;
    completeness?: unknown;
  };
  feedback?: unknown;
  strengths?: unknown;
  improvements?: unknown;
};

const EVALUATION_MODEL =
  process.env.GROQ_ANALYSIS_MODEL?.trim() ||
  "openai/gpt-oss-120b";

const MAX_ATTEMPTS = 3;
const RETRY_DELAYS = [1500, 3000];

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorDetails(error: unknown) {
  const err = error as {
    message?: string;
    status?: string | number;
    statusCode?: number;
  };

  const message =
    typeof err?.message === "string"
      ? err.message
      : String(error);

  const status = Number(err?.status ?? err?.statusCode ?? 0);

  const combined = `${status} ${message}`.toLowerCase();

  const isRateLimited =
    status === 429 ||
    combined.includes("429") ||
    combined.includes("rate limit") ||
    combined.includes("too many requests");

  const isUnavailable =
    status === 503 ||
    combined.includes("503") ||
    combined.includes("unavailable") ||
    combined.includes("overloaded");

  const isServerError =
    [500, 502, 504].includes(status) ||
    combined.includes("internal server error") ||
    combined.includes("bad gateway") ||
    combined.includes("gateway timeout");

  const isNetworkError =
    error instanceof TypeError;

  return {
    message,
    status,
    isRateLimited,
    isUnavailable,
    isRetryable:
      isRateLimited ||
      isUnavailable ||
      isServerError ||
      isNetworkError,
  };
}

function cleanStringArray(value: unknown, maxItems = 5): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0,
    )
    .map((item) => item.trim().slice(0, 500))
    .slice(0, maxItems);
}

function parseScore(value: unknown): number | null {
  const parsed = Number(value);

  if (
    value === null ||
    value === undefined ||
    value === "" ||
    !Number.isFinite(parsed)
  ) {
    return null;
  }

  return Math.max(1, Math.min(10, Math.round(parsed)));
}

function cleanCategoryScores(value: unknown): CategoryScores {
  const scores = (
    value && typeof value === "object"
      ? value
      : {}
  ) as Record<string, unknown>;

  return {
    communication: parseScore(scores.communication),
    relevance: parseScore(scores.relevance),
    clarity: parseScore(scores.clarity),
    confidence: parseScore(scores.confidence),
    completeness: parseScore(scores.completeness),
  };
}

export async function POST(request: NextRequest) {
  const requestStartedAt = Date.now();

  try {
    const apiKey = process.env.GROQ_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing from .env.local." },
        { status: 500 },
      );
    }

    const body = await request.json();
    const history = body?.history;

    if (!Array.isArray(history)) {
      return NextResponse.json(
        { error: "A completed interview history is required." },
        { status: 400 },
      );
    }

    const validHistory: HistoryItem[] = history
      .filter((item: unknown): item is HistoryItem => {
        if (!item || typeof item !== "object") {
          return false;
        }

        const entry = item as Record<string, unknown>;

        return (
          (entry.role === "interviewer" ||
            entry.role === "candidate") &&
          typeof entry.text === "string" &&
          entry.text.trim().length > 0
        );
      })
      .slice(0, 100)
      .map((item) => ({
        role: item.role,
        text: item.text.trim().slice(0, 5000),
      }));

    const candidateAnswers = validHistory.filter(
      (item) => item.role === "candidate",
    );

    if (candidateAnswers.length === 0) {
      return NextResponse.json(
        {
          error:
            "No candidate responses were found. Complete at least one interview answer before requesting an evaluation.",
        },
        { status: 400 },
      );
    }

    const transcript = validHistory
      .map((item) => {
        const speaker =
          item.role === "candidate" ? "Candidate" : "Interviewer";

        return `${speaker}: ${item.text}`;
      })
      .join("\n\n");

    const prompt = `
You are an experienced professional hiring manager and interview evaluator.

Evaluate the candidate's COMPLETE interview performance using the transcript below.

FULL INTERVIEW TRANSCRIPT:

${transcript}

EVALUATION REQUIREMENTS:

Evaluate the candidate's overall performance across the entire interview.

You must provide:

1. One overall interview score.
2. Five separate category scores.
3. Detailed overall feedback.
4. Genuine strengths.
5. Practical areas for improvement.

CATEGORY-WISE SCORING:

Score every category independently on a scale of 1 to 10.

1. COMMUNICATION:
Evaluate how effectively the candidate communicates ideas, explains answers, and conveys information.

2. RELEVANCE:
Evaluate how directly and appropriately the answers address the interviewer's questions.

3. CLARITY:
Evaluate how understandable, organized, and logically structured the candidate's answers are.

4. CONFIDENCE:
Evaluate confidence demonstrated through the candidate's wording, decisiveness, and ability to explain their reasoning.
IMPORTANT: You only have a text transcript. Do not claim to assess vocal tone, body language, eye contact, or physical confidence.

5. COMPLETENESS:
Evaluate whether the candidate provides sufficiently developed answers, relevant details, explanations, and examples where appropriate.

CATEGORY SCORING RULES:

- Give each category its own independent integer score from 1 to 10.
- Do not simply copy the overall score into every category.
- Base every category score on evidence from the transcript.
- If the transcript does not provide enough evidence to assess a category, use 5 and explain the limitation in the feedback.
- Do not reward long answers automatically.
- A concise but accurate answer can receive a high score.
- Do not penalize the candidate for topics that were never explored.

OVERALL SCORING:

Give one overall integer score from 1 to 10.

Use this general interpretation:

1-2: Very limited demonstration of relevant knowledge or communication.
3-4: Significant knowledge gaps; basic understanding needs improvement.
5-6: Developing performance with some demonstrated understanding.
7-8: Good performance with solid understanding and practical reasoning.
9-10: Excellent performance with consistently accurate, clear and well-reasoned answers.

The overall score should reflect the complete interview. Consider the five category scores, interview difficulty, and role-related expectations. It does not have to be their exact arithmetic average.

FAIRNESS AND ACCURACY:

- Consider the difficulty and context of the questions.
- Be fair to entry-level and fresher candidates.
- Do not expect professional-level experience from a beginner.
- Identify genuine strengths demonstrated in the transcript.
- Distinguish an incorrect answer from a topic that was never explored.
- Never invent qualifications, experience, achievements, or information.
- Do not assume a candidate lacks knowledge simply because a topic was not asked.

FEEDBACK:

- Explain the overall result and the reasons behind the score.
- Discuss the category-wise performance where useful.
- Give constructive, specific and professional feedback.
- Provide at most 5 strengths.
- Provide at most 5 improvements.
- Make improvement suggestions actionable and relevant to demonstrated gaps.

Do not generate another interview question. The interview has ended.

Return ONLY valid JSON in this exact structure:

{
  "score": 7,
  "categoryScores": {
    "communication": 8,
    "relevance": 7,
    "clarity": 8,
    "confidence": 6,
    "completeness": 7
  },
  "feedback": "Detailed overall interview assessment, including explanations of the category scores.",
  "strengths": [
    "Specific demonstrated strength."
  ],
  "improvements": [
    "Specific actionable improvement."
  ]
}

OUTPUT RULES:

- Overall score must be an integer from 1 to 10.
- Every category score must be an integer from 1 to 10.
- Feedback must be a non-empty string.
- Strengths and improvements must be arrays of strings.
- Provide no more than 5 items in either array.
- Base every observation on the actual transcript.
- Do not include Markdown.
- Do not include explanations outside the JSON.
`;

    console.log(
      `[Interview] Final evaluation started | Provider: Groq | Model: ${EVALUATION_MODEL} | Candidate answers: ${candidateAnswers.length}`,
    );

    let result: EvaluationResult | null = null;
    let lastError: unknown;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const attemptStartedAt = Date.now();

      try {
        console.log(
          `[Interview] Groq evaluation attempt ${attempt}/${MAX_ATTEMPTS}`,
        );

        const response = await fetch(
          "https://api.groq.com/openai/v1/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: EVALUATION_MODEL,
              messages: [
                {
                  role: "system",
                  content:
                    "You are a fair, precise and experienced professional interview evaluator. Follow the evaluation requirements exactly and return valid JSON only.",
                },
                {
                  role: "user",
                  content: prompt,
                },
              ],
              response_format: {
                type: "json_object",
              },
              reasoning_effort: "medium",
              reasoning_format: "hidden",
              temperature: 0.2,
              max_completion_tokens: 4000,
            }),
          },
        );

        const data = await response.json();

        if (!response.ok) {
          const apiMessage =
            data?.error?.message ||
            `Groq API request failed with status ${response.status}.`;

          throw Object.assign(new Error(apiMessage), {
            status: response.status,
          });
        }

        const raw = data?.choices?.[0]?.message?.content;

        if (typeof raw !== "string" || !raw.trim()) {
          throw new Error("Groq returned an empty evaluation.");
        }

        const cleaned = raw
          .replace(/^```json\s*/i, "")
          .replace(/\s*```$/, "")
          .trim();

        try {
          result = JSON.parse(cleaned) as EvaluationResult;
        } catch {
          console.error(
            "[Interview] Invalid Groq JSON response:",
            raw,
          );

          throw new Error(
            "Groq returned an invalid evaluation format.",
          );
        }

        console.log(
          `[Interview] Attempt ${attempt} succeeded in ${
            Date.now() - attemptStartedAt
          } ms`,
        );

        break;
      } catch (error) {
        lastError = error;

        const details = getErrorDetails(error);

        console.error(
          `[Interview] Attempt ${attempt} failed | Retryable: ${details.isRetryable} | Error: ${details.message}`,
        );

        if (
          !details.isRetryable ||
          attempt === MAX_ATTEMPTS
        ) {
          throw error;
        }

        const delay = RETRY_DELAYS[attempt - 1];

        console.log(`[Interview] Retrying in ${delay} ms...`);

        await wait(delay);
      }
    }

    if (!result) {
      throw lastError || new Error("Groq returned no evaluation.");
    }

    const parsedScore = parseScore(result.score);

    if (parsedScore === null) {
      throw new Error(
        "Groq did not return a valid overall interview score.",
      );
    }

    const feedback =
      typeof result.feedback === "string"
        ? result.feedback.trim()
        : "";

    if (!feedback) {
      throw new Error(
        "Groq did not return the required evaluation feedback.",
      );
    }

    const categoryScores = cleanCategoryScores(
      result.categoryScores,
    );

    const evaluation: FinalEvaluation = {
      // Preserve the original server-generated transcript.
      transcript,

      score: parsedScore,

      categoryScores,

      feedback,

      strengths: cleanStringArray(result.strengths),

      improvements: cleanStringArray(result.improvements),

      // The interview is complete.
      nextQuestion: "",
    };

    console.log(
      `[Interview] Final evaluation completed in ${
        Date.now() - requestStartedAt
      } ms | Score: ${evaluation.score}/10`,
    );

    console.log(
      "[Interview] Category scores:",
      evaluation.categoryScores,
    );

    return NextResponse.json(evaluation);
  } catch (error) {
    console.error(
      "[Interview] Final evaluation error:",
      error,
    );

    const details = getErrorDetails(error);

    let status = 500;
    let message =
      "Your final evaluation could not be completed. Please try again.";

    if (details.isRateLimited) {
      status = 429;
      message =
        "Groq is receiving too many requests or the rate limit has been reached. Please try again shortly.";
    } else if (details.isUnavailable || details.isRetryable) {
      status = 503;
      message =
        "Groq is temporarily unavailable. Your final evaluation could not be completed. Please try again shortly.";
    } else if (
      details.status === 401 ||
      details.status === 403
    ) {
      status = details.status;
      message =
        "Groq authentication failed. Please check your GROQ_API_KEY.";
    }

    console.error(
      `[Interview] Request failed | HTTP ${status} | Total time: ${
        Date.now() - requestStartedAt
      } ms`,
    );

    return NextResponse.json(
      { error: message },
      { status },
    );
  }
}
