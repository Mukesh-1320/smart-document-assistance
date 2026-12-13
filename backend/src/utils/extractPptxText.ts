import fs from "fs";
import AdmZip from "adm-zip";

export const extractPptxText =
  async (
    filePath: string
  ): Promise<string> => {
    const zip =
      new AdmZip(filePath);

    const entries =
      zip.getEntries();

    let text = "";

    for (const entry of entries) {
      if (
        entry.entryName.includes(
          "ppt/slides/"
        ) &&
        entry.entryName.endsWith(
          ".xml"
        )
      ) {
        const data =
          entry.getData().toString(
            "utf8"
          );

        const matches =
          data.match(
            /<a:t>(.*?)<\/a:t>/g
          );

        if (matches) {
          text +=
            matches
              .map((item) =>
                item.replace(
                  /<\/?a:t>/g,
                  ""
                )
              )
              .join(" ") +
            "\n";
        }
      }
    }

    return text;
  };