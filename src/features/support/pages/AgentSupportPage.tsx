import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/store/reducers";
import { useAuth } from "@/contexts/AuthContext";
import {
  ChatSidebar,
  ChatHeader,
  ChatMessageList,
  ChatInputBar,
  CustomerProfileDrawer,
} from "../components";
import {
  useSupportRooms,
  useChatHistory,
  useSupportSocket,
  useChatMutations,
} from "../hooks";
import { ChatRoom, ChatMessage, TicketPriority } from "../types";
import { MessageSquareDashed, Headphones, LogOut, KeyRound } from "lucide-react";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { ChangePasswordModal } from "@/components/common/ChangePasswordModal";
import { Button } from "@/components/ui/button";

export const AgentSupportPage: React.FC = () => {
  const { roomId } = useParams<{ roomId?: string }>();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state?.layout?.user);
  const { logout } = useAuth();
  const { toast } = useToast();
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const handleAgentPasswordChange = async ({
    currentPassword,
    newPassword,
  }: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    try {
      setChangingPassword(true);
      const res = await apiClient.post(ENDPOINTS.AUTH.CHAT_AGENT_PASSWORD_CHANGE, {
        agent_id: user?.id,
        old_password: currentPassword,
        new_password: newPassword,
      });
      toast({
        title: "Success",
        description: res.data?.message || "Password updated successfully.",
      });
      return true;
    } catch (err: any) {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || "Failed to update password.",
        variant: "destructive",
      });
      return false;
    } finally {
      setChangingPassword(false);
    }
  };
  const agentId = user?.id || 1;

  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // TanStack Query rooms assigned to this agent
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
  } = useSupportRooms({ role: "agent", agentId });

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
  } = useChatHistory(selectedRoom?.room, "agent");

  // Mutations
  const { updateRoomMutation, uploadMediaMutation } = useChatMutations();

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
    role: "agent",
    userId: agentId,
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
        navigate(`/chatbox/${encodeURIComponent(String(first.room))}`, {
          replace: true,
        });
      }
    }
  }, [roomId, filteredRooms, selectedRoom, navigate]);

  const handleSelectRoom = useCallback(
    (room: ChatRoom) => {
      setSelectedRoom(room);
      if (room?.room != null) {
        navigate(`/chatbox/${encodeURIComponent(String(room.room))}`);
      }
    },
    [navigate]
  );

  // Mark room as read
  useEffect(() => {
    if (selectedRoom) {
      markAsRead(selectedRoom.room, selectedRoom.user);
    }
  }, [selectedRoom, markAsRead]);

  // Actions
  const handleSendMessage = (text: string) => {
    if (!selectedRoom) return;
    const clientMsgId = `agent_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newMsg: ChatMessage = {
      id: clientMsgId,
      room: selectedRoom.room,
      sender: "agent",
      send_by: user?.name || "Support Agent",
      message: text,
      send_time: new Date().toISOString(),
      status: "sent",
      client_msg_id: clientMsgId,
    };

    appendMessage(newMsg);
    sendMessage({
      room: selectedRoom.room,
      sender: "agent",
      message: text,
      client_msg_id: clientMsgId,
    });
  };

  const handleSendAudio = async (audioFile: File) => {
    if (!selectedRoom) return;
    const clientMsgId = `agent_audio_${Date.now()}`;
    const localAudioUrl = URL.createObjectURL(audioFile);

    appendMessage({
      id: clientMsgId,
      room: selectedRoom.room,
      sender: "agent",
      send_by: user?.name || "Agent",
      file: localAudioUrl,
      preview_url: localAudioUrl,
      file_type: "audio",
      message_type: "audio",
      send_time: new Date().toISOString(),
      status: "sent",
      client_msg_id: clientMsgId,
    });

    const formData = new FormData();
    formData.append("agent_id", String(agentId));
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
          sender: "agent",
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
    const clientMsgId = `agent_file_${Date.now()}`;

    // Optimistically show the preview right away in the chat!
    appendMessage({
      id: clientMsgId,
      room: selectedRoom.room,
      sender: "agent",
      send_by: user?.name || "Agent",
      file: localPreview || file.name,
      preview_url: localPreview,
      file_type: isImg ? "photo" : "file",
      message_type: isImg ? "image" : "file",
      send_time: new Date().toISOString(),
      status: "sent",
      client_msg_id: clientMsgId,
    });

    const formData = new FormData();
    formData.append("agent_id", String(agentId));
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
          sender: "agent",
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

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 overflow-hidden">
      {/* Top Navigation Bar for Chat Agents */}
      <header className="h-14 px-6 bg-slate-900 text-white flex items-center justify-between shrink-0 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-sm shadow-sm">
            D
          </div>
          <div>
            <h1 className="text-xs font-black tracking-wider uppercase text-white flex items-center gap-1.5">
              Diaba Support Desk
              <span className="text-[10px] font-normal px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Agent Portal
              </span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs">
            <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-500" : "bg-rose-500"}`} />
            <span className="text-slate-300 font-medium">{user?.name || "Agent"}</span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setChangePasswordOpen(true)}
            className="h-8 text-xs text-slate-300 hover:text-white hover:bg-slate-800 gap-1.5"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Change Password
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={logout}
            className="h-8 text-xs text-slate-300 hover:text-white hover:bg-slate-800 gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <ChangePasswordModal
        open={changePasswordOpen}
        onOpenChange={setChangePasswordOpen}
        onSubmit={handleAgentPasswordChange}
        loading={changingPassword}
      />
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
                role="agent"
                onToggleResolve={handleToggleResolve}
                onUpdatePriority={handleUpdatePriority}
                onOpenAssignModal={() => {}}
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
                    sender: "agent",
                    agent_id: agentId,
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
                <Headphones className="w-8 h-8" />
              </div>
              <h3 className="font-extrabold text-slate-800 text-sm">Agent Queue Empty</h3>
              <p className="text-xs text-slate-400 text-center max-w-sm">
                No active conversations assigned to your queue right now. You will automatically receive updates when incoming customer chats arrive.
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
    </div>
  );
};
