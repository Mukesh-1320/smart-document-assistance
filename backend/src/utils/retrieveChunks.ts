export const retrieveChunks = (
  chunks: {
    text: string;
    embedding: number[];
  }[],
  question: string
) => {
  const keywords =
    question
      .toLowerCase()
      .split(" ");

  return chunks
    .filter((chunk) =>
      keywords.some((word) =>
        chunk.text
          .toLowerCase()
          .includes(word)
      )
    )
    .map((chunk) => chunk.text);
};