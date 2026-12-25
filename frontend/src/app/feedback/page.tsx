"use client";

import { useState } from "react";
import { submitFeedback } from "@/services/feedback.service";
import CorbelFeedback, {
  type FeedbackPayload,
} from "@/components/feedback/CorbelFeedback";

export default function FeedbackPage() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmitFeedback = async ({
    rating,
    category,
    message,
  }: FeedbackPayload) => {
    if (!message.trim()) {
      setError("Please write a short message before sending.");
      return false;
    }

    try {
      setLoading(true);
      setError("");
      await submitFeedback({ rating, category, message: message.trim() });
      setSubmitted(true);
      return true;
    } catch (err) {
      console.error(err);
      setError("Failed to submit feedback. Please try again.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <CorbelFeedback
      loading={loading}
      submitted={submitted}
      error={error}
      onClearError={() => setError("")}
      onResetSubmitted={() => setSubmitted(false)}
      onSubmitFeedback={handleSubmitFeedback}
    />
  );
}