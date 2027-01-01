import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserCheck, Loader2 } from "lucide-react";
import { apiClient, ENDPOINTS } from "@/config/api.config";

interface AssignAgentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  roomId?: string | number;
  currentAgentId?: number;
  onAssign?: (agentId: number, agentName?: string) => void;
  onAssignSuccess?: (agentId: number, agentName?: string) => void;
  isAssigning?: boolean;
}

export interface AgentOption {
  id: number;
  name: string;
  email?: string;
  agent_type?: string;
  total_assigned_room?: number;
}

export const AssignAgentDialog: React.FC<AssignAgentDialogProps> = ({
  isOpen,
  onClose,
  roomId,
  currentAgentId,
  onAssign,
  onAssignSuccess,
  isAssigning = false,
}) => {
  const [agents, setAgents] = useState<AgentOption[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    currentAgentId ? String(currentAgentId) : ""
  );
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (currentAgentId) {
      setSelectedAgentId(String(currentAgentId));
    }

    const fetchAgents = async () => {
      setIsLoading(true);
      try {
        let list: any[] = [];
        try {
          // Primary endpoint: POST /chat_agent_list/
          const res = await apiClient.post(ENDPOINTS.CHAT.CHAT_AGENT_LIST);
          list = res.data?.data || res.data || [];
        } catch {
          // Fallback endpoint
          const res = await apiClient.get(ENDPOINTS.ADMINISTRATION.CHAT_AGENTS.GET_ALL);
          list = res.data?.data || res.data || [];
        }
        setAgents(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error("Failed to load chat agents list:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAgents();
  }, [isOpen, currentAgentId]);

  const handleConfirm = () => {
    if (!selectedAgentId || !roomId) return;
    const agentIdNum = Number(selectedAgentId);
    const chosen = agents.find((a) => a.id === agentIdNum);

    if (onAssign) {
      onAssign(agentIdNum, chosen?.name);
    } else if (onAssignSuccess) {
      onAssignSuccess(agentIdNum, chosen?.name);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-600" />
            Assign Support Agent
          </DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-3">
          <p className="text-xs text-slate-600">
            Select a chat agent to handle conversation #{roomId}:
          </p>

          {isLoading ? (
            <div className="py-6 flex flex-col items-center justify-center text-slate-400 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span className="text-xs">Loading available agents...</span>
            </div>
          ) : agents.length === 0 ? (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center text-slate-400 text-xs">
              No chat agents found. Please ensure agents are configured in the system.
            </div>
          ) : (
            <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
              <SelectTrigger className="w-full text-xs h-10 rounded-xl">
                <SelectValue placeholder="Choose an agent..." />
              </SelectTrigger>
              <SelectContent>
                {agents.map((agent) => {
                  const typeLabel = agent.agent_type ? `(${agent.agent_type})` : "";
                  const chatsLabel =
                    typeof agent.total_assigned_room === "number"
                      ? ` - ${agent.total_assigned_room} active chats`
                      : "";
                  return (
                    <SelectItem key={agent.id} value={String(agent.id)} className="text-xs">
                      {agent.name} {typeLabel} {chatsLabel}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isAssigning}
            className="rounded-xl text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!selectedAgentId || isAssigning || isLoading}
            onClick={handleConfirm}
            className="rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white min-w-[140px]"
          >
            {isAssigning ? (
              <span className="flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Assigning...
              </span>
            ) : (
              "Confirm Assignment"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
