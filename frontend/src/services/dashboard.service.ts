import { getDocuments } from "./document.service";

export const getDashboardData =
  async () => {
    const data =
      await getDocuments();

    return data.documents;
  };