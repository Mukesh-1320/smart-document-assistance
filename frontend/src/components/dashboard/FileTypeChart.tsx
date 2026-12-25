"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { PieChart as PieChartIcon } from "lucide-react";
import { BACK, Count, IN_OUT, num } from "./CorbelPrimitives";

interface ChartDocument {
  _id?: string;
  title?: string;
  fileType?: string;
  createdAt?: string;
}

type Props = {
  documents: ChartDocument[];
};

type CategoryKey = "pdf" | "docx" | "ppt" | "xml" | "ocr" | "other";

interface CategoryDef {
  id: CategoryKey;
  label: string;
  hint: string;
  color: string;
}

const CATEGORIES: CategoryDef[] = [
  { id: "pdf", label: "PDF", hint: "Portable documents", color: "var(--cb-c1)" },
  { id: "docx", label: "DOCX", hint: "Word files", color: "var(--cb-c3)" },
  { id: "ppt", label: "PPT", hint: "Presentations", color: "var(--cb-c4)" },
  { id: "xml", label: "XML / XLSX", hint: "Spreadsheets & XML", color: "var(--cb-c5)" },
  { id: "ocr", label: "OCR", hint: "Images & scans", color: "var(--cb-c2)" },
  { id: "other", label: "Other", hint: "Other formats", color: "var(--cb-sea)" },
];

function classifyDocument(doc: ChartDocument): CategoryKey {
  const type = (doc.fileType || "").toLowerCase();
  const ext = (doc.title || "").split(".").pop()?.toLowerCase() || "";

  // Check Office & PDF first so OpenXML MIME types don't fall into XML
  if (type.includes("pdf") || ext === "pdf") return "pdf";
  if (
    type.includes("word") ||
    type.includes("wordprocessingml") ||
    ext === "docx" ||
    ext === "doc"
  ) {
    return "docx";
  }
  if (
    type.includes("presentation") ||
    type.includes("powerpoint") ||
    ext === "pptx" ||
    ext === "ppt"
  ) {
    return "ppt";
  }
  if (
    type.includes("spreadsheet") ||
    type.includes("excel") ||
    type.includes("xml") ||
    ["xml", "xlsx", "xls", "csv"].includes(ext)
  ) {
    return "xml";
  }
  if (
    type.startsWith("image/") ||
    type.includes("ocr") ||
    ["png", "jpg", "jpeg", "webp", "bmp", "tif", "tiff"].includes(ext)
  ) {
    return "ocr";
  }

  return "other";
}

