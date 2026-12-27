
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";
export const maxDuration = 60;

type HistoryItem = {
  role: "interviewer" | "candidate";
  text: string;
};

type FinalEvaluation = {
  transcript: string;
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  nextQuestion: string;
};

const EVALUATION_MODEL =
  process.env.GEMINI_EVALUATION_MODEL?.trim() ||
  "gemini-3.5-flash-lite";

const MAX_ATTEMPTS = 3;
const RETRY_DELAYS = [1500, 3000];

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorDetails(error: unknown) {
  const err = error as {
    message?: string;
    status?: string | number;
    code?: string | number;
    statusCode?: number;
  };

  const message =
    typeof err?.message === "string"
      ? err.message
      : String(error);

  const status = String(
    err?.status ?? err?.statusCode ?? err?.code ?? ""
  ).toLowerCase();

  const combined = `${status} ${message}`.toLowerCase();

  const isRateLimited =
    combined.includes("429") ||
    combined.includes("resource_exhausted") ||
    combined.includes("too many requests");

  const isUnavailable =
    combined.includes("503") ||
    combined.includes("unavailable") ||
    combined.includes("overloaded") ||
    combined.includes("high demand");

  const isServerError =
    combined.includes("500") ||
    combined.includes("502") ||
    combined.includes("504") ||
    combined.includes("internal server error") ||
    combined.includes("bad gateway") ||
    combined.includes("gateway timeout");

  return {
    message,
    isRetryable:
      isRateLimited || isUnavailable || isServerError,
    isRateLimited,
    isUnavailable,
  };
}

