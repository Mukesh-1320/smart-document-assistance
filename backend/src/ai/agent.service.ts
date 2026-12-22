import type { GoogleGenAI } from "@google/genai" with {
  "resolution-mode": "import"
};

// ============================================
// GEMINI CLIENT INITIALIZATION
// ============================================

// Initialize Gemini only when needed
let client: GoogleGenAI | null = null;

const getClient = async (): Promise<GoogleGenAI> => {
  if (!client) {
    // Dynamic import for ESM/CommonJS compatibility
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
// AGENTIC RAG ACTION ROUTER
// ============================================

export const decideAction = async (
  question: string
): Promise<string> => {

  // Initialize Gemini client
  const ai = await getClient();

  // Get the first configured Gemini model
  const model =
    process.env.GEMINI_MODELS
      ?.split(",")[0]
      ?.trim() ||
    "gemini-3.5-flash-lite";

  // Ask Gemini to classify the user request
  const response = await ai.models.generateContent({
    model,

    contents: `
You are an AI routing agent.

Available actions:

summary
key_points
global_search
rag_chat

Use summary when the user asks:
- summarize
- summary
- overview
- brief overview
- explain what this document is about
- what is this document about

Use key_points when the user asks:
- key points
- important points
- important details
- highlights
- main takeaways
- key takeaways
- main information

Use global_search when the user asks:
- find documents
- search documents
- documents mentioning
- which documents
- locate documents
- document search
- show documents containing
- find files with

Use rag_chat when:
- user asks a specific question
- user requests an explanation
- user asks for facts from the document
- user continues a conversation

Question:
"${question}"

Return ONLY ONE VALUE:

summary
key_points
global_search
rag_chat
`,
  });

  // Normalize Gemini's response
  return (
    response.text?.trim().toLowerCase() ||
    "rag_chat"
  );
};