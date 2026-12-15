import api from "@/lib/axios";

//Get document
export const getDocuments = async () => {
  const token = localStorage.getItem("token");

  const response = await api.get("/documents", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

//Upload document
export const uploadDocument = async (file: File) => {
  const token = localStorage.getItem("token");

  const formData = new FormData();

  formData.append("document", file);

  const response = await api.post("/documents/upload", formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

//Get document by id
export const getDocumentById = async (id: string) => {
  const token = localStorage.getItem("token");

  const response = await api.get(`/documents/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

//Delete document
export const deleteDocument = async (id: string) => {
  const token = localStorage.getItem("token");

  const response = await api.delete(`/documents/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

//download document
export const downloadDocument = async (id: string) => {
  const token = localStorage.getItem("token");

  const response = await api.get(`/documents/download/${id}`, {
    responseType: "blob",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

//Generate summary
export const generateSummary = async (id: string) => {
  const token = localStorage.getItem("token");

  const response = await api.post(
    `/documents/${id}/summary`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

//Ask question
export const askQuestion = async (id: string, question: string) => {
  const token = localStorage.getItem("token");

  const response = await api.post(
    `/documents/${id}/ask`,
    { question },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

//Chat history
export const getChatHistory = async (id: string) => {
  const token = localStorage.getItem("token");

  const response = await api.get(`/documents/${id}/chat-history`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

//Generate key points
export const generateKeyPoints = async (id: string) => {
  const token = localStorage.getItem("token");

  const response = await api.post(
    `/documents/${id}/key-points`,
    {},
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return response.data;
};

//generate flash cards
export const generateFlashcards =
  async (id: string) => {
    const token =
      localStorage.getItem(
        "token"
      );

    const response =
      await api.post(
        `/documents/${id}/flashcards`,
        {},
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const globalSearch =
  async (
    query: string
  ) => {
    const token =
      localStorage.getItem(
        "token"
      );

    const response =
      await api.get(
        `/documents/search/global`,
        {
          params: {
            query,
          },
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };