import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { ChatMessage } from "../../types";
import { ChatMessageBubble } from "./ChatMessageBubble";
import { MessageSquareDashed, Loader2, ChevronDown } from "lucide-react";

interface ChatMessageListProps {
  roomId?: string | number;
  messages: ChatMessage[];
  customerName?: string;
  isLoading: boolean;
  isLoadingMore?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  onDeleteMessage?: (msgId: string | number) => void;
}

const formatDateDivider = (dateStr?: string): string => {
  if (!dateStr) return "";
  try {
    const formatted = String(dateStr).includes("T")
      ? String(dateStr)
      : String(dateStr).replace(" ", "T");
    const d = new Date(formatted);
    if (isNaN(d.getTime())) return "";

    const today = new Date();
    const isToday =
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear();
    if (isToday) return "TODAY";

    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const isYesterday =
      d.getDate() === yesterday.getDate() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getFullYear() === yesterday.getFullYear();
    if (isYesterday) return "YESTERDAY";

    return d
      .toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
      .toUpperCase();
  } catch {
    return "";
  }
};

const getMessageDateKey = (msg: ChatMessage): string => {
  const raw = msg.send_time || msg.create_at || msg.created_at;
  if (!raw) return "";
  try {
    const formatted = String(raw).includes("T") ? String(raw) : String(raw).replace(" ", "T");
    const d = new Date(formatted);
    if (isNaN(d.getTime())) return "";
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  } catch {
    return "";
  }
};

const getIsOutgoing = (m: ChatMessage | null): boolean => {
  if (!m) return false;
  const rawSender = String(m.sender || "").trim().toLowerCase();
  const rawSendBy = String(m.send_by || "").trim().toLowerCase();
  const isExplicitUser =
    rawSender === "user" ||
    rawSendBy === "user" ||
    rawSender === "customer" ||
    rawSendBy === "customer" ||
    (Boolean(m.user) && !m.admin && rawSendBy !== "admin" && rawSendBy !== "agent");

  return (
    !isExplicitUser &&
    (rawSender === "admin" ||
      rawSendBy === "admin" ||
      rawSender === "agent" ||
      rawSendBy === "agent" ||
      Boolean(m.admin))
  );
};

