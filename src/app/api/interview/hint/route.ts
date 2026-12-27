
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";
export const maxDuration = 30;

const HINT_MODEL =
  process.env.GEMINI_HINT_MODEL?.trim() || "gemini-3.5-flash-lite";

type HintRequest = {
  question?: string;
  interviewQuestion?: string;
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return Response.json(
        { error: "The hint service is temporarily unavailable." },
        { status: 500 }
      );
    }

    const body = (await request.json()) as HintRequest;
    const question = body.question?.trim();
    const interviewQuestion = body.interviewQuestion?.trim();

    if (!question) {
      return Response.json(
        { error: "Please enter a question to get help." },
        { status: 400 }
      );
    }

    if (
      question.length > 1500 ||
      (interviewQuestion?.length ?? 0) > 1500
    ) {
      return Response.json(
        { error: "Please shorten your question and try again." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: HINT_MODEL,
      contents: `
Current interview question:
${interviewQuestion || "Not provided"}

Candidate's question:
${question}
      `,
      config: {
        systemInstruction: `
You are a professional interview preparation assistant.

Help the candidate understand how to answer their current interview question.

Instructions:
- Answer the candidate's actual question directly.
- Give practical, specific guidance.
- If they ask how to answer, provide a clear answer structure.
- If they ask for an example, provide a realistic sample answer they can adapt.
- Never invent personal experiences or qualifications for the candidate.
- Encourage the candidate to use genuine examples from their own experience.
- Keep answers concise, useful, and easy to understand.
- Use headings and bullet points when helpful.
- Do not mention AI providers, models, APIs, or internal technology.
        `,
        temperature: 0.5,
      },
    });

    const hint = response.text?.trim();

    if (!hint) {
      throw new Error("No guidance was generated. Please try again.");
    }

    return Response.json({ hint });
  } catch (error) {
    console.error("Interview hint error:", error);

    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not generate guidance. Please try again.",
      },
      { status: 500 }
    );
  }
}
