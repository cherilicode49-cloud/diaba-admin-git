import { useState, useEffect, useCallback, useRef } from "react";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { ChatMessage } from "../types";

export function useChatHistory(
  roomId: string | number | null | undefined,
  role: "admin" | "agent" = "admin"
) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  const activeRoomRef = useRef<string | number | null | undefined>(roomId);
  activeRoomRef.current = roomId;

  // Filter out deleted/empty messages and reverse LIFO -> chronological (oldest at top, newest at bottom)
  const sanitizeAndSortPage = (rawList: any[]): ChatMessage[] => {
    const valid = rawList.filter((m) => {
      const isDeleted =
        m.is_deleted === true ||
        m.is_deleted === "True" ||
        m.is_deleted === "true" ||
        m.message === "This message was deleted";
      if (isDeleted) return false;

      const hasText = Boolean(m.message && String(m.message).trim());
      const rawFile = m.file ? String(m.file).trim() : "";
      const hasFile =
        Boolean(
          rawFile &&
            rawFile !== "null" &&
            rawFile !== "undefined" &&
            rawFile !== "[object Object]"
        ) || Boolean(m.preview_url);

      return hasText || hasFile;
    });

    // The API returns LIFO (newest first). Reverse it to display chronologically (oldest at top)
    return [...valid].reverse();
  };

  // Initial fetch for Page 1 when room changes
  useEffect(() => {
    if (!roomId) {
      setMessages([]);
      setCurrentPage(1);
      setTotalPages(1);
      setHasMore(false);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setCurrentPage(1);

    const fetchInitial = async () => {
      try {
        let loadedMessages: ChatMessage[] = [];
        let curPage = 1;
        let total = 1;

        // Fetch up to 3 pages on initial load if recent records are empty ghost/deleted records
        while (curPage <= 3) {
          const payload = {
            room: roomId,
            user_type: role === "agent" ? "Agent" : "Admin",
            page_number: curPage,
            row_data: 25,
          };
          const res = await apiClient.post(ENDPOINTS.CHAT.CHAT_HISTORY, payload);
          if (!isMounted) return;

          const raw =
            res.data?.chat_data ||
            res.data?.data ||
            (Array.isArray(res.data) ? res.data : []);
          total = res.data?.total_pages || 1;

          const pageChronological = sanitizeAndSortPage(raw);
          // Prepend older messages to maintain chronological order
          loadedMessages = [...pageChronological, ...loadedMessages];

          // If we have collected enough valid messages or reached the last page, stop
          if (loadedMessages.length >= 12 || curPage >= total) {
            break;
          }
          curPage++;
        }

        setTotalPages(total);
        setCurrentPage(curPage);
        setHasMore(curPage < total);
        setMessages(loadedMessages);
      } catch (err) {
        console.error("Failed to load initial chat history:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchInitial();

    return () => {
      isMounted = false;
    };
  }, [roomId, role]);

  // Load older messages (pagination on scroll up)
  const fetchOlderMessages = useCallback(async () => {
    if (isLoadingMore || !hasMore || !roomId) return;

    const nextPage = currentPage + 1;
    setIsLoadingMore(true);

    try {
      const payload = {
        room: roomId,
        user_type: role === "agent" ? "Agent" : "Admin",
        page_number: nextPage,
        row_data: 25,
      };
      const res = await apiClient.post(ENDPOINTS.CHAT.CHAT_HISTORY, payload);
      if (activeRoomRef.current !== roomId) return;

      const raw =
        res.data?.chat_data ||
        res.data?.data ||
        (Array.isArray(res.data) ? res.data : []);
      const total = res.data?.total_pages || totalPages;

      setTotalPages(total);
      setCurrentPage(nextPage);
      setHasMore(nextPage < total);

      const olderChronological = sanitizeAndSortPage(raw);

      // Prepend older messages at the top of the chat
      setMessages((prev) => {
        const existingKeys = new Set(
          prev.map((m) => String(m.id || m.client_msg_id))
        );
        const newUnique = olderChronological.filter(
          (m) => !existingKeys.has(String(m.id || m.client_msg_id))
        );
        return [...newUnique, ...prev];
      });
    } catch (err) {
      console.error("Failed to load older messages:", err);
    } finally {
      setIsLoadingMore(false);
    }
  }, [currentPage, hasMore, isLoadingMore, roomId, role, totalPages]);

  // Append new incoming or outgoing message into list
  const appendMessage = useCallback((newMsg: ChatMessage) => {
    setMessages((prev) => {
      const newIdStr = String(newMsg.id || "");
      const newClientMsgId = newMsg.client_msg_id ? String(newMsg.client_msg_id) : "";

      // 1. Direct match by id or client_msg_id
      const exactIndex = prev.findIndex(
        (m) =>
          (newClientMsgId &&
            (m.client_msg_id === newClientMsgId ||
              String(m.id) === newClientMsgId)) ||
          (newIdStr && (String(m.id) === newIdStr || m.client_msg_id === newIdStr))
      );

      if (exactIndex !== -1) {
        const updated = [...prev];
        updated[exactIndex] = {
          ...updated[exactIndex],
          ...newMsg,
          preview_url: updated[exactIndex].preview_url || newMsg.preview_url,
        };
        return updated;
      }

      // 2. Replace temporary optimistic message if same sender & text/file
      const optimisticIndex = prev.findIndex((m) => {
        const isTemp =
          String(m.id).startsWith("admin_") || String(m.id).startsWith("agent_");
        if (!isTemp) return false;
        const sameSender =
          String(m.sender || m.send_by || "").toLowerCase() ===
          String(newMsg.sender || newMsg.send_by || "").toLowerCase();
        if (!sameSender) return false;

        if (newMsg.message && m.message === newMsg.message) return true;
        if (newMsg.file && (m.file || m.preview_url)) return true;
        return false;
      });

      if (optimisticIndex !== -1) {
        const updated = [...prev];
        updated[optimisticIndex] = {
          ...updated[optimisticIndex],
          ...newMsg,
          preview_url: updated[optimisticIndex].preview_url,
        };
        return updated;
      }

      return [...prev, newMsg];
    });
  }, []);

  // Instantly remove message from list on delete
  const removeMessage = useCallback((msgId: string | number) => {
    const targetId = String(msgId);
    setMessages((prev) =>
      prev.filter(
        (m) =>
          String(m.id) !== targetId &&
          (!m.client_msg_id || String(m.client_msg_id) !== targetId)
      )
    );
  }, []);

  // Mark message as deleted in cache
  const markMessageDeleted = useCallback(
    (msgId: string | number) => {
      removeMessage(msgId);
    },
    [removeMessage]
  );

  return {
    messages,
    isLoading,
    isLoadingMore,
    hasMore,
    fetchOlderMessages,
    appendMessage,
    removeMessage,
    markMessageDeleted,
  };
}
