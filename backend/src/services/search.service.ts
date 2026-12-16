import Document from "../models/Document";

export const searchDocuments = async (
  query: string,
  userId: string
) => {
  const safeQuery = query.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  return await Document.find({
    userId,
    $or: [
      {
        title: {
          $regex: safeQuery,
          $options: "i",
        },
      },
      {
        extractedText: {
          $regex: safeQuery,
          $options: "i",
        },
      },
    ],
  });
};