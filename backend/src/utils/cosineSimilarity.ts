export const cosineSimilarity = (a: number[], b: number[]) => {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);

  const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));

  const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));

  return dot / (magnitudeA * magnitudeB);
};
