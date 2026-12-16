import express from "express";
import {
  getAllFeedback,
  submitFeedback,
  updateFeedbackStatus,
} from "../controllers/feedback.controller";
import { protect } from "../middleware/auth.middleware";

const router = express.Router();

router.post("/", protect, submitFeedback);
router.get("/all", protect, getAllFeedback);
router.patch("/:id/status", protect, updateFeedbackStatus);

export default router;
