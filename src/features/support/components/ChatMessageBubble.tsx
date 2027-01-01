import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChatMessage } from "../../types";
import AudioMessage from "./AudioMessage";
import {
  FileText,
  Download,
  Check,
  CheckCheck,
  Trash2,
  Copy,
  ExternalLink,
  Package,
} from "lucide-react";

interface ChatMessageBubbleProps {
  message: ChatMessage;
  customerName?: string;
  onDelete?: (msgId: string | number) => void;
  isFirstInGroup?: boolean;
  isLastInGroup?: boolean;
}

const resolveMediaUrl = (url?: string): string => {
  if (!url) return "";
  const trimmed = String(url).trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined" || trimmed === "[object Object]") {
    return "";
  }
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  // S3 bucket hosts chat files
  if (trimmed.includes("chat/files") || trimmed.startsWith("chat/")) {
    const cleanPath = trimmed.replace(/^\/+/, "");
    return `https://diaba-live.s3.amazonaws.com/${cleanPath}`;
  }
  const base = "https://api-diaba.icode49solution.com";
  return `${base}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
};

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
  message,
  customerName,
  onDelete,
  isFirstInGroup = true,
  isLastInGroup = true,
}) => {
  const rawFile = message.file ? String(message.file).trim() : "";
  const validFileString =
    rawFile && rawFile !== "null" && rawFile !== "undefined" && rawFile !== "[object Object]"
      ? rawFile
      : "";
  const hasFile = Boolean(validFileString || message.preview_url);
  const isDeleted = Boolean(message.is_deleted) || message.message === "This message was deleted";
  const hasText = Boolean(message.message && message.message.trim() && !isDeleted);

  // If message has no text, no file, and is not marked deleted, skip rendering
  if (!hasText && !hasFile && !isDeleted) {
    return null;
  }

  // Detect team vs customer messages accurately
  const rawSender = String(message.sender || "").trim().toLowerCase();
  const rawSendBy = String(message.send_by || "").trim().toLowerCase();

  // If sender/send_by is explicitly "user" or "customer", it is 100% incoming (LEFT)
  const isExplicitUser =
    rawSender === "user" ||
    rawSendBy === "user" ||
    rawSender === "customer" ||
    rawSendBy === "customer" ||
    (Boolean(message.user) && !message.admin && rawSendBy !== "admin" && rawSendBy !== "agent");

  // Only team messages (Admin or Agent) appear on the right
  const isOutgoing =
    !isExplicitUser &&
    (rawSender === "admin" ||
      rawSendBy === "admin" ||
      rawSender === "agent" ||
      rawSendBy === "agent" ||
      Boolean(message.admin));

  const isAdminSender = rawSender === "admin" || rawSendBy === "admin" || Boolean(message.admin);

  // Sender display name (Slack/Teams style)
  const displayName = isOutgoing
    ? isAdminSender
      ? "Admin"
      : message.agent_name || "Agent"
    : message.user_name || customerName || "Customer";

  // Initial for avatar circle
  const initial = displayName.trim().charAt(0).toUpperCase() || (isOutgoing ? "A" : "U");

  // Timestamp formatting
  const rawDate = message.send_time || message.create_at || message.created_at;
  const timeFormatted = useMemo(() => {
    if (!rawDate) return "";
    try {
      const d = new Date(String(rawDate).includes("T") ? String(rawDate) : String(rawDate).replace(" ", "T"));
      if (isNaN(d.getTime())) return "";
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  }, [rawDate]);

  // Full date and time for tooltip on hover
  const fullDateTime = useMemo(() => {
    if (!rawDate) return "";
    try {
      const d = new Date(String(rawDate).includes("T") ? String(rawDate) : String(rawDate).replace(" ", "T"));
      if (isNaN(d.getTime())) return String(rawDate);
      return d.toLocaleString([], {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return String(rawDate);
    }
  }, [rawDate]);

  // Resolved URL for media
  const resolvedUrl = resolveMediaUrl(validFileString);
  const finalImageSrc = message.preview_url || resolvedUrl;

  const fileTypeStr = String(message.file_type || "").toLowerCase();
  const msgTypeStr = String(message.message_type || "").toLowerCase();
  const isAudio =
    fileTypeStr === "audio" ||
    msgTypeStr === "audio" ||
    /\.(mp3|wav|ogg|m4a|aac|webm)(\?.*)?$/i.test(validFileString);

  const isImage =
    !isAudio &&
    hasFile &&
    (fileTypeStr === "photo" ||
      fileTypeStr === "image" ||
      fileTypeStr === "dbimg" ||
      msgTypeStr === "image" ||
      msgTypeStr === "photo" ||
      msgTypeStr === "dbimg" ||
      Boolean(message.preview_url) ||
      /\.(jpg|jpeg|png|gif|webp|svg|bmp|avif)(\?.*)?$/i.test(validFileString) ||
      validFileString.includes("/products/") ||
      validFileString.includes("/media/"));

  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const productDetailUrl = useMemo(() => {
    if (!message.product_id) return null;
    const pid = encodeURIComponent(String(message.product_id));
    const path = typeof window !== "undefined" ? window.location.pathname : "";
    if (path.includes("/dashboard/subadmin")) {
      return `/dashboard/subadmin/product/${pid}`;
    }
    if (path.includes("/dashboard/admin")) {
      return `/dashboard/admin/product/${pid}`;
    }
    return `/productdetail/${pid}`;
  }, [message.product_id]);

  const handleCopyText = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!message.message) return;
    navigator.clipboard?.writeText(message.message).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const handleOpenProduct = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!productDetailUrl) return;
    navigate(productDetailUrl);
  };

  if (isOutgoing) {
    return (
      <div
        className={`flex flex-col items-end w-full ${isFirstInGroup ? "mt-3" : "mt-1"} ${isLastInGroup ? "mb-2" : "mb-0.5"
          }`}
      >
        {/* Sender Name above message group (only on first message in sequence) */}
        {isFirstInGroup && (
          <div className="flex items-center gap-1.5 mb-1 mr-9 text-[11px] text-slate-400 font-medium">
            <span>{displayName}</span>
            {message.agent_type && (
              <span className="text-[10px] text-slate-400 capitalize">
                ({message.agent_type})
              </span>
            )}
          </div>
        )}

        <div className="group flex items-center justify-end gap-2 max-w-[85%] md:max-w-[70%]">
          {/* Action on hover (left of bubble): Product Redirect + Copy + Delete + Timestamp + Read Check */}
          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0 select-none">
            {productDetailUrl && !isDeleted && (
              <button
                type="button"
                onClick={handleOpenProduct}
                className="inline-flex items-center gap-1 px-2 h-6 rounded-md text-[11px] font-semibold bg-orange-50 text-orange-600 hover:bg-orange-100 border border-orange-200/80 transition-colors cursor-pointer"
                title={`View Product #${message.product_id}`}
                aria-label="Open product details"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Product</span>
              </button>
            )}
            {hasText && !isDeleted && (
              <button
                type="button"
                onClick={handleCopyText}
                className="w-6 h-6 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                title={copied ? "Copied!" : "Copy message"}
                aria-label="Copy message"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            )}
            {onDelete && !isDeleted && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDelete(message.id ?? message.client_msg_id ?? "");
                }}
                className="w-6 h-6 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                title="Delete message"
                aria-label="Delete message"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
              </button>
            )}
            <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap">
              {timeFormatted}
            </span>
            {message.status?.toLowerCase() === "seen" ? (
              <CheckCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            ) : (
              <Check className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
          </div>

          {/* Outgoing Message Bubble */}
          <div
            title={fullDateTime}
            className={`relative rounded-2xl shadow-2xs text-xs leading-relaxed break-words px-4 py-2.5 ${isDeleted
              ? "bg-slate-100 text-slate-400 italic border border-slate-200/80"
              : "bg-blue-600 text-white rounded-tr-xs"
              } ${isImage && !hasText ? "p-1.5" : ""}`}
          >
            {isDeleted ? (
              <p className="italic">This message was deleted</p>
            ) : (
              <>
                {/* Media: Audio Voice Note */}
                {hasFile && isAudio && (
                  <div className="mb-2">
                    <AudioMessage fileUrl={resolvedUrl} isAdmin={true} />
                  </div>
                )}

                {/* Media: Image */}
                {hasFile && isImage && (
                  <div className="rounded-xl overflow-hidden max-w-xs sm:max-w-sm bg-black/5">
                    <img
                      src={finalImageSrc}
                      alt="Shared image"
                      className="w-full max-h-72 object-cover cursor-pointer hover:opacity-95 rounded-xl transition-all block"
                      onClick={() => window.open(finalImageSrc, "_blank")}
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.triedFallback) {
                          target.dataset.triedFallback = "true";
                          if (resolvedUrl.includes("api-diaba.icode49solution.com")) {
                            target.src = resolvedUrl.replace(
                              "https://api-diaba.icode49solution.com",
                              "https://diaba-live.s3.amazonaws.com"
                            );
                            return;
                          } else if (resolvedUrl.includes("diaba-live.s3.amazonaws.com")) {
                            target.src = resolvedUrl.replace(
                              "https://diaba-live.s3.amazonaws.com",
                              "https://api-diaba.icode49solution.com"
                            );
                            return;
                          }
                        }
                        target.style.display = "none";
                      }}
                    />
                  </div>
                )}

                {/* Media: Generic File */}
                {hasFile && !isAudio && !isImage && (
                  <a
                    href={resolvedUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 p-2 rounded-xl mb-2 border bg-blue-700/60 border-blue-500/50 text-white"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span className="truncate text-[11px] font-semibold">Attachment</span>
                    <Download className="w-3.5 h-3.5 ml-auto shrink-0" />
                  </a>
                )}

                {/* Text content */}
                {hasText && (
                  <p className={`whitespace-pre-wrap font-normal select-text ${isImage ? "mt-2 px-1" : ""}`}>
                    {message.message}
                  </p>
                )}

                {/* Product reference pill when product_id is attached */}
                {productDetailUrl && (
                  <button
                    type="button"
                    onClick={handleOpenProduct}
                    className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/25 transition-colors cursor-pointer"
                  >
                    <Package className="w-3 h-3 shrink-0" />
                    <span>View Product #{message.product_id}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </button>
                )}
              </>
            )}
          </div>

          {/* Outgoing Avatar on the right */}
          <div className="w-7 h-7 shrink-0 flex items-center justify-center self-end mb-0.5">
            {isLastInGroup ? (
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-[11px] font-bold shadow-2xs">
                {initial}
              </div>
            ) : (
              <div className="w-7 h-7" />
            )}
          </div>
        </div>
      </div>
    );
  }

  // Incoming Messages (Customer)
  return (
    <div
      className={`flex flex-col items-start w-full ${isFirstInGroup ? "mt-3" : "mt-1"} ${isLastInGroup ? "mb-2" : "mb-0.5"
        }`}
    >
      {/* Sender Name above message group (only on first message in sequence) */}
      {isFirstInGroup && (
        <div className="flex items-center gap-1.5 mb-1 ml-9 text-[11px] text-slate-400 font-medium">
          <span>{displayName}</span>
        </div>
      )}

      <div className="group flex items-center justify-start gap-2 max-w-[85%] md:max-w-[70%]">
        {/* Incoming Avatar on the left */}
        <div className="w-7 h-7 shrink-0 flex items-center justify-center self-end mb-0.5">
          {isLastInGroup ? (
            <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[11px] font-bold shadow-2xs">
              {initial}
            </div>
          ) : (
            <div className="w-7 h-7" />
          )}
        </div>

        {/* Incoming Message Bubble */}
        <div
          title={fullDateTime}
          className={`relative rounded-2xl shadow-2xs text-xs leading-relaxed break-words px-4 py-2.5 bg-white text-slate-800 rounded-tl-xs border border-slate-200/90 ${isDeleted ? "bg-slate-100 text-slate-400 italic" : ""
            } ${isImage && !hasText ? "p-1.5" : ""}`}
        >
          {isDeleted ? (
            <p className="italic">This message was deleted</p>
          ) : (
            <>
              {/* Media: Audio Voice Note */}
              {hasFile && isAudio && (
                <div className="mb-2">
                  <AudioMessage fileUrl={resolvedUrl} isAdmin={false} />
                </div>
              )}

              {/* Media: Image */}
              {hasFile && isImage && (
                <div className="rounded-xl overflow-hidden max-w-xs sm:max-w-sm bg-black/5">
                  <img
                    src={finalImageSrc}
                    alt="Shared image"
                    className="w-full max-h-72 object-cover cursor-pointer hover:opacity-95 rounded-xl transition-all block"
                    onClick={() => window.open(finalImageSrc, "_blank")}
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.dataset.triedFallback) {
                        target.dataset.triedFallback = "true";
                        if (resolvedUrl.includes("api-diaba.icode49solution.com")) {
                          target.src = resolvedUrl.replace(
                            "https://api-diaba.icode49solution.com",
                            "https://diaba-live.s3.amazonaws.com"
                          );
                          return;
                        } else if (resolvedUrl.includes("diaba-live.s3.amazonaws.com")) {
                          target.src = resolvedUrl.replace(
                            "https://diaba-live.s3.amazonaws.com",
                            "https://api-diaba.icode49solution.com"
                          );
                          return;
                        }
                      }
                      target.style.display = "none";
                    }}
                  />
                </div>
              )}

              {/* Media: Generic File */}
              {hasFile && !isAudio && !isImage && (
                <a
                  href={resolvedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 p-2 rounded-xl mb-2 border bg-slate-50 border-slate-200 text-slate-800"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span className="truncate text-[11px] font-semibold">Attachment</span>
                  <Download className="w-3.5 h-3.5 ml-auto shrink-0" />
                </a>
              )}

              {/* Text content */}
              {hasText && (
                <p className={`whitespace-pre-wrap font-normal select-text ${isImage ? "mt-2 px-1" : ""}`}>
                  {message.message}
                </p>
              )}

              {/* Product reference pill when product_id is attached */}
              {productDetailUrl && (
                <button
                  type="button"
                  onClick={handleOpenProduct}
                  className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200/80 transition-colors cursor-pointer"
                >
                  <Package className="w-3 h-3 shrink-0" />
                  <span>View Product</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </button>
              )}
            </>
          )}
        </div>

        {/* Action on hover (right of bubble): Copy + Product Redirect + Timestamp */}
        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0 select-none">
          <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap">
            {timeFormatted}
          </span>
          {/* {hasText && !isDeleted && (
            <button
              type="button"
              onClick={handleCopyText}
              className="w-6 h-6 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              title={copied ? "Copied!" : "Copy message"}
              aria-label="Copy message"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          )} */}
          {/* {productDetailUrl && !isDeleted && (
            <button
              type="button"
              onClick={handleOpenProduct}
              className="inline-flex items-center gap-1 px-2 h-6 rounded-md text-[11px] font-semibold bg-orange-50 text-orange-600 hover:bg-orange-100 border border-orange-200/80 transition-colors cursor-pointer"
              title={`View Product #${message.product_id}`}
              aria-label="Open product details"
            >
              <ExternalLink className="w-3 h-3" />
              <span>View Product</span>
            </button>
          )} */}
        </div>
      </div>
    </div>
  );
};
