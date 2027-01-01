import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/store/reducers";
import {
  ChatSidebar,
  ChatHeader,
  ChatMessageList,
  ChatInputBar,
  CustomerProfileDrawer,
  AssignAgentDialog,
} from "../components";
import {
  useSupportRooms,
  useChatHistory,
  useSupportSocket,
  useChatMutations,
} from "../hooks";
import { ChatRoom, ChatMessage, TicketPriority } from "../types";
import { MessageSquareDashed } from "lucide-react";

export const AdminSupportPage: React.FC = () => {
  const { roomId } = useParams<{ roomId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state: RootState) => state?.layout?.user);
  const adminId = user?.id || 1;

  const baseSupportPath = location.pathname.includes("/dashboard/subadmin")
    ? "/dashboard/subadmin/support"
    : "/dashboard/admin/support";

  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  // TanStack Query rooms
  const {
    filteredRooms,
    isLoading: isLoadingRooms,
    isLoadingMore: isLoadingMoreRooms,
    hasMore: hasMoreRooms,
    fetchMoreRooms,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    updateRoomInCache,
  } = useSupportRooms({ role: "admin" });

  // TanStack Query messages for active room
  const {
    messages,
    isLoading: isLoadingMessages,
    isLoadingMore,
    hasMore,
    fetchOlderMessages,
    appendMessage,
    removeMessage,
    markMessageDeleted,
  } = useChatHistory(selectedRoom?.room, "admin");

  // Mutations
  const { assignAgentMutation, updateRoomMutation, uploadMediaMutation } = useChatMutations();

  // Socket.IO
  const handleRoomListUpdate = useCallback(
    (roomUpdate: Partial<ChatRoom>) => {
      updateRoomInCache(roomUpdate);
      if (selectedRoom && String(selectedRoom.room) === String(roomUpdate.room)) {
        setSelectedRoom((prev) => (prev ? { ...prev, ...roomUpdate } : prev));
      }
    },
    [selectedRoom, updateRoomInCache]
  );

  const handleNewMessage = useCallback(
    (msg: ChatMessage) => {
      if (selectedRoom && String(msg.room) === String(selectedRoom.room)) {
        appendMessage(msg);
      }
    },
    [selectedRoom, appendMessage]
  );

  const handleMessageDeleted = useCallback(
    (msgId: string | number, room?: string | number) => {
      if (!selectedRoom || !room || String(room) === String(selectedRoom.room)) {
        removeMessage(msgId);
      }
    },
    [selectedRoom, removeMessage]
  );

  const { isConnected, sendMessage, deleteMessage, markAsRead } = useSupportSocket({
    role: "admin",
    userId: adminId,
    activeRoomId: selectedRoom?.room,
    onRoomListUpdate: handleRoomListUpdate,
    onNewMessage: handleNewMessage,
    onMessageDeleted: handleMessageDeleted,
  });

  // Sync selected room with URL :roomId or auto-select first room
  useEffect(() => {
    if (filteredRooms.length === 0) return;

    if (roomId) {
      const decodedRoomId = decodeURIComponent(roomId);
      const matched = filteredRooms.find(
        (r) => String(r.room) === decodedRoomId
      );
      if (matched && String(selectedRoom?.room) !== String(matched.room)) {
        setSelectedRoom(matched);
      }
    } else if (!selectedRoom) {
      const first = filteredRooms[0];
      setSelectedRoom(first);
      if (first?.room != null) {
        navigate(`${baseSupportPath}/${encodeURIComponent(String(first.room))}`, {
          replace: true,
        });
      }
    }
  }, [roomId, filteredRooms, selectedRoom, baseSupportPath, navigate]);

  const handleSelectRoom = useCallback(
    (room: ChatRoom) => {
      setSelectedRoom(room);
      if (room?.room != null) {
        navigate(`${baseSupportPath}/${encodeURIComponent(String(room.room))}`);
      }
    },
    [baseSupportPath, navigate]
  );

  // Mark room as read when selected
  useEffect(() => {
    if (selectedRoom) {
      markAsRead(selectedRoom.room, selectedRoom.user);
    }
  }, [selectedRoom, markAsRead]);

  // Actions
  const handleSendMessage = (text: string) => {
    if (!selectedRoom) return;
    const clientMsgId = `admin_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newMsg: ChatMessage = {
      id: clientMsgId,
      room: selectedRoom.room,
      sender: "admin",
      send_by: "Admin",
      message: text,
      send_time: new Date().toISOString(),
      status: "sent",
      client_msg_id: clientMsgId,
    };

    appendMessage(newMsg);
    sendMessage({
      room: selectedRoom.room,
      sender: "admin",
      message: text,
      client_msg_id: clientMsgId,
    });
  };

  const handleSendAudio = async (audioFile: File) => {
    if (!selectedRoom) return;
    const clientMsgId = `admin_audio_${Date.now()}`;
    const localAudioUrl = URL.createObjectURL(audioFile);

    appendMessage({
      id: clientMsgId,
      room: selectedRoom.room,
      sender: "admin",
      send_by: "Admin",
      file: localAudioUrl,
      preview_url: localAudioUrl,
      file_type: "audio",
      message_type: "audio",
      send_time: new Date().toISOString(),
      status: "sent",
      client_msg_id: clientMsgId,
    });

    const formData = new FormData();
    formData.append("admin_id", String(adminId));
    formData.append("room", String(selectedRoom.room));
    formData.append("file", audioFile);
    formData.append("file_type", "audio");
    formData.append("message_type", "audio");

    try {
      const res = await uploadMediaMutation.mutateAsync(formData);
      const dataObj = res?.data || res?.chat_data || res;
      const fileUrl = dataObj?.file || res?.file;
      if (fileUrl) {
        sendMessage({
          room: selectedRoom.room,
          sender: "admin",
          file: fileUrl,
          file_type: "audio",
          message_type: "audio",
          client_msg_id: clientMsgId,
        });
      }
    } catch (e) {
      console.error("Audio message upload failed:", e);
    }
  };

  const handleSendAttachment = async (file: File) => {
    if (!selectedRoom) return;
    const isImg = file.type.startsWith("image/");
    const localPreview = isImg ? URL.createObjectURL(file) : undefined;
    const clientMsgId = `admin_file_${Date.now()}`;

    // Optimistically show the preview right away in the chat!
    appendMessage({
      id: clientMsgId,
      room: selectedRoom.room,
      sender: "admin",
      send_by: "Admin",
      file: localPreview || file.name,
      preview_url: localPreview,
      file_type: isImg ? "photo" : "file",
      message_type: isImg ? "image" : "file",
      send_time: new Date().toISOString(),
      status: "sent",
      client_msg_id: clientMsgId,
    });

    const formData = new FormData();
    formData.append("admin_id", String(adminId));
    formData.append("room", String(selectedRoom.room));
    formData.append("file", file);
    formData.append("file_type", isImg ? "photo" : "file");
    formData.append("message_type", isImg ? "image" : "file");

    try {
      const res = await uploadMediaMutation.mutateAsync(formData);
      const dataObj = res?.data || res?.chat_data || res;
      const fileUrl = dataObj?.file || res?.file;
      const fileType = dataObj?.file_type || (isImg ? "photo" : "file");

      if (fileUrl) {
        sendMessage({
          room: selectedRoom.room,
          sender: "admin",
          file: fileUrl,
          file_type: fileType,
          message_type: isImg ? "image" : "file",
          client_msg_id: clientMsgId,
        });
      }
    } catch (e) {
      console.error("Attachment upload failed:", e);
    }
  };

  const handleToggleResolve = () => {
    if (!selectedRoom) return;
    const nextState = !selectedRoom.is_resolved;
    setSelectedRoom((prev) => (prev ? { ...prev, is_resolved: nextState } : prev));
    updateRoomMutation.mutate({
      id: selectedRoom.id,
      room: selectedRoom.room,
      is_resolved: nextState,
    });
  };

  const handleUpdatePriority = (priority: TicketPriority) => {
    if (!selectedRoom) return;
    setSelectedRoom((prev) => (prev ? { ...prev, priority } : prev));
    updateRoomMutation.mutate({
      id: selectedRoom.id,
      room: selectedRoom.room,
      priority,
    });
  };

  const handleSaveNote = (note: string) => {
    if (!selectedRoom) return;
    setSelectedRoom((prev) => (prev ? { ...prev, note } : prev));
    updateRoomMutation.mutate({
      id: selectedRoom.id,
      room: selectedRoom.room,
      note,
    });
  };

  const handleAssignAgent = (agentId: number, agentName?: string) => {
    if (!selectedRoom) return;
    assignAgentMutation.mutate(
      {
        room: selectedRoom.room,
        agent_id: agentId,
      },
      {
        onSuccess: () => {
          setIsAssignModalOpen(false);
          setSelectedRoom((prev) =>
            prev
              ? {
                  ...prev,
                  agent_detail: {
                    id: agentId,
                    name: agentName || prev.agent_detail?.name || "Agent",
                    email: prev.agent_detail?.email || "",
                    mobileNumber: prev.agent_detail?.mobileNumber || "",
                    agent_type: prev.agent_detail?.agent_type || "senior",
                  },
                }
              : prev
          );
        },
      }
    );
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-slate-50 overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <ChatSidebar
          rooms={filteredRooms}
          selectedRoom={selectedRoom}
          onSelectRoom={handleSelectRoom}
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          isLoading={isLoadingRooms}
          isLoadingMore={isLoadingMoreRooms}
          hasMore={hasMoreRooms}
          onLoadMore={fetchMoreRooms}
        />

        {/* Center Chat Area */}
        <div className="flex-1 flex flex-col h-full bg-slate-50/50 min-w-0">
          {selectedRoom ? (
            <>
              <ChatHeader
                room={selectedRoom}
                role="admin"
                onToggleResolve={handleToggleResolve}
                onUpdatePriority={handleUpdatePriority}
                onOpenAssignModal={() => setIsAssignModalOpen(true)}
                isDrawerOpen={isDrawerOpen}
                onToggleDrawer={() => setIsDrawerOpen((prev) => !prev)}
              />

              <ChatMessageList
                roomId={selectedRoom.room}
                customerName={selectedRoom.user_name}
                messages={messages}
                isLoading={isLoadingMessages}
                isLoadingMore={isLoadingMore}
                hasMore={hasMore}
                onLoadMore={fetchOlderMessages}
                onDeleteMessage={(id) => {
                  removeMessage(id);
                  deleteMessage({
                    message_id: id,
                    room: selectedRoom.room,
                    sender: "admin",
                    admin_id: adminId,
                    agent_id: selectedRoom.agent_detail?.id,
                  });
                }}
              />

              <ChatInputBar
                onSendMessage={handleSendMessage}
                onSendAudio={handleSendAudio}
                onSendAttachment={handleSendAttachment}
              />
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-3 p-8">
              <div className="w-16 h-16 rounded-3xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-xs">
                <MessageSquareDashed className="w-8 h-8" />
              </div>
              <h3 className="font-extrabold text-slate-800 text-sm">Select a Conversation</h3>
              <p className="text-xs text-slate-400 text-center max-w-sm">
                Choose a customer conversation from the left sidebar to view messages, respond, or assign support agents.
              </p>
            </div>
          )}
        </div>

        {/* Right Drawer */}
        {selectedRoom && (
          <CustomerProfileDrawer
            room={selectedRoom}
            isOpen={isDrawerOpen}
            onClose={() => setIsDrawerOpen(false)}
          />
        )}
      </div>

      {/* Assign Agent Dialog */}
      {selectedRoom && (
        <AssignAgentDialog
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          roomId={selectedRoom.room}
          currentAgentId={selectedRoom.agent_detail?.id}
          onAssign={handleAssignAgent}
          isAssigning={assignAgentMutation.isPending}
        />
      )}
    </div>
  );
};
