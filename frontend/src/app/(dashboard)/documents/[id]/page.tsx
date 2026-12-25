"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  askQuestion,
  downloadDocument,
  getChatHistory,
  getDocumentById,
} from "@/services/document.service";
import CorbelDocumentDetails, {
  type ChatMessage,
  type DetailToast,
  type DocumentDetail,
} from "@/components/documents/CorbelDocumentDetails";

interface HistoryEntry {
  question: string;
  answer: string;
}

export default function DocumentDetailsPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";

  const [doc, setDoc] = useState<DocumentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [asking, setAsking] = useState(false);
  const [toast, setToast] = useState<DetailToast | null>(null);

  const showToast = useCallback((type: "success" | "error", message: string) => {
    const toastId = Date.now();
    setToast({ id: toastId, type, message });
    window.setTimeout(() => {
      setToast((current) => (current?.id === toastId ? null : current));
    }, 3200);
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;

    const fetchDocument = async () => {
      try {
        const [docRes, chatRes] = await Promise.allSettled([
          getDocumentById(id),
          getChatHistory(id),
        ]);

        if (!active) return;

        if (docRes.status === "fulfilled") {
          setDoc(docRes.value.document || null);
        } else {
          console.error(docRes.reason);
        }

        if (chatRes.status === "fulfilled") {
          const history: HistoryEntry[] = chatRes.value?.messages || [];
          setMessages(
            history.flatMap((msg) => [
              { role: "user" as const, content: msg.question },
              { role: "assistant" as const, content: msg.answer },
            ])
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDocument();
    return () => {
      active = false;
    };
  }, [id]);

  const handleCopyText = async () => {
    if (!doc?.extractedText) {
      showToast("error", "No extracted text available to copy");
      return;
    }

    try {
      await navigator.clipboard.writeText(doc.extractedText);
      setCopied(true);
      showToast("success", "Extracted text copied to clipboard");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("error", "Unable to copy text");
    }
  };

  const handleDownload = async () => {
    if (!doc) return;

    try {
      setDownloading(true);
      const blob = await downloadDocument(doc._id);
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement("a");
      link.href = url;
      link.download = doc.title;
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast("success", `Downloading "${doc.title}"`);
    } catch (error) {
      console.error(error);
      showToast("error", "Download failed");
    } finally {
      setDownloading(false);
    }
  };

  const handleAskQuestion = async (question: string) => {
    if (!doc || asking) return false;

    try {
      setAsking(true);
      const data = await askQuestion(doc._id, question);
      setMessages((prev) => [
        ...prev,
        { role: "user", content: question },
        { role: "assistant", content: data.answer },
      ]);
      return true;
    } catch (error) {
      console.error(error);
      showToast("error", "Failed to get answer");
      return false;
    } finally {
      setAsking(false);
    }
  };

  return (
    <CorbelDocumentDetails
      doc={doc}
      loading={loading}
      downloading={downloading}
      copied={copied}
      messages={messages}
      asking={asking}
      toast={toast}
      defaultPalette="pastel"
      defaultTheme="light"
      onDismissToast={() => setToast(null)}
      onCopyText={handleCopyText}
      onDownload={handleDownload}
      onAskQuestion={handleAskQuestion}
    />
  );
}