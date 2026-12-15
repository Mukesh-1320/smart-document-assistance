
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

export const decideAction =
  async (
    question: string
  ): Promise<string> => {
    
    const model =
  process.env.GEMINI_MODELS
    ?.split(",")[0]
    ?.trim() ||
  "gemini-3.5-flash-lite";

const response =
  await ai.models.generateContent({
    model,
    contents: `
You are a routing agent.

Available actions:

summary
key_points
rag_chat

Question:
"${question}"

Return ONLY one value:
summary
key_points
rag_chat
`
  });


    return (
      response.text
        ?.trim()
        .toLowerCase() ||
      "rag_chat"
    );
  };