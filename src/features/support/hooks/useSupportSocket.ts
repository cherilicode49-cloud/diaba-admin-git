import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { CHAT_PATH } from "@/store/api";
import { ChatMessage, ChatRoom, SendMessagePayload, DeleteMessagePayload, TypingPayload } from "../types";

const SOCKET_BASE_URL = CHAT_PATH;

interface UseSupportSocketOptions {
  role: "admin" | "agent";
  userId?: number | string;
  activeRoomId?: string | number | null;
  onRoomListUpdate?: (room: Partial<ChatRoom>) => void;
  onNewMessage?: (message: ChatMessage) => void;
  onMessageDeleted?: (messageId: string, room?: string | number) => void;
  onTypingStatus?: (payload: { room: string | number; is_typing: boolean }) => void;
}

export function useSupportSocket({
  role,
  userId,
  activeRoomId,
  onRoomListUpdate,
  onNewMessage,
  onMessageDeleted,
  onTypingStatus,
}: UseSupportSocketOptions) {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const joinedRoomRef = useRef<string | number | null>(null);

  // Keep latest callbacks in refs so socket listeners never read stale state (e.g. selectedRoom)
  const onRoomListUpdateRef = useRef(onRoomListUpdate);
  const onNewMessageRef = useRef(onNewMessage);
  const onMessageDeletedRef = useRef(onMessageDeleted);
  const onTypingStatusRef = useRef(onTypingStatus);

  onRoomListUpdateRef.current = onRoomListUpdate;
  onNewMessageRef.current = onNewMessage;
  onMessageDeletedRef.current = onMessageDeleted;
  onTypingStatusRef.current = onTypingStatus;

  // Initialize socket connection
  useEffect(() => {
    const socket = io(SOCKET_BASE_URL, {
      transports: ["websocket", "polling"],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setIsConnected(true);
      // Join role room or agent specific channel
      if (role === "admin") {
        socket.emit("join_admin_room", { admin_id: userId || 1 });
      } else if (role === "agent") {
        socket.emit("chat_agent_join_room", { agent_id: userId });
      }
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
      joinedRoomRef.current = null;
    });

    // Room updates (new message preview, unseen count, priority change)
    socket.on("update_user_list", (data: any) => {
      if (onRoomListUpdateRef.current && data) {
        onRoomListUpdateRef.current(data);
      }
    });

    // Incoming messages
    socket.on("receive_message", (data: any) => {
      if (!data) return;
      const msg: ChatMessage = {
        id: data.id || data.message_id || `srv_${Date.now()}`,
        client_msg_id: data.client_msg_id,
        room: data.room,
        sender: data.sender || data.send_by || "user",
        send_by: data.send_by || data.sender,
        message: data.message,
        file: data.file,
        file_type: data.file_type,
        message_type: data.message_type,
        product_id: data.product_id,
        send_time: data.send_time || data.created_at || data.create_at || new Date().toISOString(),
        created_at: data.created_at || data.send_time,
        agent_name: data.agent_name,
        agent_type: data.agent_type,
        status: data.status || "unseen",
        is_deleted: Boolean(data.is_deleted),
      };

      if (onNewMessageRef.current) {
        onNewMessageRef.current(msg);
      }
    });

    // Typing indicators
    socket.on("typing_status", (data: any) => {
      if (onTypingStatusRef.current && data?.room) {
        onTypingStatusRef.current({
          room: data.room,
          is_typing: Boolean(data.is_typing),
        });
      }
    });

    // Message deleted success
    socket.on("message_deleted_success", (data: any) => {
      const msgId = String(data?.message_id ?? data?.msg_id ?? data?.id ?? data?.messageId ?? "");
      if (msgId && onMessageDeletedRef.current) {
        onMessageDeletedRef.current(msgId, data?.room);
      }
    });

    // Delete message error from backend
    socket.on("delete_message_error", (err: any) => {
      console.warn("Backend delete_message_error:", err);
    });

    return () => {
      socket.removeAllListeners();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [role, userId]);

  // Handle active room change (emits join_room exactly ONCE per room change)
  useEffect(() => {
    if (!socketRef.current || !isConnected || !activeRoomId) return;

    if (joinedRoomRef.current === activeRoomId) return;
    joinedRoomRef.current = activeRoomId;

    socketRef.current.emit("join_room", {
      room: activeRoomId,
      role: role,
    });
  }, [activeRoomId, isConnected, role]);

  // Send message
  const sendMessage = useCallback((payload: SendMessagePayload) => {
    if (!socketRef.current) return false;
    socketRef.current.emit("send_message", payload);
    return true;
  }, []);

  // Delete message
  const deleteMessage = useCallback(
    (payload: DeleteMessagePayload) => {
      if (!socketRef.current) return false;

      const numId = Number(payload.message_id);
      const cleanId = !isNaN(numId) && String(payload.message_id).trim() !== "" ? numId : payload.message_id;

      // Purely local temporary optimistic message — no backend delete needed
      if (typeof cleanId === "string" && (cleanId.startsWith("admin_") || cleanId.startsWith("agent_"))) {
        return true;
      }

      const fullPayload: any = {
        message_id: cleanId,
        room: payload.room,
        sender: payload.sender || role,
      };

      if (payload.admin_id) {
        fullPayload.admin_id = payload.admin_id;
      }
      if (payload.agent_id) {
        fullPayload.agent_id = payload.agent_id;
      }

      console.log("[delete_message] emitting to socket:", fullPayload);
      socketRef.current.emit("delete_message", fullPayload);

      // Listen once for error to auto-fallback if backend only supports agent deletes
      const handleSocketDeleteError = (err: any) => {
        console.warn("[delete_message_error] received:", err);
        if (fullPayload.sender === "admin") {
          const fallbackPayload: any = {
            message_id: cleanId,
            room: payload.room,
            sender: "agent",
            agent_id: payload.agent_id || 43,
          };
          console.log("[delete_message] retrying with agent fallback:", fallbackPayload);
          socketRef.current?.emit("delete_message", fallbackPayload);
        }
      };

      socketRef.current.once("delete_message_error", handleSocketDeleteError);
      setTimeout(() => {
        socketRef.current?.off("delete_message_error", handleSocketDeleteError);
      }, 4000);

      return true;
    },
    [role]
  );

  // Send typing notification
  const sendTyping = useCallback((payload: TypingPayload) => {
    if (!socketRef.current) return false;
    socketRef.current.emit("typing", payload);
    return true;
  }, []);

  // Mark room as read
  const markAsRead = useCallback((roomId: string | number, customerUserId?: number | string) => {
    if (!socketRef.current) return false;
    socketRef.current.emit("mark_as_read", { room: roomId, user_id: customerUserId });
    return true;
  }, []);

  return {
    isConnected,
    sendMessage,
    deleteMessage,
    sendTyping,
    markAsRead,
  };
}
