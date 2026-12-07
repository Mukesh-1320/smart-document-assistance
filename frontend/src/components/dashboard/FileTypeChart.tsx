"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

type Props = {
  documents: any[];
};

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
];

export default function FileTypeChart({
  documents,
}: Props) {
  const pdfCount = documents.filter(
    (doc) =>
      doc.fileType ===
      "application/pdf"
  ).length;

  const docxCount =
    documents.filter(
      (doc) =>
        doc.fileType.includes(
          "word"
        )
    ).length;

  const otherCount =
    documents.length -
    pdfCount -
    docxCount;

  const data = [
    {
      name: "PDF",
      value: pdfCount,
    },
    {
      name: "DOCX",
      value: docxCount,
    },
    {
      name: "Other",
      value: otherCount,
    },
  ];

  return (
    <ResponsiveContainer
      width="100%"
      height={300}
    >
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          outerRadius={90}
          dataKey="value"
          label
        >
          {data.map(
            (_, index) => (
              <Cell
                key={index}
                fill={
                  COLORS[
                    index %
                      COLORS.length
                  ]
                }
              />
            )
          )}
        </Pie>

        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}