import * as XLSX from "xlsx";

export const extractExcelText =
  async (
    filePath: string
  ): Promise<string> => {
    const workbook =
      XLSX.readFile(filePath);

    let text = "";

    workbook.SheetNames.forEach(
      (sheetName) => {
        const sheet =
          workbook.Sheets[
            sheetName
          ];

        const rows =
          XLSX.utils.sheet_to_json(
            sheet,
            {
              header: 1,
            }
          );

        text += `Sheet: ${sheetName}\n`;

        rows.forEach(
          (row: any) => {
            text +=
              row.join(" ") +
              "\n";
          }
        );
      }
    );

    return text;
  };