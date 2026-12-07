"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Props = {
  documents: any[];
};

export default function DocumentsChart({
  documents,
}: Props) {
  const monthlyData = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ].map((month, index) => ({
    month,
    count: documents.filter(
      (doc) =>
        new Date(
          doc.createdAt
        ).getMonth() === index
    ).length,
  }));

  return (
    <ResponsiveContainer
      width="100%"
      height={300}
    >
      <BarChart data={monthlyData}>
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Bar
          dataKey="count"
          fill="#2563eb"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}