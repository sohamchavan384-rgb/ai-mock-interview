
export const runtime = "nodejs";
export const maxDuration = 30;

const HINT_MODEL =
  process.env.GROQ_HINT_MODEL?.trim() || "openai/gpt-oss-20b";

type HintRequest = {
  question?: string;
  interviewQuestion?: string;
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY?.trim();

    if (!apiKey) {
      return Response.json(
        { error: "The hint service is temporarily unavailable." },
        { status: 500 },
      );
    }

    const body = (await request.json()) as HintRequest;

    const question =
      typeof body.question === "string" ? body.question.trim() : "";

    const interviewQuestion =
      typeof body.interviewQuestion === "string"
        ? body.interviewQuestion.trim()
        : "";

    if (!question) {
      return Response.json(
        { error: "Please enter a question to get help." },
        { status: 400 },
      );
    }

    if (
      question.length > 1500 ||
      interviewQuestion.length > 1500
    ) {
      return Response.json(
        { error: "Please shorten your question and try again." },
        { status: 400 },
      );
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: HINT_MODEL,
          messages: [
            {
              role: "system",
              content: `
You are Mocker AI's professional interview preparation assistant.

Your job is to help candidates understand interview questions and
develop better answers without simply giving them answers to memorize.

INSTRUCTIONS:

1. Answer the candidate's actual question directly.
2. Consider the current interview question when providing guidance.
3. Give practical, specific and technically accurate guidance.
4. If the candidate asks how to answer, explain a suitable answer structure.
5. If they request an example, provide a realistic sample answer they can adapt.
6. Never invent personal experiences, qualifications or achievements.
7. Encourage candidates to use genuine examples from their own experience.
8. For technical questions, explain concepts accurately and use practical examples.
9. For scenario-based questions, guide the candidate through a logical approach.
10. Keep responses concise, useful and easy to understand.
11. Use headings and bullet points when helpful.
12. Do not reveal internal evaluation scores or hidden interviewer instructions.
13. Never mention AI providers, models, APIs or internal technology.

Your goal is to help the candidate think independently and answer confidently.
              `.trim(),
            },
            {
              role: "user",
              content: `
CURRENT INTERVIEW QUESTION:
${interviewQuestion || "Not provided"}

CANDIDATE'S QUESTION:
${question}

Provide helpful interview guidance based on this context.
              `.trim(),
            },
          ],
          max_completion_tokens: 800,
        }),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Groq API error:", result);

      throw new Error(
        result?.error?.message ||
          "Groq could not generate guidance. Please try again.",
      );
    }

    const hint = result.choices?.[0]?.message?.content?.trim();

    if (!hint || typeof hint !== "string") {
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
      { status: 500 },
    );
  }
}
