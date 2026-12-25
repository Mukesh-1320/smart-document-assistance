import { Request, Response } from "express";
import Document from "../models/Document";
import { extractPdfText } from "../services/pdf.service";
import fs from "fs";
import {
  explainDocument,
  generateEmbedding,
  generateSummary as generateGeminiSummary,
  generateKeyPoints,
} from "../ai/gemini.service";
import { askDocumentQuestion } from "../ai/gemini.service";
import Conversation from "../models/Conversation";
import { chunkText } from "../utils/chunkText";
import { cosineSimilarity } from "../utils/cosineSimilarity";
import { extractDocxText } from "../utils/extractDocxText";
import { extractImageText } from "../utils/extractImageText";
import { extractExcelText } from "../utils/extractExcelText";
import { extractPptxText } from "../utils/extractPptxText";
import { decideAction } from "../ai/agent.service";
import { searchDocuments } from "../services/search.service";
import mongoose from "mongoose";

//Upload document
export const uploadDocument = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const userId = (req as any).user.id;
    let extractedText = "";

    if (req.file.mimetype === "application/pdf") {
      extractedText = await extractPdfText(req.file.path);
    }

    if (
      req.file.mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      extractedText = await extractDocxText(req.file.path);
    }

    if (
      req.file.mimetype === "image/png" ||
      req.file.mimetype === "image/jpeg" ||
      req.file.mimetype === "image/jpg"
    ) {
      extractedText = await extractImageText(req.file.path);
    }

    if (
      req.file.mimetype ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) {
      extractedText = await extractExcelText(req.file.path);
    }

    if (
      req.file.mimetype ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    ) {
      extractedText = await extractPptxText(req.file.path);
    }
    if (!extractedText.trim()) {
      return res.status(400).json({
        success: false,
        message: "Unable to extract text from document",
      });
    }
    const rawChunks = chunkText(extractedText);
    const chunks = await Promise.all(
      rawChunks.map(async (chunk) => ({
        text: chunk,
        embedding: await generateEmbedding(chunk),
      })),
    );

    const document = await Document.create({
      title: req.file.originalname,
      fileName: req.file.filename,
      fileType: req.file.mimetype,
      filePath: req.file.path,
      userId,
      extractedText,
      chunks,
      status: "uploaded",
    });

    res.status(201).json({
      success: true,
      document,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Get all document
export const getDocuments = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const documents = await Document.find({
      userId,
    }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Get dcument by id
export const getDocumentById = async (req: Request, res: Response) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    return res.status(200).json({
      success: true,
      document,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Delete document
export const deleteDocument = async (req: Request, res: Response) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // TODO: Verify the authenticated user owns this document
    // before deleting either the file or database record.

    try {
      await fs.promises.unlink(document.filePath);
    } catch (error: any) {
      if (error.code === "ENOENT") {
        console.warn(
          `File already missing: ${document.filePath}`
        );
      } else {
        throw error;
      }
    }

    await document.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    console.error("Delete document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete document",
    });
  }
};

// Download document
export const downloadDocument = async (req: Request, res: Response) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // TODO: Verify the authenticated user owns this document
    // before serving the file.

    try {
      await fs.promises.access(
        document.filePath,
        fs.constants.R_OK
      );
    } catch (error: any) {
      if (error.code === "ENOENT") {
        return res.status(404).json({
          success: false,
          message: "Document file is no longer available",
        });
      }

      throw error;
    }

    res.download(
      document.filePath,
      document.title,
      (error) => {
        if (error) {
          console.error("Download error:", error);

          if (!res.headersSent) {
            res.status(500).json({
              success: false,
              message: "Document download failed",
            });
          }
        }
      }
    );
  } catch (error) {
    console.error("Download document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to download document",
    });
  }
};

//Generate Summary
export const generateSummary = async (req: Request, res: Response) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const summary = await generateGeminiSummary(document.extractedText || "");

    document.summary = summary;

    await document.save();

    return res.status(200).json({
      success: true,
      summary,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate summary",
    });
  }
};

