import type { GoogleGenAI } from "@google/genai" with {
  "resolution-mode": "import"
};

// Models come from .env
// Example: GEMINI_MODELS=gemini-3.5-flash-lite
const getModels = (): string[] =>
  (process.env.GEMINI_MODELS || "gemini-3.5-flash-lite")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

// Sleep helper for retry handling
const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// ============================================
// GEMINI CLIENT INITIALIZATION
// ============================================

// Created only when first used
let client: GoogleGenAI | null = null;

const getClient = async (): Promise<GoogleGenAI> => {
  if (!client) {
    // Dynamic import fixes ESM/CommonJS compatibility
    const { GoogleGenAI } = await import("@google/genai");

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    client = new GoogleGenAI({
      apiKey,
    });
  }

  return client;
};

// ============================================
// GENERATE TEXT
// ============================================

// Tries configured models and retries when busy
const generateText = async (
  prompt: string
): Promise<string> => {
  const ai = await getClient();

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

        // Model unavailable: try the next model
        if (error?.status === 404) {
          break;
        }

        // Retry when busy or rate limited
        if (
          error?.status === 503 ||
          error?.status === 429
        ) {
          await sleep(1000 * attempt);
          continue;
        }

        throw error;
      }
    }
  }

  throw lastError;
};

// ============================================
// GENERATE DOCUMENT SUMMARY
// ============================================

export const generateSummary = async (
  text: string
): Promise<string> => {
  return generateText(`
Summarize the following document in clear concise points:

${text}
`);
};

// ============================================
// ASK QUESTIONS ABOUT A DOCUMENT
// ============================================

export const askDocumentQuestion = async (
  documentText: string,
  question: string,
  chatHistory: string
): Promise<string> => {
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

// ============================================
// GENERATE EMBEDDINGS
// ============================================

export const generateEmbedding = async (
  text: string
): Promise<number[]> => {
  const ai = await getClient();

  const response = await ai.models.embedContent({
    model: "gemini-embedding-2",
    contents: text,
  });

  return response.embeddings?.[0]?.values || [];
};

// ============================================
// GENERATE KEY POINTS
// ============================================

export const generateKeyPoints = async (
  documentText: string
): Promise<string> => {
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

// ============================================
// EXPLAIN DOCUMENT
// ============================================

export const explainDocument = async (
  documentText: string
): Promise<string> => {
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