export async function POST(request: NextRequest) {
  const requestStartedAt = Date.now();

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing from .env.local." },
        { status: 500 }
      );
    }

    if (EVALUATION_MODEL.toLowerCase().includes("live")) {
      return NextResponse.json(
        {
          error:
            "Invalid evaluation model. Use a GenerateContent-compatible model in GEMINI_EVALUATION_MODEL.",
        },
        { status: 500 }
      );
    }

    const body = await request.json();

    const history = body?.history;

    if (!Array.isArray(history)) {
      return NextResponse.json(
        { error: "A completed interview history is required." },
        { status: 400 }
      );
    }

    const validHistory: HistoryItem[] = history
      .filter(
        (item: unknown): item is HistoryItem => {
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
        }
      )
      .slice(0, 100)
      .map((item) => ({
        role: item.role,
        text: item.text.trim().slice(0, 5000),
      }));

    const candidateAnswers = validHistory.filter(
      (item) => item.role === "candidate"
    );

    if (candidateAnswers.length === 0) {
      return NextResponse.json(
        {
          error:
            "No candidate responses were found. Complete at least one interview answer before requesting an evaluation.",
        },
        { status: 400 }
      );
    }

    const transcript = validHistory
      .map((item) => {
        const speaker =
          item.role === "candidate"
            ? "Candidate"
            : "Interviewer";

        return `${speaker}: ${item.text}`;
      })
      .join("\n\n");

    const prompt = `
You are an experienced professional hiring manager
and interview evaluator.

Your task is to evaluate the candidate's COMPLETE interview,
not individual answers in isolation.

FULL INTERVIEW TRANSCRIPT:

${transcript}

EVALUATION REQUIREMENTS:

1. Evaluate the candidate's overall performance across
   the entire interview.

2. Assess:
   - Relevance and accuracy of answers.
   - Clarity of communication.
   - Confidence demonstrated through responses.
   - Logical structure and organization.
   - Technical or role-related understanding.
   - Problem-solving ability where applicable.
   - Specificity and use of examples.
   - Professionalism.

3. Consider the difficulty and context of the questions.
   Do not penalize the candidate for questions that were
   not asked or topics that were not covered.

4. Identify genuine strengths demonstrated in the transcript.

5. Identify practical areas where the candidate can improve.
   Give actionable suggestions rather than generic criticism.

6. Never invent qualifications, experience, achievements,
   or information that the candidate did not provide.

7. Be fair to entry-level candidates. Do not expect
   professional-level experience from a beginner.

8. Give one overall score from 1 to 10 based on the
   candidate's complete interview performance.

9. The feedback should explain the overall result and
   identify the most important reasons behind the score.

10. Do not generate another interview question.
    The interview has already ended.

Return ONLY valid JSON in this exact structure:

{
  "transcript": "Complete interview transcript",
  "score": 7,
  "feedback": "Detailed overall interview assessment",
  "strengths": [
    "Specific demonstrated strength"
  ],
  "improvements": [
    "Specific actionable improvement"
  ],
  "nextQuestion": ""
}

OUTPUT RULES:

- Score must be an integer from 1 to 10.
- Provide at most 5 strengths.
- Provide at most 5 improvements.
- Feedback should be detailed but concise enough to read.
- Base every observation on the actual transcript.
- Do not include Markdown.
- Do not include explanations outside the JSON.
`;

    const ai = new GoogleGenAI({ apiKey });

    console.log(
      `[Interview] Final evaluation started | Model: ${EVALUATION_MODEL} | Candidate answers: ${candidateAnswers.length}`
    );

    let response;
    let lastError: unknown;

    for (
      let attempt = 1;
      attempt <= MAX_ATTEMPTS;
      attempt++
    ) {
      const attemptStartedAt = Date.now();

      try {
        console.log(
          `[Interview] Final evaluation attempt ${attempt}/${MAX_ATTEMPTS}`
        );

        response = await ai.models.generateContent({
          model: EVALUATION_MODEL,
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          config: {
            responseMimeType: "application/json",
            temperature: 0.3,
            maxOutputTokens: 1500,
          },
        });

        console.log(
          `[Interview] Attempt ${attempt} succeeded in ${
            Date.now() - attemptStartedAt
          } ms`
        );

        break;
      } catch (error) {
        lastError = error;

        const details = getErrorDetails(error);

        console.error(
          `[Interview] Attempt ${attempt} failed | Retryable: ${details.isRetryable} | Error: ${details.message}`
        );

        if (
          !details.isRetryable ||
          attempt === MAX_ATTEMPTS
        ) {
          throw error;
        }

        const delay = RETRY_DELAYS[attempt - 1];

        console.log(
          `[Interview] Retrying in ${delay} ms...`
        );

        await wait(delay);
      }
    }

    if (!response) {
      throw (
        lastError ||
        new Error("Gemini returned no response.")
      );
    }

    const raw = response.text;

    if (!raw) {
      throw new Error(
        "Gemini returned an empty evaluation."
      );
    }

    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    let result: Partial<FinalEvaluation>;

    try {
      result = JSON.parse(cleaned) as Partial<FinalEvaluation>;
    } catch {
      console.error(
        "[Interview] Invalid Gemini JSON:",
        raw
      );

      throw new Error(
        "Gemini returned an invalid evaluation format."
      );
    }

    const parsedScore = Number(result.score);

    const evaluation: FinalEvaluation = {
      transcript:
        typeof result.transcript === "string" &&
        result.transcript.trim()
          ? result.transcript
          : transcript,

      score: Math.max(
        1,
        Math.min(
          10,
          Number.isFinite(parsedScore)
            ? Math.round(parsedScore)
            : 5
        )
      ),

      feedback:
        typeof result.feedback === "string" &&
        result.feedback.trim()
          ? result.feedback
          : "Your interview has been evaluated.",

      strengths: Array.isArray(result.strengths)
        ? result.strengths
            .filter(
              (item): item is string =>
                typeof item === "string"
            )
            .slice(0, 5)
        : [],

      improvements: Array.isArray(result.improvements)
        ? result.improvements
            .filter(
              (item): item is string =>
                typeof item === "string"
            )
            .slice(0, 5)
        : [],

      // The interview is complete, so no next question is generated.
      nextQuestion: "",
    };

    console.log(
      `[Interview] Final evaluation completed in ${
        Date.now() - requestStartedAt
      } ms | Score: ${evaluation.score}/10`
    );

    return NextResponse.json(evaluation);
  } catch (error) {
    console.error(
      "[Interview] Final evaluation error:",
      error
    );

    const details = getErrorDetails(error);

    let status = 500;
    let message = details.message;

    if (details.isRateLimited) {
      status = 429;
      message =
        "Gemini is receiving too many requests. Your final evaluation could not be completed. Please try again shortly.";
    } else if (details.isUnavailable) {
      status = 503;
      message =
        "Gemini is temporarily unavailable due to high demand. Your final evaluation could not be completed. Please try again shortly.";
    } else if (details.isRetryable) {
      status = 503;
      message =
        "Gemini's servers are temporarily unavailable. Please try again shortly.";
    }

    console.error(
      `[Interview] Request failed | HTTP ${status} | Total time: ${
        Date.now() - requestStartedAt
      } ms`
    );

    return NextResponse.json(
      { error: message },
      { status }
    );
  }
}
