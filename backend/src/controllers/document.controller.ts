import { Request, Response } from "express";
import Document from "../models/Document";
import { extractPdfText } from "../services/pdf.service";
import fs from "fs";
import {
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

    fs.unlinkSync(document.filePath);

    await document.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Document deleted",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

//Download document
export const downloadDocument = async (req: Request, res: Response) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    return res.download(document.filePath, document.title);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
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

    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Previous conversation history
    const previousMessages = await Conversation.find({
      documentId: document._id,
    })
      .sort({
        createdAt: 1,
      })
      .limit(10);

    // Build chat history
    const chatHistory = previousMessages
      .map(
        (msg) =>
          `User: ${msg.question}
AI: ${msg.answer}`,
      )
      .join("\n\n");

    // Generate question embedding
    const questionEmbedding = await generateEmbedding(question);

    // Score chunks
    const scoredChunks = (document.chunks || []).map((chunk) => ({
      text: chunk.text,
      score: cosineSimilarity(questionEmbedding, chunk.embedding),
    }));

    // Get top relevant chunks
    const relevantChunks = scoredChunks
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((chunk) => chunk.text);

    // Build RAG context
    const context =
      relevantChunks.length > 0
        ? relevantChunks.join("\n\n")
        : document.extractedText || "";

    // Agent decides action
    const action = await decideAction(question);

    console.log("Selected Action:", action);

    let answer = "";

    if (action === "summary") {
      answer = await generateGeminiSummary(document.extractedText || "");
    } else if (action === "key_points") {
      answer = await generateKeyPoints(document.extractedText || "");
    } else {
      answer = await askDocumentQuestion(context, question, chatHistory);
    }

    // Save conversation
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

    // Treat special characters as plain text
    const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const documents = await Document.find({
      userId,
      $or: [
        { title: { $regex: safeQuery, $options: "i" } },
        { extractedText: { $regex: safeQuery, $options: "i" } },
      ],
    });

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
