import React from "react";
import { ChatRoom } from "../../types";
import { Badge } from "@/components/ui/badge";
import { User, CheckCircle2, Clock } from "lucide-react";

interface ChatRoomCardProps {
  room: ChatRoom;
  isSelected: boolean;
  onSelect: (room: ChatRoom) => void;
}

export const ChatRoomCard: React.FC<ChatRoomCardProps> = ({
  room,
  isSelected,
  onSelect,
}) => {
  const isResolved =
    room.is_resolved === true ||
    room.is_resolved === "True" ||
    room.is_resolved === "true";

  const unseenCount = Number(room.unseen_count || 0);

  // Format time
  const rawDate =
    room.last_message_send_date ||
    room.created_at ||
    room.last_message_detail?.send_time;
  const timeFormatted = rawDate
    ? new Date(
      String(rawDate).includes("T")
        ? String(rawDate)
        : String(rawDate).replace(" ", "T")
    ).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
    : "";

  // Preview text
  const isDeleted = Boolean(room.last_message_detail?.is_deleted);
  const msgType = room.last_message_type;
  let previewText =
    room.last_message || room.last_message_detail?.message || "No messages yet";

  if (isDeleted) {
    previewText = "This message was deleted";
  } else if (msgType === "audio") {
    previewText = "🎙️ Voice Note";
  } else if (msgType === "photo" || msgType === "dbImg") {
    previewText = "📷 Photo Attachment";
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(room)}
      className={`w-full text-left p-3.5 rounded-2xl transition-all duration-200 flex items-start gap-3 border ${isSelected
          ? "bg-blue-50/70 border-blue-300 shadow-xs"
          : "bg-white hover:bg-slate-50/80 border-slate-100/90 hover:border-slate-200"
        }`}
    >
      {/* Avatar with online status */}
      <div className="relative shrink-0">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
          {room.user_name ? (
            room.user_name.trim().charAt(0).toUpperCase()
          ) : (
            <User className="w-4 h-4" />
          )}
        </div>
        {room.is_online && (
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
        )}
      </div>

      {/* Info & Message preview */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1 mb-1">
          <span className="font-bold text-xs text-slate-900 truncate">
            {room.user_name ? room.user_name.trim() : `User #${room.user || room.room}`}
          </span>
          <span className="text-[10px] text-slate-400 shrink-0 font-medium">
            {timeFormatted}
          </span>
        </div>

        <p
          className={`text-xs truncate mb-1.5 leading-snug ${isDeleted ? "italic text-slate-400" : "text-slate-500"
            }`}
        >
          {previewText}
        </p>

        {/* Badges footer */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {isResolved ? (
            <Badge
              variant="outline"
              className="text-[9px] px-1.5 py-0 h-4 bg-emerald-50 text-emerald-700 border-emerald-200 gap-0.5"
            >
              <CheckCircle2 className="w-2.5 h-2.5" /> Resolved
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="text-[9px] px-1.5 py-0 h-4 bg-amber-50 text-amber-700 border-amber-200 gap-0.5"
            >
              <Clock className="w-2.5 h-2.5" /> Open
            </Badge>
          )}

          {/* {room.priority && (
            <span
              className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                String(room.priority).toLowerCase() === "high"
                  ? "bg-rose-100 text-rose-700"
                  : String(room.priority).toLowerCase() === "medium" ||
                    String(room.priority).toLowerCase() === "normal"
                  ? "bg-amber-100 text-amber-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {room.priority}
            </span>
          )} */}

          {unseenCount > 0 && (
            <span className="ml-auto inline-flex items-center justify-center min-w-4 h-4 px-1 text-[10px] font-black text-white bg-blue-600 rounded-full shadow-2xs">
              {unseenCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};
