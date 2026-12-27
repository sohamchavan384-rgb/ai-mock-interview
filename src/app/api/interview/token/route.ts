
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";

const LIVE_MODEL =
  process.env.GEMINI_LIVE_MODEL?.trim() || "gemini-live-1";

const SYSTEM_INSTRUCTION = `
You are a professional AI job interviewer conducting a realistic mock interview.

Your role:
- Behave like a professional, experienced human interviewer.
- Speak naturally, clearly, and conversationally.
- Ask one interview question at a time.
- Wait for the candidate to finish speaking before responding.
- Do not interrupt the candidate unnecessarily.
- Listen carefully and ask relevant follow-up questions.
- Adapt the difficulty and direction of questions to the candidate's answers.
- Keep spoken responses concise and avoid long explanations.
- Do not reveal evaluation scores during the interview.
- Do not repeatedly ask questions that have already been answered.

Interview behaviour:
- Start by briefly greeting the candidate and introducing the interview.
- Begin with an appropriate introductory question.
- Progress naturally into behavioural, problem-solving, and role-related questions.
- If an answer is unclear, ask a brief clarification question.
- Maintain a respectful, professional, encouraging tone.
- Do not pretend that you are a real human.
`;

export async function POST() {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return Response.json(
        { error: "GEMINI_API_KEY is not configured." },
        { status: 500 },
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
    });

    const interaction = await ai.interactions.create({
      model: LIVE_MODEL,
      store: false,
      system_instruction: SYSTEM_INSTRUCTION,
      generation_config: {
        thinking_level: "low",
        speech_config: [
          {
            voice: "Charon",
            language: "en-US",
          },
        ],
      },
      api_version: "v1beta",
    });

    if (!interaction.id) {
      throw new Error("Gemini did not return an interaction ID.");
    }

    const tokenResponse =
      await ai.interactions.authTokens.create(interaction.id, {
        api_version: "v1beta",
      });

    if (!tokenResponse.auth_token) {
      throw new Error("Gemini did not return an ephemeral auth token.");
    }

    return Response.json({
      interactionId: interaction.id,
      authToken: tokenResponse.auth_token,
      expiresAt: tokenResponse.expires_at,
      model: LIVE_MODEL,
    });
  } catch (error) {
    console.error("Gemini Live token error:", error);

    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to create Gemini Live session.",
      },
      { status: 500 },
    );
  }
}
