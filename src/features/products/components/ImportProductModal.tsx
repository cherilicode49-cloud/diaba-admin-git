// src/features/products/components/ImportProductModal.tsx
import React, { useState, useCallback } from "react";
import ReactDOM from "react-dom";
import {
  Upload,
  X,
  FileSpreadsheet,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ImportPreviewModal from "@/components/ui/ImportPreviewModal";
import { useProductExcel } from "../hooks";

// Portal to render modal directly into document.body to avoid parent stacking issues
const Portal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  const elRef = React.useRef<HTMLDivElement | null>(null);

  if (!elRef.current) {
    elRef.current = document.createElement("div");
  }

  React.useEffect(() => {
    if (elRef.current) {
      document.body.appendChild(elRef.current);
      setMounted(true);
    }
    return () => {
      if (elRef.current && document.body.contains(elRef.current)) {
        document.body.removeChild(elRef.current);
      }
    };
  }, []);

  if (!mounted || !elRef.current) return null;
  return ReactDOM.createPortal(children, elRef.current);
};

interface ImportProductModalProps {
  onImportSuccess?: () => void;
}

export const ImportProductModal: React.FC<ImportProductModalProps> = ({
  onImportSuccess,
}) => {
  const { uploadBulkFile, submitBulkImport, isUploading, isSubmitting } = useProductExcel();
  const [showDropzone, setShowDropzone] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [uploadResponse, setUploadResponse] = useState<any>(null);
  const [submitError, setSubmitError] = useState("");

  const resetAll = () => {
    setShowDropzone(false);
    setShowPreview(false);
    setFile(null);
    setDragging(false);
    setError("");
    setUploadResponse(null);
    setSubmitError("");
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && (dropped.name.endsWith(".xlsx") || dropped.name.endsWith(".xls"))) {
      setFile(dropped);
      setError("");
    } else {
      setError("Please upload a valid .xlsx or .xls file.");
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected && (selected.name.endsWith(".xlsx") || selected.name.endsWith(".xls"))) {
      setFile(selected);
      setError("");
    } else {
      setError("Please upload a valid .xlsx or .xls file.");
    }
    e.target.value = "";
  };

  const handleUpload = async () => {
    if (!file) return;
    setError("");
    try {
      const response = await uploadBulkFile(file);
      setUploadResponse(response);
      setShowDropzone(false);
      setShowPreview(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Upload failed. Please try again.");
    }
  };

  const handleSubmit = async () => {
    const filename =
      uploadResponse?.data?.link ||
      uploadResponse?.link ||
      uploadResponse?.data?.filename;
    if (!filename) {
      setSubmitError("No file link found to finalize import.");
      return;
    }

    setSubmitError("");
    try {
      await submitBulkImport(filename);
      resetAll();
      onImportSuccess?.();
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message || err?.message || "Import submission failed. Please try again."
      );
    }
  };

  const normalizedUploadData = uploadResponse?.data ?? uploadResponse;
  const isValid =
    normalizedUploadData?.flag === "Valid" &&
    normalizedUploadData?.invalid_count === 0;

  return (
    <>
      {/* Import Button */}
      <button
        type="button"
        onClick={() => setShowDropzone(true)}
        className="inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 h-9 px-3.5 text-xs border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 hover:text-blue-800 shadow-2xs gap-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      >
        <Upload className="w-3.5 h-3.5 text-blue-600" />
        <span>Import Excel</span>
      </button>

      {/* Dropzone Upload Modal */}
      {showDropzone && (
        <Portal>
          <div
            style={{ position: "fixed", inset: 0, zIndex: 99999 }}
            className="flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-200"
            onClick={(e) => e.target === e.currentTarget && resetAll()}
          >
            <div
              className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg p-6 space-y-5 animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200/80 text-blue-600 flex items-center justify-center shadow-2xs">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Import Product Excel</h3>
                    <p className="text-xs text-slate-500">Upload bulk product list spreadsheet</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resetAll}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drag & Drop Area */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center transition-all cursor-pointer ${
                  dragging
                    ? "border-blue-500 bg-blue-50/70"
                    : file
                    ? "border-emerald-400 bg-emerald-50/40"
                    : "border-slate-200 hover:border-blue-300 hover:bg-slate-50/60"
                }`}
                onClick={() => document.getElementById("product-excel-file-input")?.click()}
              >
                <input
                  id="product-excel-file-input"
                  type="file"
                  accept=".xlsx,.xls"
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-2xs">
                  <Upload className="w-6 h-6" />
                </div>

                {file ? (
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-900">{file.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {(file.size / 1024).toFixed(1)} KB · Click to change file
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-800">
                      Drag & drop your Excel file here, or{" "}
                      <span className="text-blue-600 underline">browse</span>
                    </p>
                    <p className="text-[11px] text-slate-400">Supports .xlsx and .xls formats</p>
                  </div>
                )}
              </div>

              {/* Error Notice */}
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetAll}
                  disabled={isUploading}
                  className="rounded-xl text-xs font-semibold px-4 h-10 border-slate-200"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleUpload}
                  disabled={!file || isUploading}
                  className="rounded-xl text-xs font-semibold px-5 h-10 bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Parsing Excel...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      Upload & Preview
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {/* Preview Modal */}
      {showPreview && uploadResponse && (
        <ImportPreviewModal
          response={uploadResponse?.data ? uploadResponse : { data: uploadResponse }}
          isValid={isValid}
          onClose={resetAll}
          onReUpload={() => {
            setShowPreview(false);
            setShowDropzone(true);
          }}
          onSubmit={handleSubmit}
          submitLoading={isSubmitting}
          submitError={submitError}
        />
      )}
    </>
  );
};

export default ImportProductModal;
