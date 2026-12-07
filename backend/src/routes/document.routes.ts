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
  uploadDocument,
} from "../controllers/document.controller";
import { protect } from "../middleware/auth.middleware";
const router = Router();

router.post("/upload", protect, upload.single("document"), uploadDocument);
router.get("/", protect, getDocuments);
router.get("/:id", protect, getDocumentById);
router.delete("/:id", protect, deleteDocument);
router.get("/download/:id", protect, downloadDocument);
router.post("/:id/summary", protect, generateSummary);
router.post("/:id/ask", protect, askQuestion);
router.get("/:id/chat-history", protect, getChatHistory);

export default router;