export default function FileTypeChart({ documents }: Props) {
  const [hovered, setHovered] = useState<CategoryKey | null>(null);
  const [pinned, setPinned] = useState<CategoryKey | null>(null);
  const firstMount = useRef(true);

  useEffect(() => {
    firstMount.current = false;
  }, []);

  const total = documents.length;

  const breakdown = useMemo(() => {
    const counts: Record<CategoryKey, number> = {
      pdf: 0,
      docx: 0,
      ppt: 0,
      xml: 0,
      ocr: 0,
      other: 0,
    };

    documents.forEach((doc) => {
      counts[classifyDocument(doc)] += 1;
    });

    // Always show the 5 core formats; include "Other" only if any files fall into it
    return CATEGORIES.filter(
      (cat) => cat.id !== "other" || counts.other > 0
    ).map((cat) => ({
      ...cat,
      value: counts[cat.id],
    }));
  }, [documents]);

  const segments = useMemo(() => {
    if (total === 0) return [];
    const active = breakdown.filter((b) => b.value > 0);
    const gap = active.length > 1 ? 1.6 : 0;
    let cursor = 0;

    return active.map((item) => {
      const len = (item.value / total) * 100;
      const seg = {
        ...item,
        start: cursor,
        len,
        gap,
      };
      cursor += len;
      return seg;
    });
  }, [breakdown, total]);

  const topCategory = useMemo(() => {
    return (
      breakdown.reduce(
        (best, item) => (item.value > best.value ? item : best),
        breakdown[0]
      ) ?? breakdown[0]
    );
  }, [breakdown]);

  if (total === 0) {
    return (
      <div className="cb-muted grid h-[240px] w-full place-items-center text-center">
        <div className="grid justify-items-center gap-2">
          <span className="cb-well grid h-11 w-11 place-items-center rounded-2xl">
            <PieChartIcon size={18} aria-hidden="true" />
          </span>
          <b className="text-sm font-semibold text-[var(--cb-text)]">
            No file formats yet
          </b>
          <span className="max-w-xs text-xs">
            Upload PDF, DOCX, PPT, XML, or image files to see the distribution.
          </span>
        </div>
      </div>
    );
  }

  const activeKey = hovered ?? pinned;
  const focusedItem =
    breakdown.find((b) => b.id === activeKey) ?? topCategory;
  const focusedPct =
    total > 0 && focusedItem ? (focusedItem.value / total) * 100 : 0;
  const activeFormatCount = breakdown.filter((b) => b.value > 0).length;

  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)_172px] items-center gap-5 max-sm:grid-cols-1">
      {/* Left: Total readout + interactive format legend */}
      <div className="min-w-0">
        <p className="text-[26px] font-semibold leading-[1.1] tracking-[-0.025em]">
          <Count
            value={total}
            format={num}
            duration={1.1}
            delay={firstMount.current ? 0.35 : 0.05}
          />
        </p>
        <p className="cb-faint mt-1 text-[12.5px]">
          files across {activeFormatCount}{" "}
          {activeFormatCount === 1 ? "format" : "formats"}
        </p>

        <ul className="m-0 mt-3 grid list-none gap-0.5 p-0">
          {breakdown.map((item) => {
            const isSelected = activeKey === item.id;
            const isDimmed = activeKey !== null && !isSelected;
            const itemPct = total > 0 ? Math.round((item.value / total) * 100) : 0;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={pinned === item.id}
                  aria-label={`${item.label}: ${num(item.value)} files (${itemPct}%)`}
                  onPointerEnter={() => setHovered(item.id)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(item.id)}
                  onBlur={() => setHovered(null)}
                  onClick={() =>
                    setPinned((curr) => (curr === item.id ? null : item.id))
                  }
                  className={`-ml-2 flex w-[calc(100%+8px)] items-center gap-2.5 rounded-[10px] px-2 py-1.5 text-left transition-[background-color,opacity] duration-200 cursor-pointer hover:bg-[var(--cb-well)] ${
                    isSelected ? "bg-[var(--cb-well)]" : ""
                  } ${isDimmed ? "opacity-40" : item.value === 0 ? "opacity-60" : ""}`}
                >
                  <i
                    className="h-2.5 w-2.5 flex-none rounded-[3px]"
                    style={{ background: item.color }}
                    aria-hidden="true"
                  />
                  <span className="cb-muted flex-1 truncate text-[12.5px] font-medium">
                    {item.label}
                  </span>
                  <span className="cb-faint text-[11px]">{itemPct}%</span>
                  <b className="w-6 text-right text-[12.5px] font-semibold">
                    <Count
                      value={item.value}
                      format={num}
                      duration={0.9}
                      delay={firstMount.current ? 0.35 : 0.05}
                    />
                  </b>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Right: Animated Corbel Donut Ring */}
      <div className="relative aspect-square w-[172px] max-sm:row-start-1 max-sm:w-40 max-sm:justify-self-center">
        <svg
          viewBox="0 0 160 160"
          className="block h-full w-full overflow-visible"
          role="img"
          aria-label={`File types: ${focusedItem?.label} ${Math.round(focusedPct)}%`}
        >
          <circle
            cx="80"
            cy="80"
            r="62"
            fill="none"
            stroke="var(--cb-well)"
            strokeWidth={20}
          />
          {segments.map((seg, i) => {
            const isSelected = activeKey === seg.id;
            const isDimmed = activeKey !== null && !isSelected;
            const arcLength = Math.max(0.015, (seg.len - seg.gap) / 100);

            return (
              <motion.circle
                key={seg.id}
                cx="80"
                cy="80"
                r="62"
                fill="none"
                strokeWidth={20}
                stroke={seg.color}
                className="cursor-pointer"
                onPointerEnter={() => setHovered(seg.id)}
                onPointerLeave={() => setHovered(null)}
                onClick={() =>
                  setPinned((curr) => (curr === seg.id ? null : seg.id))
                }
                initial={{ pathLength: 0, rotate: -90 }}
                animate={{
                  pathLength: arcLength,
                  rotate: -90 + (seg.start + seg.gap / 2) * 3.6,
                  opacity: isDimmed ? 0.3 : 1,
                  scale: isSelected ? 1.05 : 1,
                }}
                transition={{
                  pathLength: {
                    duration: firstMount.current ? 1.05 : 0.8,
                    ease: IN_OUT,
                    delay: firstMount.current ? 0.25 + i * 0.12 : 0.05,
                  },
                  rotate: {
                    duration: firstMount.current ? 1.05 : 0.8,
                    ease: IN_OUT,
                    delay: firstMount.current ? 0.25 + i * 0.12 : 0.05,
                  },
                  default: { duration: 0.38, ease: BACK },
                }}
                style={{ transformOrigin: "80px 80px" }}
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <b className="text-[25px] font-semibold leading-[1.1] tracking-[-0.03em]">
            <Count
              value={focusedPct}
              format={(n) => `${Math.round(n)}%`}
              duration={0.5}
            />
          </b>
          <small className="cb-faint mt-0.5 text-xs font-medium">
            {focusedItem?.label}
          </small>
        </div>
      </div>
    </div>
  );
}