// Ask question
export const askQuestion = async (req: Request, res: Response) => {
  try {
    const { question } = req.body;

    // --------------------------
    // DIRECT DOCUMENT SEARCH
    // (No Gemini, No Embeddings)
    // --------------------------

    const lowerQuestion = question.toLowerCase();

    if (
      lowerQuestion.includes("find documents") ||
      lowerQuestion.includes("search documents") ||
      lowerQuestion.includes("documents mentioning") ||
      lowerQuestion.includes("which documents")
    ) {
      const searchTerm = question
        .replace(/find documents mentioning/i, "")
        .replace(/find documents about/i, "")
        .replace(/search documents for/i, "")
        .replace(/which documents mention/i, "")
        .trim();

      const results = await searchDocuments(searchTerm, (req as any).user.id);

      const answer =
        results.length > 0
          ? `Found ${results.length} document(s):

${results.map((doc) => `• ${doc.title}`).join("\n")}`
          : "No matching documents found.";

      return res.status(200).json({
        success: true,
        answer,
        action: "global_search",
      });
    }

    // --------------------------
    // DOCUMENT
    // --------------------------

    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // --------------------------
    // CHAT HISTORY
    // --------------------------

    const previousMessages = await Conversation.find({
      documentId: document._id,
    })
      .sort({
        createdAt: 1,
      })
      .limit(10);

    const chatHistory = previousMessages
      .map(
        (msg) =>
          `User: ${msg.question}
AI: ${msg.answer}`,
      )
      .join("\n\n");

    // --------------------------
    // EMBEDDING SEARCH
    // --------------------------

    const questionEmbedding = await generateEmbedding(question);

    const scoredChunks = (document.chunks || []).map((chunk) => ({
      text: chunk.text,
      score: cosineSimilarity(questionEmbedding, chunk.embedding),
    }));

    const relevantChunks = scoredChunks
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((chunk) => chunk.text);

      const sourceChunks =
  relevantChunks;

    const context =
      relevantChunks.length > 0
        ? relevantChunks.join("\n\n")
        : document.extractedText || "";

    // --------------------------
    // AGENT ROUTING
    // --------------------------

    const action = await decideAction(question);

    console.log("Selected Action:", action);

    let answer = "";

   if (action === "summary") {
  answer =
    await generateGeminiSummary(
      document.extractedText || ""
    );
}
else if (action === "key_points") {
  answer =
    await generateKeyPoints(
      document.extractedText || ""
    );
}
else if (action === "explain_document") {
  answer =
    await explainDocument(
      document.extractedText || ""
    );
}
else {
  answer =
    await askDocumentQuestion(
      context,
      question,
      chatHistory
    );
}

if (
  action === "rag_chat" &&
  sourceChunks.length > 0
) {
  answer = `${answer}

Sources:

${sourceChunks
  .map(
    (chunk, index) =>
      `${index + 1}. ${chunk.slice(
        0,
        150
      )}...`
  )
  .join("\n\n")}`;
}

    // --------------------------
    // SAVE CHAT
    // --------------------------

    await Conversation.create({
      userId: (req as any).user.id,
      documentId: document._id,
      question,
      answer,
    });

    return res.status(200).json({
      success: true,
      answer,
      action,
    });
  } catch (error: any) {
    console.error(error);

    if (error?.status === 503) {
      return res.status(503).json({
        success: false,
        message: "Gemini is currently busy. Please try again in a few moments.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

//Get chat history
export const getChatHistory = async (req: Request, res: Response) => {
  try {
    const messages = await Conversation.find({
      documentId: req.params.id,
    }).sort({
      createdAt: 1,
    });

    return res.json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

//Generate key pints
export const getKeyPoints = async (req: Request, res: Response) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    const keyPoints = await generateKeyPoints(document.extractedText || "");

    document.keyPoints = keyPoints;
    await document.save();

    return res.status(200).json({
      success: true,
      keyPoints,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate key points",
    });
  }
};

//Global search
export const globalSearch = async (req: Request, res: Response) => {
  try {
    const query =
      typeof req.query.query === "string" ? req.query.query.trim() : "";

    const userId = (req as any).user.id;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const documents = await searchDocuments(query, userId);

    return res.json({
      success: true,
      documents,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Search failed",
    });
  }
};
