import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { pipeline } from "stream/promises";
import { Readable } from "stream";

import mongoose from "mongoose";

import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

import { b2Client, B2_BUCKET } from "../config/b2";

import Document from "../models/Document";
import Conversation from "../models/Conversation";

import { extractPdfText } from "../services/pdf.service";
import { extractDocxText } from "../utils/extractDocxText";
import { extractImageText } from "../utils/extractImageText";
import { extractExcelText } from "../utils/extractExcelText";
import { extractPptxText } from "../utils/extractPptxText";

import {
  explainDocument,
  generateEmbedding,
  generateSummary as generateGeminiSummary,
  generateKeyPoints,
  askDocumentQuestion,
} from "../ai/gemini.service";

import { chunkText } from "../utils/chunkText";
import { cosineSimilarity } from "../utils/cosineSimilarity";

import { decideAction } from "../ai/agent.service";
import { searchDocuments } from "../services/search.service";

// ============================================
// HELPERS
// ============================================

const getUserId = (req: Request): string | undefined => {
  return (req as any).user?.id;
};

const findOwnedDocument = async (req: Request) => {
  const userId = getUserId(req);

  if (!userId) {
    return null;
  }

  const id = req.params.id;

  if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
    return null;
  }

  return Document.findOne({
    _id: id,
    userId,
  });
};

const notFound = (res: Response) => {
  return res.status(404).json({
    success: false,
    message: "Document not found",
  });
};

const isMissingObject = (error: unknown): boolean => {
  if (!error || typeof error !== "object") {
    return false;
  }

  const e = error as {
    name?: string;
    Code?: string;
    $metadata?: {
      httpStatusCode?: number;
    };
  };

  return (
    e.name === "NoSuchKey" ||
    e.Code === "NoSuchKey" ||
    e.$metadata?.httpStatusCode === 404
  );
};

// ============================================
// UPLOAD DOCUMENT
// ============================================

export const uploadDocument = async (req: Request, res: Response) => {
  const file = req.file;

  if (!file) {
    return res.status(400).json({
      success: false,
      message: "No file uploaded",
    });
  }

  let uploadedKey: string | undefined;
  let documentSaved = false;

  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    let extractedText = "";

    // PDF
    if (file.mimetype === "application/pdf") {
      extractedText = await extractPdfText(file.path);
    }

    // DOCX
    else if (
      file.mimetype ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      extractedText = await extractDocxText(file.path);
    }

    // Images
    else if (
      file.mimetype === "image/png" ||
      file.mimetype === "image/jpeg" ||
      file.mimetype === "image/jpg"
    ) {
      extractedText = await extractImageText(file.path);
    }

    // Excel
    else if (
      file.mimetype ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) {
      extractedText = await extractExcelText(file.path);
    }

    // PowerPoint
    else if (
      file.mimetype ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    ) {
      extractedText = await extractPptxText(file.path);
    } else {
      return res.status(400).json({
        success: false,
        message: "Unsupported document format",
      });
    }

    if (!extractedText.trim()) {
      return res.status(400).json({
        success: false,
        message: "Unable to extract text from document",
      });
    }

    // Generate chunks and embeddings
    const rawChunks = chunkText(extractedText);

    const chunks = await Promise.all(
      rawChunks.map(async (chunk) => ({
        text: chunk,
        embedding: await generateEmbedding(chunk),
      })),
    );

    // Generate unique cloud storage key
    const extension = path.extname(file.originalname).toLowerCase();

    uploadedKey = `documents/${userId}/${randomUUID()}${extension}`;

    // Read temporary uploaded file
    const fileBuffer = await fs.promises.readFile(file.path);

    // Upload original file to Backblaze B2
    await b2Client.send(
      new PutObjectCommand({
        Bucket: B2_BUCKET,
        Key: uploadedKey,
        Body: fileBuffer,
        ContentType: file.mimetype,
      }),
    );

    // Save metadata and extracted content
    const document = await Document.create({
      title: file.originalname,
      fileName: file.filename,
      fileType: file.mimetype,

      // Retained for legacy schema compatibility.
      // Do not use this path for B2 downloads.
      filePath: file.path,

      storageProvider: "b2",
      storageKey: uploadedKey,

      userId,
      extractedText,
      chunks,
      status: "uploaded",
    });

    documentSaved = true;

    return res.status(201).json({
      success: true,
      message: "Document uploaded successfully",
      document,
    });
  } catch (error) {
    console.error("Upload document error:", error);

    // Roll back cloud upload if database save failed
    if (uploadedKey && !documentSaved) {
      try {
        await b2Client.send(
          new DeleteObjectCommand({
            Bucket: B2_BUCKET,
            Key: uploadedKey,
          }),
        );
      } catch (cleanupError) {
        console.error("B2 rollback failed:", cleanupError);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Document upload failed",
    });
  } finally {
    // Remove temporary file
    try {
      await fs.promises.unlink(file.path);
    } catch (error) {
      console.warn("Temporary file cleanup failed:", error);
    }
  }
};

