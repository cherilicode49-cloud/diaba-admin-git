import React from "react";
import { ChatRoom, RoomStatusTab } from "../../types";
import { ChatRoomCard } from "./ChatRoomCard";
import { Input } from "@/components/ui/input";
import { Search, Loader2 } from "lucide-react";

interface ChatSidebarProps {
  rooms: ChatRoom[];
  selectedRoom: ChatRoom | null;
  onSelectRoom: (room: ChatRoom) => void;
  isLoading: boolean;
  isLoadingMore?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  activeTab: RoomStatusTab;
  onChangeTab: (tab: RoomStatusTab) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  rooms,
  selectedRoom,
  onSelectRoom,
  isLoading,
  isLoadingMore = false,
  hasMore = false,
  onLoadMore,
  activeTab,
  onChangeTab,
  searchQuery,
  onSearchChange,
}) => {
  const tabs: { key: RoomStatusTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "open", label: "Open" },
    { key: "unread", label: "Unread" },
    { key: "resolved", label: "Resolved" },
  ];

  // Infinite scroll trigger on scrolling down the conversations list
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;

    if (isNearBottom && hasMore && !isLoadingMore && !isLoading && onLoadMore) {
      onLoadMore();
    }
  };

  return (
    <div className="w-80 md:w-88 flex flex-col h-full bg-white border-r border-slate-200 shrink-0">
      {/* Header & Search */}
      <div className="p-3.5 border-b border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-sm text-slate-900 tracking-tight">Conversations</h2>
          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            {rooms.length}
          </span>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search customers, rooms..."
            className="pl-9 h-9 text-xs rounded-xl bg-slate-50 border-slate-200/80 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100/80 rounded-xl">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => onChangeTab(t.key)}
              className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                activeTab === t.key
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Room list */}
      <div
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-2 space-y-1.5 custom-scrollbar"
      >
        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-xs">Loading conversations...</span>
          </div>
        ) : rooms.length === 0 ? (
          <div className="py-12 text-center text-slate-400 px-4">
            <p className="text-xs font-medium">No conversations found</p>
            <p className="text-[11px] text-slate-400 mt-1">Try selecting another filter or searching.</p>
          </div>
        ) : (
          rooms.map((room, idx) => (
            <ChatRoomCard
              key={`${room.id ?? 'rm'}_${room.room ?? ''}_${idx}`}
              room={room}
              isSelected={String(selectedRoom?.room) === String(room.room)}
              onSelect={onSelectRoom}
            />
          ))
        )}

        {/* Loading more indicator at bottom of sidebar list */}
        {isLoadingMore && (
          <div className="py-2.5 flex justify-center items-center gap-1.5 text-[11px] text-slate-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
            <span>Loading more...</span>
          </div>
        )}
      </div>
    </div>
  );
};
