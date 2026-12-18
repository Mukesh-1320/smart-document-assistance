import api from "@/lib/axios";

export const submitFeedback = async (feedbackData: {
  rating: number;
  category: string;
  message: string;
}) => {
  const response = await api.post("/feedback", feedbackData);

  return response.data;
};

export const getAllFeedback = async () => {
  const response = await api.get("/feedback/all");

  return response.data;
};

export const updateFeedbackStatus = async (id: string, status: string) => {
  const response = await api.patch(`/feedback/${id}/status`, { status });

  return response.data;
};