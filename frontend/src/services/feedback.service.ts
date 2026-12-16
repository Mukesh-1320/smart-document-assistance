import api from "@/lib/axios";

export const submitFeedback = async (feedbackData: {
  rating: number;
  category: string;
  message: string;
}) => {
  const token = localStorage.getItem("token");

  const response = await api.post("/feedback", feedbackData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getAllFeedback = async () => {
  const token = localStorage.getItem("token");

  const response = await api.get("/feedback/all", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const updateFeedbackStatus = async (id: string, status: string) => {
  const token = localStorage.getItem("token");

  const response = await api.patch(
    `/feedback/${id}/status`,
    { status },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};
