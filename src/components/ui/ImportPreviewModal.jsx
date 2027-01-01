import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom";
import * as XLSX from "xlsx";
import {
  X,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  FileSpreadsheet,
  Send,
  Upload,
  AlertCircle,
  Info,
} from "lucide-react";

// ─── Portal ───────────────────────────────────────────────────────────────────
const Portal = ({ children }) => {
  const [mounted, setMounted] = React.useState(false);
  const elRef = React.useRef(null);
  if (!elRef.current) {
    elRef.current = document.createElement("div");
  }
  React.useEffect(() => {
    document.body.appendChild(elRef.current);
    setMounted(true);
    return () => {
      if (elRef.current && document.body.contains(elRef.current)) {
        document.body.removeChild(elRef.current);
      }
    };
  }, []);
  if (!mounted) return null;
  return ReactDOM.createPortal(children, elRef.current);
};

// ─── Color helpers ────────────────────────────────────────────────────────────
const getCellStyle = (bgColor) => {
  if (!bgColor) return null;
  const hex = bgColor.replace(/^FF/i, "").toLowerCase();
  if (hex === "ffff00" || bgColor.toLowerCase() === "ffff00") {
    return {
      type: "invalid-yellow",
      rowBg: "bg-red-50",
      cellBg: "bg-red-100",
      cellBorder: "border border-red-400",
      textColor: "text-red-700",
      fontWeight: "font-bold",
    };
  }
  if (hex === "e39830" || bgColor.toLowerCase() === "e39830") {
    return {
      type: "invalid-orange",
      rowBg: "bg-orange-50",
      cellBg: "bg-orange-100",
      cellBorder: "border border-orange-400",
      textColor: "text-orange-800",
      fontWeight: "font-bold",
    };
  }
  if (hex === "3d7d13" || bgColor.toLowerCase() === "3d7d13") {
    return {
      type: "valid",
      rowBg: "",
      cellBg: "bg-green-50",
      cellBorder: "border border-green-300",
      textColor: "text-green-700",
      fontWeight: "font-semibold",
    };
  }
  return null;
};

const isInvalidStyle = (style) =>
  style?.type === "invalid-yellow" || style?.type === "invalid-orange";

// ─── Parse Excel with cell background colors ──────────────────────────────────
const parseSheetWithColors = (ws) => {
  const range = XLSX.utils.decode_range(ws["!ref"] || "A1");
  const headers = [];
  const rows = [];

  for (let C = range.s.c; C <= range.e.c; C++) {
    const cellAddr = XLSX.utils.encode_cell({ r: range.s.r, c: C });
    const cell = ws[cellAddr];
    headers.push(cell ? String(cell.v ?? "") : "");
  }

  for (let R = range.s.r + 1; R <= range.e.r; R++) {
    const row = {};
    for (let C = range.s.c; C <= range.e.c; C++) {
      const header = headers[C - range.s.c];
      if (!header) continue;
      const cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = ws[cellAddr];
      row[header] = cell ? (cell.v !== undefined ? cell.v : "") : "";
      const bgHex =
        cell?.s?.fgColor?.rgb ||
        cell?.s?.bgColor?.rgb ||
        cell?.s?.patternFill?.fgColor?.rgb ||
        null;
      row[`__color_${header}`] = bgHex || null;
    }
    rows.push(row);
  }

  return { headers, rows };
};

// ─── Column width hints ───────────────────────────────────────────────────────
// Add any column names that need extra width here
const getColMinWidth = (header) => {
  const h = header.toLowerCase();
  if (h.includes("description")) return "280px";
  if (h.includes("reason") || h.includes("product reference")) return "240px";
  if (h.includes("name")) return "160px";
  if (h.includes("category")) return "160px";
  return "120px";
};

