import express from "express";

import {
  submitFeedback,
  getAllFeedback,
  updateFeedbackStatus,
} from "../controllers/feedback.controller";

import { protect } from "../middleware/auth.middleware";

import { adminOnly } from "../middleware/admin.middleware";

const router = express.Router();

// Logged-in users can submit feedback
router.post(
  "/",
  protect,
  submitFeedback
);

// Only admin can see all feedback
router.get(
  "/all",
  protect,
  adminOnly,
  getAllFeedback
);

// Only admin can update status
router.patch(
  "/:id/status",
  protect,
  adminOnly,
  updateFeedbackStatus
);

export default router;