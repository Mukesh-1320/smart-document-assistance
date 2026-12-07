import { Request, Response } from "express";
import Document from "../models/Document";
import { extractPdfText } from "../services/pdf.service";
import fs from "fs";
import { generateSummary as generateGeminiSummary } from "../ai/gemini.service";
import { askDocumentQuestion } from "../ai/gemini.service";
import Conversation from "../models/Conversation";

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
    const extractedText = await extractPdfText(req.file.path);

    const document = await Document.create({
      title: req.file.originalname,
      fileName: req.file.filename,
      fileType: req.file.mimetype,
      filePath: req.file.path,
      userId,
      extractedText,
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

    const answer = await askDocumentQuestion(
      document.extractedText || "",
      question,
    );

    await Conversation.create({
      userId: (req as any).user.id,
      documentId: document._id,
      question,
      answer,
    });

    return res.status(200).json({
      success: true,
      answer,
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