// ============================================
// GET ALL DOCUMENTS
// ============================================

export const getDocuments = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const documents = await Document.find({
      userId,
    }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    console.error("Get documents error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch documents",
    });
  }
};

// ============================================
// GET DOCUMENT BY ID
// ============================================

export const getDocumentById = async (req: Request, res: Response) => {
  try {
    const document = await findOwnedDocument(req);

    if (!document) {
      return notFound(res);
    }

    return res.status(200).json({
      success: true,
      document,
    });
  } catch (error) {
    console.error("Get document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch document",
    });
  }
};

// ============================================
// DOWNLOAD DOCUMENT
// ============================================

export const downloadDocument = async (req: Request, res: Response) => {
  try {
    const document = await findOwnedDocument(req);

    if (!document) {
      return notFound(res);
    }

    // New documents stored in Backblaze B2
    if (document.storageProvider === "b2") {
      if (!document.storageKey) {
        return res.status(404).json({
          success: false,
          message: "Document storage key missing",
        });
      }

      let result;

      try {
        result = await b2Client.send(
          new GetObjectCommand({
            Bucket: B2_BUCKET,
            Key: document.storageKey,
          }),
        );
      } catch (error) {
        if (isMissingObject(error)) {
          return res.status(404).json({
            success: false,
            message: "Document file is no longer available",
          });
        }

        throw error;
      }

      if (!result.Body) {
        return res.status(404).json({
          success: false,
          message: "Document file not found",
        });
      }

      // Set attachment filename and MIME type
      res.attachment(document.title);
      res.type(document.fileType);

      if (result.ContentLength !== undefined) {
        res.setHeader("Content-Length", result.ContentLength);
      }

      // Stream the file to the browser
      const body = result.Body as Readable;

      await pipeline(body, res);

      return;
    }

    // Legacy local documents
    try {
      await fs.promises.access(document.filePath, fs.constants.R_OK);
    } catch {
      return res.status(404).json({
        success: false,
        message: "Document file is no longer available",
      });
    }

    return res.download(document.filePath, document.title, (error) => {
      if (error) {
        console.error("Legacy document download error:", error);

        if (!res.headersSent) {
          res.status(500).json({
            success: false,
            message: "Download failed",
          });
        } else {
          res.destroy();
        }
      }
    });
  } catch (error) {
    console.error("Download document error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Document download failed",
      });
    }

    res.destroy();
  }
};

// ============================================
// DELETE DOCUMENT
// ============================================