export const ChatMessageList: React.FC<ChatMessageListProps> = ({
  roomId,
  messages,
  customerName,
  isLoading,
  isLoadingMore = false,
  hasMore = false,
  onLoadMore,
  onDeleteMessage,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomAnchorRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const isPrependingRef = useRef<boolean>(false);
  const isInitialLoadRef = useRef<boolean>(true);
  const isNearBottomRef = useRef<boolean>(true);
  const prevRoomIdRef = useRef<string | number | undefined>(roomId);

  const [showScrollBottom, setShowScrollBottom] = useState(false);

  // Directly snap scroll to bottom
  const snapToBottom = (smooth = false) => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    if (smooth) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    } else {
      el.scrollTop = el.scrollHeight;
    }
  };

  // Reset scroll and state when roomId changes
  useEffect(() => {
    if (prevRoomIdRef.current !== roomId) {
      prevRoomIdRef.current = roomId;
      isInitialLoadRef.current = true;
      isNearBottomRef.current = true;
      setShowScrollBottom(false);
      isPrependingRef.current = false;
    }
  }, [roomId]);

  // Scroll handler: Detect scroll-to-top pagination AND distance from bottom
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;

    // Detect if user has scrolled away from the bottom (WhatsApp threshold > 140px)
    const isFar = distanceFromBottom > 140;
    setShowScrollBottom(isFar);
    isNearBottomRef.current = !isFar;

    // Trigger loading older messages when near top
    if (el.scrollTop < 60 && hasMore && !isLoadingMore && !isLoading && onLoadMore) {
      prevScrollHeightRef.current = el.scrollHeight;
      isPrependingRef.current = true;
      onLoadMore();
    }
  };

  // Adjust scroll position after prepending older messages so view doesn't jump
  useLayoutEffect(() => {
    if (isPrependingRef.current && containerRef.current) {
      const el = containerRef.current;
      const heightDiff = el.scrollHeight - prevScrollHeightRef.current;
      el.scrollTop += heightDiff;
      isPrependingRef.current = false;
    }
  }, [messages]);

  // Always start from bottom when opening or loading a room (like WhatsApp)
  useEffect(() => {
    if (isLoading) return;

    if (isInitialLoadRef.current && messages.length > 0) {
      // Immediate scroll to bottom
      snapToBottom(false);

      // Multiple frame backup to ensure any images/fonts settling maintain bottom anchor
      const rafId = requestAnimationFrame(() => {
        snapToBottom(false);
      });
      const timer = setTimeout(() => {
        snapToBottom(false);
        isInitialLoadRef.current = false;
      }, 100);

      return () => {
        cancelAnimationFrame(rafId);
        clearTimeout(timer);
      };
    } else if (!isPrependingRef.current && isNearBottomRef.current) {
      // When a new message arrives and user is already at the bottom, stay at the bottom
      snapToBottom(true);
    }
  }, [messages, isLoading]);

  // Scroll to bottom button click handler
  const handleScrollToBottomClick = () => {
    snapToBottom(true);
    setShowScrollBottom(false);
    isNearBottomRef.current = true;
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        <span className="text-xs">Loading conversation history...</span>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2 p-6">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 mb-1">
          <MessageSquareDashed className="w-6 h-6" />
        </div>
        <p className="text-xs font-bold text-slate-700">No messages in this chat yet</p>
        <p className="text-[11px] text-slate-400 text-center max-w-xs">
          Send a greeting or voice note to begin supporting the customer.
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex-1 flex flex-col overflow-hidden">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar"
      >
        {/* Loading older messages indicator at top */}
        {isLoadingMore && (
          <div className="flex justify-center items-center gap-1.5 py-2 text-[11px] text-slate-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
            <span>Loading older messages...</span>
          </div>
        )}

        {messages.map((msg, idx) => {
          const currentKey = getMessageDateKey(msg);
          const prevKey = idx > 0 ? getMessageDateKey(messages[idx - 1]) : "";
          const showDateDivider = Boolean(currentKey && currentKey !== prevKey);
          const dividerText = showDateDivider
            ? formatDateDivider(msg.send_time || msg.create_at || msg.created_at)
            : "";

          const prevMsg = idx > 0 ? messages[idx - 1] : null;
          const nextMsg = idx < messages.length - 1 ? messages[idx + 1] : null;

          const isCurOutgoing = getIsOutgoing(msg);
          const isPrevOutgoing = prevMsg ? getIsOutgoing(prevMsg) : null;
          const isNextOutgoing = nextMsg ? getIsOutgoing(nextMsg) : null;

          const currentSenderKey = isCurOutgoing
            ? `team_${msg.agent_name || (msg.admin || msg.sender === "admin" || msg.send_by?.toLowerCase() === "admin" ? "admin" : "agent")}`
            : "user";
          const prevSenderKey = prevMsg
            ? isPrevOutgoing
              ? `team_${prevMsg.agent_name || (prevMsg.admin || prevMsg.sender === "admin" || prevMsg.send_by?.toLowerCase() === "admin" ? "admin" : "agent")}`
              : "user"
            : null;
          const nextSenderKey = nextMsg
            ? isNextOutgoing
              ? `team_${nextMsg.agent_name || (nextMsg.admin || nextMsg.sender === "admin" || nextMsg.send_by?.toLowerCase() === "admin" ? "admin" : "agent")}`
              : "user"
            : null;

          const getMinuteKey = (m: ChatMessage | null): string => {
            if (!m) return "";
            const raw = m.send_time || m.create_at || m.created_at;
            if (!raw) return "";
            try {
              const d = new Date(String(raw).includes("T") ? String(raw) : String(raw).replace(" ", "T"));
              if (isNaN(d.getTime())) return "";
              return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}_${d.getHours()}:${d.getMinutes()}`;
            } catch {
              return "";
            }
          };

          const currentMinute = getMinuteKey(msg);
          const nextMinute = getMinuteKey(nextMsg);
          const prevMinute = getMinuteKey(prevMsg);

          // Same sender and same minute as previous: hide redundant sender attribution
          const isSameAsPrev =
            !showDateDivider &&
            prevMsg !== null &&
            prevSenderKey === currentSenderKey &&
            prevMinute === currentMinute;

          // Same sender and same minute as next: group together, don't show persistent time until end of burst
          const isSameAsNext =
            nextMsg !== null &&
            nextSenderKey === currentSenderKey &&
            nextMinute === currentMinute &&
            getMessageDateKey(nextMsg) === currentKey;

          const showSenderHeader = !isSameAsPrev;
          const isLastInGroup = !isSameAsNext;

          return (
            <React.Fragment key={msg.client_msg_id || String(msg.id || idx)}>
              {showDateDivider && dividerText && (
                <div className="flex justify-center my-3">
                  <span className="px-3.5 py-1 text-[11px] font-bold text-slate-500 bg-slate-200/70 rounded-full tracking-wide shadow-2xs">
                    {dividerText}
                  </span>
                </div>
              )}
              <ChatMessageBubble
                message={msg}
                customerName={customerName}
                onDelete={onDeleteMessage}
                isFirstInGroup={showSenderHeader}
                isLastInGroup={isLastInGroup}
              />
            </React.Fragment>
          );
        })}
        <div ref={bottomAnchorRef} />
      </div>

      {/* WhatsApp-style floating "Scroll to bottom" button */}
      {showScrollBottom && (
        <button
          type="button"
          onClick={handleScrollToBottomClick}
          className="absolute bottom-3 right-5 w-9 h-9 rounded-full bg-white text-slate-600 shadow-md border border-slate-200/90 flex items-center justify-center hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 transition-all hover:scale-105 active:scale-95 z-20 cursor-pointer animate-in fade-in zoom-in-90 duration-200"
          title="Scroll to bottom"
          aria-label="Scroll to bottom"
        >
          <ChevronDown className="w-5 h-5 text-slate-700 hover:text-blue-600" />
        </button>
      )}
    </div>
  );
};
