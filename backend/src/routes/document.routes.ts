import { Router } from "express";
import { upload } from "../middleware/upload.middleware";
import {
  askQuestion,
  deleteDocument,
  downloadDocument,
  generateSummary,
  getChatHistory,
  getDocumentById,
  getDocuments,
  getKeyPoints,
  globalSearch,
  uploadDocument,
} from "../controllers/document.controller";
import { protect } from "../middleware/auth.middleware";
import { generateEmbedding } from "../ai/gemini.service";
const router = Router();

router.post("/upload", protect, upload.single("document"), uploadDocument);
router.get("/test-embedding", async (req, res) => {
  try {
    const embedding = await generateEmbedding("Hello World");

    console.log("Embedding Length:", embedding.length);

    return res.status(200).json({
      success: true,
      length: embedding.length,
    });
  } catch (error: any) {
    console.error("EMBEDDING ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error?.message || "Embedding test failed",
    });
  }
});
router.get("/search/global", protect, globalSearch);
router.get("/", protect, getDocuments);
router.get("/:id", protect, getDocumentById);
router.delete("/:id", protect, deleteDocument);
router.get("/download/:id", protect, downloadDocument);
router.post("/:id/summary", protect, generateSummary);
router.post("/:id/key-points", protect, getKeyPoints);
router.post("/:id/ask", protect, askQuestion);
router.get("/:id/chat-history", protect, getChatHistory);

export default router;