export const deleteDocument = async (req: Request, res: Response) => {
  try {
    const document = await findOwnedDocument(req);

    if (!document) {
      return notFound(res);
    }

    if (document.storageProvider === "b2") {
      if (!document.storageKey) {
        return res.status(409).json({
          success: false,
          message: "Document storage key missing",
        });
      }

      // Delete object from Backblaze
      await b2Client.send(
        new DeleteObjectCommand({
          Bucket: B2_BUCKET,
          Key: document.storageKey,
        }),
      );
    } else {
      // Delete legacy local file
      try {
        await fs.promises.unlink(document.filePath);
      } catch (error: any) {
        if (error.code !== "ENOENT") {
          throw error;
        }
      }
    }

    // Delete MongoDB document
    await document.deleteOne();

    // Remove associated conversation history
    await Conversation.deleteMany({
      documentId: document._id,
      userId: document.userId,
    });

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

// ============================================
// GENERATE SUMMARY
// ============================================

export const generateSummary = async (req: Request, res: Response) => {
  try {
    const document = await findOwnedDocument(req);

    if (!document) {
      return notFound(res);
    }

    const summary = await generateGeminiSummary(document.extractedText || "");

    document.summary = summary;

    await document.save();

    return res.status(200).json({
      success: true,
      summary,
    });
  } catch (error) {
    console.error("Summary error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate summary",
    });
  }
};

// ============================================
// ASK DOCUMENT QUESTION
// ============================================

export const askQuestion = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const question =
      typeof req.body?.question === "string" ? req.body.question.trim() : "";

    if (!question) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    // ----------------------------------------
    // GLOBAL DOCUMENT SEARCH
    // ----------------------------------------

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

      const results = await searchDocuments(searchTerm, userId);

      const answer =
        results.length > 0
          ? `Found ${results.length} document(s):\n\n${results
              .map((doc) => `• ${doc.title}`)
              .join("\n")}`
          : "No matching documents found.";

      return res.status(200).json({
        success: true,
        answer,
        action: "global_search",
      });
    }

    // ----------------------------------------
    // DOCUMENT OWNERSHIP CHECK
    // ----------------------------------------

    const document = await findOwnedDocument(req);

    if (!document) {
      return notFound(res);
    }

    // ----------------------------------------
    // CHAT HISTORY
    // ----------------------------------------

    const previousMessages = await Conversation.find({
      documentId: document._id,
      userId,
    })
      .sort({
        createdAt: -1,
      })
      .limit(10);

    const chatHistory = previousMessages
      .reverse()
      .map((msg) => `User: ${msg.question}\nAI: ${msg.answer}`)
      .join("\n\n");

    // ----------------------------------------
    // SEMANTIC RETRIEVAL
    // ----------------------------------------

    const questionEmbedding = await generateEmbedding(question);

    const scoredChunks = (document.chunks || []).map((chunk) => ({
      text: chunk.text,
      score: cosineSimilarity(questionEmbedding, chunk.embedding),
    }));

    const relevantChunks = scoredChunks
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((chunk) => chunk.text);

    const sourceChunks = relevantChunks;

    const context =
      relevantChunks.length > 0
        ? relevantChunks.join("\n\n")
        : document.extractedText || "";

    // ----------------------------------------
    // AGENT ROUTING
    // ----------------------------------------

    const action = await decideAction(question);

    console.log("Selected Action:", action);

    let answer = "";

    if (action === "summary") {
      answer = await generateGeminiSummary(document.extractedText || "");
    } else if (action === "key_points") {
      answer = await generateKeyPoints(document.extractedText || "");
    } else if (action === "explain_document") {
      answer = await explainDocument(document.extractedText || "");
    } else {
      answer = await askDocumentQuestion(context, question, chatHistory);
    }

    // ----------------------------------------
    // ADD RAG SOURCES
    // ----------------------------------------

    if (action === "rag_chat" && sourceChunks.length > 0) {
      answer += `\n\nSources:\n\n${sourceChunks
        .map((chunk, index) => `${index + 1}. ${chunk.slice(0, 150)}...`)
        .join("\n\n")}`;
    }

    // ----------------------------------------
    // SAVE CONVERSATION
    // ----------------------------------------

    await Conversation.create({
      userId,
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
    console.error("Ask question error:", error);

    if (error?.status === 503) {
      return res.status(503).json({
        success: false,
        message: "Gemini is currently busy. Please try again in a few moments.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to process question",
    });
  }
};

// ============================================
// GET CHAT HISTORY
// ============================================

export const getChatHistory = async (req: Request, res: Response) => {
  try {
    const document = await findOwnedDocument(req);

    if (!document) {
      return notFound(res);
    }

    const messages = await Conversation.find({
      documentId: document._id,
      userId: document.userId,
    }).sort({
      createdAt: 1,
    });

    return res.status(200).json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error("Chat history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch chat history",
    });
  }
};

// ============================================
// GENERATE KEY POINTS
// ============================================

export const getKeyPoints = async (req: Request, res: Response) => {
  try {
    const document = await findOwnedDocument(req);

    if (!document) {
      return notFound(res);
    }

    const keyPoints = await generateKeyPoints(document.extractedText || "");

    document.keyPoints = keyPoints;

    await document.save();

    return res.status(200).json({
      success: true,
      keyPoints,
    });
  } catch (error) {
    console.error("Key points error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate key points",
    });
  }
};

// ============================================
// GLOBAL DOCUMENT SEARCH
// ============================================

export const globalSearch = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const query =
      typeof req.query.query === "string" ? req.query.query.trim() : "";

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const documents = await searchDocuments(query, userId);

    return res.status(200).json({
      success: true,
      documents,
    });
  } catch (error) {
    console.error("Global search error:", error);

    return res.status(500).json({
      success: false,
      message: "Search failed",
    });
  }
};