// ─── Main Component ───────────────────────────────────────────────────────────
const ImportPreviewModal = ({
  response,
  isValid,
  onClose,
  onReUpload,
  onSubmit,
  submitLoading,
  submitError,
}) => {
  const [headers, setHeaders] = useState([]); // all visible headers including reason
  const [reasonHeader, setReasonHeader] = useState(null); // the actual reason col key
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const STATUS_COL_KEYWORDS = ["status"];
  const REASON_COL_KEYWORDS = ["reason", "invalid reason", "error reason"];

  const isStatusCol = (h) =>
    STATUS_COL_KEYWORDS.some((k) => h.toLowerCase() === k);
  const isReasonCol = (h) =>
    REASON_COL_KEYWORDS.some((k) => h.toLowerCase().includes(k));

  const fileLink = response?.data?.link;
  const invalidCount = response?.data?.invalid_count ?? 0;

  useEffect(() => {
    if (!fileLink) {
      setFetchError("No file link received from server.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setFetchError("");

    fetch(fileLink)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.arrayBuffer();
      })
      .then((buffer) => {
        const wb = XLSX.read(buffer, {
          type: "array",
          cellStyles: true,
          cellNF: true,
        });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const { headers: parsedHeaders, rows: parsedRows } =
          parseSheetWithColors(ws);

        // Identify the reason column — keep it in headers but track separately
        const rh = parsedHeaders.find((h) => isReasonCol(h)) || null;
        setReasonHeader(rh);
        setHeaders(parsedHeaders); // show ALL headers including reason
        setRows(parsedRows);
        setLoading(false);
      })
      .catch(() => {
        setFetchError(
          "Could not load the file preview. Please try re-uploading.",
        );
        setLoading(false);
      });
  }, [fileLink]);

  const rowHasInvalid = (row) =>
    headers.some((h) => isInvalidStyle(getCellStyle(row[`__color_${h}`])));

  return (
    <Portal>
      <div
        style={{ position: "fixed", inset: 0, zIndex: 99999 }}
        className="flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div
          className="bg-white rounded-2xl shadow-2xl flex flex-col"
          style={{ width: "min(96vw, 1200px)", maxHeight: "92vh" }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* ── Header ── */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
            <div className="flex items-center space-x-3">
              <div
                className={`p-2 rounded-lg ${isValid ? "bg-green-50" : "bg-amber-50"}`}
              >
                <FileSpreadsheet
                  className={`w-5 h-5 ${isValid ? "text-green-600" : "text-amber-600"}`}
                />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Import Preview
                </h2>
                <p className="text-xs text-gray-500">
                  Review your data before importing
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* ── Status Banner ── */}
          <div className="px-6 pt-4 flex-shrink-0">
            <div
              className={`rounded-xl px-4 py-3 flex items-start space-x-3 ${
                isValid
                  ? "bg-green-50 border border-green-200"
                  : "bg-amber-50 border border-amber-200"
              }`}
            >
              {isValid ? (
                <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              )}
              <div>
                <p
                  className={`font-semibold text-sm ${isValid ? "text-green-800" : "text-amber-800"}`}
                >
                  {isValid
                    ? "✅ All records are valid — ready to import!"
                    : `⚠️ ${invalidCount} record${invalidCount !== 1 ? "s" : ""} have issues — fix them and re-upload`}
                </p>
                <p
                  className={`text-xs mt-0.5 ${isValid ? "text-green-600" : "text-amber-600"}`}
                >
                  {isValid
                    ? "Click 'Import Data' below to complete the import."
                    : "Invalid cells are highlighted in red. Check the Reason column at the end for details."}
                </p>
              </div>
            </div>
          </div>

          {/* ── Legend (removed "Reason shown below cell") ── */}
          {!isValid && !loading && !fetchError && (
            <div className="px-6 pt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 flex-shrink-0">
              <span className="text-xs font-medium text-gray-500">Legend:</span>
              <div className="flex items-center space-x-1.5 px-2 ">
                <div className="w-3 h-3 rounded bg-red-100 border border-red-400" />
                <span className="text-xs text-gray-500">Invalid cell</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <div className="w-3 h-3 rounded bg-red-50 border border-red-200" />
                <span className="text-xs text-gray-500">Invalid row</span>
              </div>
            </div>
          )}

          {/* ── Table ── */}
          <div
            className="flex-1 overflow-auto mx-6 mt-3 rounded-xl border border-gray-200"
            style={{ minHeight: 0 }}
          >
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <RefreshCw className="w-7 h-7 animate-spin text-blue-500 mr-3" />
                <span className="text-sm text-gray-500">
                  Loading file preview...
                </span>
              </div>
            ) : fetchError ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-3 text-gray-500">
                <AlertTriangle className="w-10 h-10 text-amber-400" />
                <p className="text-sm text-center max-w-sm">{fetchError}</p>
                <button
                  onClick={onReUpload}
                  className="text-sm text-blue-600 underline hover:no-underline"
                >
                  Try re-uploading
                </button>
              </div>
            ) : rows.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <Info className="w-8 h-8 mb-2" />
                <p className="text-sm">No data rows found in the file.</p>
              </div>
            ) : (
              <table
                className="text-sm border-collapse"
                style={{ width: "100%" }}
              >
                <thead className="sticky top-0 z-10">
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {/* Row number */}
                    <th
                      className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50"
                      style={{ minWidth: "40px", width: "40px" }}
                    >
                      #
                    </th>

                    {headers.map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap bg-gray-50"
                        style={{ minWidth: getColMinWidth(h) }}
                      >
                        {/* Rename reason column header to "Reason" */}
                        {isReasonCol(h) ? (
                          <span className="flex items-center space-x-1">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                            <span>Reason</span>
                          </span>
                        ) : isStatusCol(h) ? (
                          "Status"
                        ) : (
                          h
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row, rowIdx) => {
                    const rowInvalid = rowHasInvalid(row);

                    // Reason value for this row
                    const reasonValue = reasonHeader
                      ? String(row[reasonHeader] || "").trim()
                      : "";
                    // Split by comma → bullet list
                    // const reasonParts = reasonValue
                    //   ? reasonValue.split(",").map((r) => r.trim()).filter(Boolean)
                    //   : [];
                    const reasonParts = reasonValue
                      ? [
                          ...new Set(
                            (reasonValue.match(/'([^']+)'/g) || []).map((r) =>
                              r.replace(/'/g, "").trim(),
                            ),
                          ),
                        ]
                      : [];
                    console.log(reasonParts, "reasonParts");
                    return (
                      <tr
                        key={rowIdx}
                        className={`border-b border-gray-100 transition-colors ${
                          rowInvalid
                            ? "bg-red-50 hover:bg-red-100/60"
                            : "bg-white hover:bg-gray-50"
                        }`}
                      >
                        {/* Row number */}
                        <td className="px-4 py-3 text-xs text-gray-400 align-top">
                          {rowIdx + 1}
                        </td>

                        {headers.map((h, colIdx) => {
                          const bgHex = row[`__color_${h}`];
                          const cellStyle = getCellStyle(bgHex);
                          const cellInvalid = isInvalidStyle(cellStyle);
                          const isStatus = isStatusCol(h);
                          const isReason = isReasonCol(h);
                          const cellValue =
                            row[h] !== undefined && row[h] !== ""
                              ? String(row[h])
                              : null;

                          // ── Reason column: render as bullet list ──
                          if (isReason) {
                            return (
                              <td
                                key={colIdx}
                                className="px-3 py-2 align-top"
                                style={{ minWidth: "240px" }}
                              >
                                {reasonParts.length > 0 ? (
                                  <ul className="space-y-1">
                                    {reasonParts.map((part, i) => (
                                      <li
                                        key={i}
                                        className="flex items-start space-x-1.5"
                                      >
                                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                                        <span className="text-xs text-red-700 font-medium leading-snug">
                                          {part}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <span className="text-xs text-gray-300">
                                    —
                                  </span>
                                )}
                              </td>
                            );
                          }

                          // ── Status column ──
                          if (isStatus) {
                            return (
                              <td key={colIdx} className="px-3 py-2 align-top">
                                {rowInvalid ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-500 text-white">
                                    ✗ Invalid
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-500 text-white">
                                    ✓ Valid
                                  </span>
                                )}
                              </td>
                            );
                          }

                          // ── Regular data cell ──
                          return (
                            <td
                              key={colIdx}
                              className={`px-3 py-2 align-top ${
                                cellInvalid
                                  ? `${cellStyle.cellBg} ${cellStyle.cellBorder} rounded`
                                  : ""
                              }`}
                            >
                              <span
                                className={`block text-sm ${
                                  cellInvalid
                                    ? `${cellStyle.textColor} ${cellStyle.fontWeight}`
                                    : rowInvalid
                                      ? "text-gray-500"
                                      : "text-gray-900"
                                }`}
                              >
                                {cellValue ?? (
                                  <span className="text-gray-300 text-xs">
                                    —
                                  </span>
                                )}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* ── Footer ── */}
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl flex-shrink-0">
            {submitError && (
              <div className="mb-3 flex items-center space-x-2 text-red-600 text-xs bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{submitError}</span>
              </div>
            )}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-gray-400 order-2 sm:order-1">
                {rows.length} row{rows.length !== 1 ? "s" : ""} total
                {invalidCount > 0 && (
                  <span className="ml-2 text-red-500 font-medium">
                    · {invalidCount} invalid
                  </span>
                )}
              </p>

              <div className="flex items-center space-x-3 order-1 sm:order-2">
                <button
                  onClick={onClose}
                  className="h-10 px-5 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>

                {!isValid && (
                  <button
                    onClick={onReUpload}
                    className="h-10 px-5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100 flex items-center space-x-2 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Fix &amp; Re-upload</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={!isValid || submitLoading}
                  className="h-10 px-6 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-2 transition-all shadow-md hover:shadow-lg cursor-pointer"
                >
                  {submitLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Importing...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Import Data</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
};

export default ImportPreviewModal;
