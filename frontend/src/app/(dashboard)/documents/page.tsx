"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  deleteDocument,
  downloadDocument,
  getDocuments,
  globalSearch,
  uploadDocument,
} from "@/services/document.service";
import CorbelDocuments, {
  type VaultDocument,
  type VaultToast,
} from "@/components/documents/CorbelDocuments";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<VaultDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toast, setToast] = useState<VaultToast | null>(null);

  const searchSeq = useRef(0);

  const showToast = useCallback((type: "success" | "error", message: string) => {
    const id = Date.now();
    setToast({ id, type, message });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3500);
  }, []);

  const fetchDocuments = useCallback(async () => {
    try {
      const data = await getDocuments();
      setDocuments(data.documents || []);
    } catch (error) {
      console.error(error);
      showToast("error", "Failed to load documents");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleUpload = async (file: File) => {
    try {
      setUploading(true);
      await uploadDocument(file);
      showToast("success", "Document uploaded successfully");
      await fetchDocuments();
      return true;
    } catch (error) {
      console.error(error);
      showToast("error", "Upload failed. Please try again.");
      return false;
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (doc: VaultDocument) => {
    try {
      setDeletingId(doc._id);
      await deleteDocument(doc._id);
      setDocuments((prev) => prev.filter((item) => item._id !== doc._id));
      showToast("success", "Document deleted successfully");
      return true;
    } catch (error) {
      console.error(error);
      showToast("error", "Delete failed. Please try again.");
      return false;
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownload = async (doc: VaultDocument) => {
    try {
      setDownloadingId(doc._id);
      const blob = await downloadDocument(doc._id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = doc.title;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast("success", `Downloading "${doc.title}"`);
    } catch (error) {
      console.error(error);
      showToast("error", "Download failed");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleGlobalSearch = async (value: string) => {
    setSearchTerm(value);
    const reqId = ++searchSeq.current;

    if (!value.trim()) {
      setSearchLoading(false);
      await fetchDocuments();
      return;
    }

    try {
      setSearchLoading(true);
      const data = await globalSearch(value);
      if (reqId === searchSeq.current) {
        setDocuments(data.documents || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      if (reqId === searchSeq.current) setSearchLoading(false);
    }
  };

  return (
    <CorbelDocuments
      documents={documents}
      loading={loading}
      uploading={uploading}
      searchTerm={searchTerm}
      searchLoading={searchLoading}
      downloadingId={downloadingId}
      deletingId={deletingId}
      toast={toast}
      defaultPalette="pastel"
      defaultTheme="light"
      onDismissToast={() => setToast(null)}
      onInvalidFile={(msg) => showToast("error", msg)}
      onUpload={handleUpload}
      onSearch={handleGlobalSearch}
      onDownload={handleDownload}
      onDelete={handleDelete}
    />
  );
}