import React, { useState, useEffect } from "react";
import { ChatRoom } from "../../types";
import { Button } from "@/components/ui/button";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Hash,
  ShieldCheck,
  History,
  X,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { apiClient, ENDPOINTS } from "@/config/api.config";

interface CustomerProfileDrawerProps {
  room: ChatRoom;
  isOpen: boolean;
  onClose: () => void;
}

export interface AgentAssignmentHistoryItem {
  id: number;
  room: number | string;
  agent: number;
  agent_name: string;
  assigned_date: string;
  unassigned_date?: string | null;
  agent_type?: string;
}

const formatHistoryDate = (dateStr?: string | null): string => {
  if (!dateStr) return "";
  try {
    const formatted = String(dateStr).includes("T")
      ? String(dateStr)
      : String(dateStr).replace(" ", "T");
    const d = new Date(formatted);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(dateStr);
  }
};

export const CustomerProfileDrawer: React.FC<CustomerProfileDrawerProps> = ({
  room,
  isOpen,
  onClose,
}) => {
  const [historyList, setHistoryList] = useState<AgentAssignmentHistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Fetch agent assignment history whenever drawer is opened or room changes
  useEffect(() => {
    if (!isOpen || !room?.room) return;

    let isMounted = true;
    const fetchHistory = async () => {
      setIsLoadingHistory(true);
      try {
        const res = await apiClient.post(
          ENDPOINTS.CHAT.CHAT_ROOM_AND_AGENT_HISTORY,
          { room_id: room.room }
        );
        if (isMounted) {
          const list = res.data?.data || res.data || [];
          setHistoryList(Array.isArray(list) ? list : []);
        }
      } catch (err) {
        console.error("Failed to load agent history:", err);
        if (isMounted) {
          setHistoryList([]);
        }
      } finally {
        if (isMounted) {
          setIsLoadingHistory(false);
        }
      }
    };

    fetchHistory();

    return () => {
      isMounted = false;
    };
  }, [isOpen, room?.room]);

  if (!isOpen) return null;

  return (
    <div className="w-80 border-l border-slate-200 bg-white flex flex-col h-full shrink-0 shadow-lg z-10 transition-all duration-300">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <h4 className="font-extrabold text-sm text-slate-900 tracking-tight">
          Customer Profile
        </h4>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="h-7 w-7 rounded-lg text-slate-400 hover:text-slate-700"
          title="Close details"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar text-xs">
        {/* User Card */}
        <div className="flex flex-col items-center text-center p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
          <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-lg shadow-sm mb-2">
            {room.user_name ? room.user_name.charAt(0).toUpperCase() : <User className="w-6 h-6" />}
          </div>
          <h3 className="font-extrabold text-sm text-slate-900">
            {room.user_name || "Guest Customer"}
          </h3>
          <span className="text-[10px] text-slate-400 mt-0.5">
            Customer ID #{room.user || room.room}
          </span>
        </div>

        {/* Contact details */}
        <div className="space-y-2.5">
          <span className="font-bold text-[11px] text-slate-400 uppercase tracking-wider block">
            Contact Details
          </span>

          <div className="flex items-center gap-2.5 text-slate-700">
            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{room.user_email || "No email available"}</span>
          </div>

          <div className="flex items-center gap-2.5 text-slate-700">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>
              {room.user_country_code && room.user_mobile_number
                ? `${room.user_country_code} ${room.user_mobile_number}`
                : room.user_mobile_number || room.user_phone || "No phone available"}
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-slate-700">
            <Hash className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Room #{room.room}</span>
          </div>

          {room.created_at && (
            <div className="flex items-center gap-2.5 text-slate-700">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Created {new Date(room.created_at).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        {/* Current Assigned Agent */}
        {room.agent_detail && (
          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/70 space-y-1">
            <span className="text-[10px] font-bold text-blue-700 flex items-center gap-1 uppercase">
              <ShieldCheck className="w-3 h-3" /> Current Agent
            </span>
            <p className="font-bold text-slate-800 text-xs">{room.agent_detail.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{room.agent_detail.email}</p>
          </div>
        )}

        {/* Agent Assignment History */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[11px] text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-slate-500" /> Assignment History
            </span>
            {historyList.length > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600">
                {historyList.length}
              </span>
            )}
          </div>

          {isLoadingHistory ? (
            <div className="py-6 flex flex-col items-center justify-center text-slate-400 gap-1.5 bg-slate-50/70 rounded-xl border border-slate-100">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span className="text-[11px]">Loading history...</span>
            </div>
          ) : historyList.length === 0 ? (
            <div className="p-4 text-center rounded-xl bg-slate-50/70 border border-slate-100 text-slate-400 text-[11px]">
              No agent assignment history found for this room.
            </div>
          ) : (
            <div className="space-y-2.5">
              {historyList.map((item, idx) => {
                const isCurrent = !item.unassigned_date && idx === 0;
                const agentInitial = item.agent_name
                  ? item.agent_name.trim().charAt(0).toUpperCase()
                  : "A";

                return (
                  <div
                    key={item.id || idx}
                    className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-1.5 transition-all hover:border-slate-300"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                          {agentInitial}
                        </div>
                        <span className="font-bold text-xs text-slate-900 truncate">
                          {item.agent_name}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {item.agent_type && (
                          <span
                            className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                              item.agent_type.toLowerCase() === "senior"
                                ? "bg-purple-100 text-purple-700 border border-purple-200/60"
                                : "bg-blue-100 text-blue-700 border border-blue-200/60"
                            }`}
                          >
                            {item.agent_type}
                          </span>
                        )}
                        {isCurrent && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-700 border border-emerald-200/60 flex items-center gap-0.5">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Active
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-500 space-y-0.5 pt-0.5 border-t border-slate-200/50">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Assigned:</span>
                        <span className="font-medium text-slate-700">
                          {formatHistoryDate(item.assigned_date)}
                        </span>
                      </div>
                      {item.unassigned_date && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Unassigned:</span>
                          <span className="font-medium text-slate-600">
                            {formatHistoryDate(item.unassigned_date)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
