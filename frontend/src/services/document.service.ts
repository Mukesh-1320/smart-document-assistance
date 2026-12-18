import api from "@/lib/axios";

// Get documents
export const getDocuments = async () => {
  const response = await api.get("/documents");

  return response.data;
};

// Upload document
export const uploadDocument = async (file: File) => {
  const formData = new FormData();

  formData.append("document", file);

  const response = await api.post("/documents/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

// Get document by id
export const getDocumentById = async (id: string) => {
  const response = await api.get(`/documents/${id}`);

  return response.data;
};

// Delete document
export const deleteDocument = async (id: string) => {
  const response = await api.delete(`/documents/${id}`);

  return response.data;
};

// Download document
export const downloadDocument = async (id: string) => {
  const response = await api.get(`/documents/download/${id}`, {
    responseType: "blob",
  });

  return response.data;
};

// Generate summary
export const generateSummary = async (id: string) => {
  const response = await api.post(`/documents/${id}/summary`, {});

  return response.data;
};

// Ask question
export const askQuestion = async (id: string, question: string) => {
  const response = await api.post(`/documents/${id}/ask`, { question });

  return response.data;
};

// Chat history
export const getChatHistory = async (id: string) => {
  const response = await api.get(`/documents/${id}/chat-history`);

  return response.data;
};

// Generate key points
export const generateKeyPoints = async (id: string) => {
  const response = await api.post(`/documents/${id}/key-points`, {});

  return response.data;
};

// Generate flashcards
export const generateFlashcards = async (id: string) => {
  const response = await api.post(`/documents/${id}/flashcards`, {});

  return response.data;
};

// Global search
export const globalSearch = async (query: string) => {
  const response = await api.get(`/documents/search/global`, {
    params: { query },
  });

  return response.data;
};