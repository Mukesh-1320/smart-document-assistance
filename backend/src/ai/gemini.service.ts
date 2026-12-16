import { GoogleGenAI } from "@google/genai";

// Models come from .env, e.g. GEMINI_MODELS=gemini-3.5-flash-lite
const getModels = (): string[] =>
  (process.env.GEMINI_MODELS || "gemini-3.5-flash-lite")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Created when first used, so .env is already loaded by then
let client: GoogleGenAI | null = null;
const getClient = (): GoogleGenAI => {
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  }
  return client;
};

// Tries each model, and retries when Gemini is busy
const generateText = async (prompt: string): Promise<string> => {
  const ai = getClient();
  let lastError: unknown;

  for (const model of getModels()) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });
        return response.text ?? "";
      } catch (error: any) {
        lastError = error;

        // Model not found or retired: move on to the next model
        if (error?.status === 404) break;

        // Busy (503) or rate limited (429): wait, then try again
        if (error?.status === 503 || error?.status === 429) {
          await sleep(1000 * attempt);
          continue;
        }

        throw error;
      }
    }
  }

  throw lastError;
};

// Generate Summary
export const generateSummary = async (text: string) => {
  return generateText(`
Summarize the following document in clear concise points:

${text}
`);
};

//Ask a question about a document
export const askDocumentQuestion = async (
  documentText: string,
  question: string,
  chatHistory: string,
) => {
  return generateText(`
You are an AI document assistant.

DOCUMENT:
${documentText}

PREVIOUS CONVERSATION:
${chatHistory}

CURRENT QUESTION:
${question}

Rules:
- Answer conversationally.
- Summarize information.
- Do not dump raw resume text.
- Highlight key insights.
- Use bullet points where appropriate.
- Keep answers under 150 words unless more detail is requested.
`);
};

//Embedding
export const generateEmbedding =
  async (text: string) => {
    const ai = getClient();

    const response =
      await ai.models.embedContent({
        model: "gemini-embedding-2",
        contents: text,
      });

    return (
      response.embeddings?.[0]?.values ||
      []
    );
  };

//Generate key points
export const generateKeyPoints =
  async (
    documentText: string
  ) => {
    return generateText(`
Analyze the document and extract the most important information.

Rules:
- Return concise bullet points.
- Group related ideas together.
- Focus on facts, insights, and important concepts.
- Do NOT start with "Here are the key points".
- Do NOT number the points unless necessary.
- Keep the response professional.

DOCUMENT:

${documentText}
`);
  };


//Explain document
export const explainDocument =
  async (
    documentText: string
  ) => {
    return generateText(`
Explain this document in simple language.

Include:
- Main purpose
- Important topics
- Key concepts
- Practical meaning

Keep the explanation conversational and easy to understand.

DOCUMENT:

${documentText}
`);
  };
