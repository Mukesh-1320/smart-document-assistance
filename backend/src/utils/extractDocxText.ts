import mammoth from "mammoth";

export const extractDocxText =
  async (
    filePath: string
  ): Promise<string> => {
    const result =
      await mammoth.extractRawText({
        path: filePath,
      });

    return result.value;
  };