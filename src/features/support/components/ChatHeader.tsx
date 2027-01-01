import React from "react";
import { ChatRoom, TicketPriority } from "../../types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  User,
  CheckCircle2,
  Clock,
  UserPlus,
  PanelRightOpen,
  PanelRightClose,
} from "lucide-react";

interface ChatHeaderProps {
  room: ChatRoom;
  role: "admin" | "agent";
  onToggleResolve: () => void;
  onUpdatePriority?: (p: TicketPriority) => void;
  onOpenAssignModal: () => void;
  isDrawerOpen: boolean;
  onToggleDrawer: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  room,
  role,
  onToggleResolve,
  onOpenAssignModal,
  isDrawerOpen,
  onToggleDrawer,
}) => {
  const isResolved = Boolean(room.is_resolved);

  return (
    <div className="h-16 px-5 border-b border-slate-200 bg-white/95 backdrop-blur-xs flex items-center justify-between shrink-0">
      {/* Customer Info */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
            {room.user_name ? room.user_name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
          </div>
          {room.is_online && (
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-sm text-slate-900 truncate">
              {room.user_name || `User #${room.user || room.room}`}
            </h3>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-bold">
              #{room.room}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 truncate">
            {room.user_email || room.user_phone || (room.is_online ? "Active Now" : "Offline")}
          </p>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-2">
        {/* Assign Agent button (Admin or Escalation) */}
        {role === "admin" && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenAssignModal}
            className="h-8 text-xs font-bold gap-1.5 rounded-lg border-slate-200 hover:border-blue-300"
          >
            <UserPlus className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">
              {room.agent_detail?.name || "Assign"}
            </span>
          </Button>
        )}

        {/* Resolve / Re-open Button */}
        <Button
          type="button"
          size="sm"
          variant={isResolved ? "outline" : "default"}
          onClick={onToggleResolve}
          className={`h-8 text-xs font-bold gap-1.5 rounded-lg shadow-2xs ${
            isResolved
              ? "border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
              : "bg-blue-600 hover:bg-blue-700 text-white"
          }`}
        >
          {isResolved ? (
            <>
              <Clock className="w-3.5 h-3.5" />
              <span>Re-open</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Resolved</span>
            </>
          )}
        </Button>

        {/* Toggle Profile Drawer Button */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onToggleDrawer}
          className={`h-8 w-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors ${
            isDrawerOpen ? "bg-slate-100 text-slate-900" : ""
          }`}
          title={isDrawerOpen ? "Close details" : "View customer details"}
        >
          {isDrawerOpen ? (
            <PanelRightClose className="w-4 h-4" />
          ) : (
            <PanelRightOpen className="w-4 h-4" />
          )}
        </Button>
      </div>
    </div>
  );
};
