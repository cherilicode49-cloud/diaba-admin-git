import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { AssignAgentPayload, UpdateRoomPayload } from "../types";

export function useChatMutations() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Assign agent mutation
  const assignAgentMutation = useMutation({
    mutationFn: async (payload: AssignAgentPayload) => {
      const reqPayload = {
        room_id: payload.room,
        room: payload.room,
        agent_id: payload.agent_id,
      };
      const res = await apiClient.post(ENDPOINTS.CHAT.CHAT_ASSIGN_TO_AGENT, reqPayload);
      return res.data;
    },
    onSuccess: (_, variables) => {
      toast({
        title: "Agent Assigned",
        description: `Chat room #${variables.room} assigned successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["support_rooms"] });
    },
    onError: (err: any) => {
      toast({
        title: "Assignment Failed",
        description: err?.response?.data?.message || "Failed to assign agent.",
        variant: "destructive",
      });
    },
  });

  // Update room status / priority / note
  const updateRoomMutation = useMutation({
    mutationFn: async (payload: UpdateRoomPayload) => {
      // Backend expects `id` (the ChatRoom primary key integer), e.g. 567
      const reqPayload = {
        ...payload,
        id: payload.id ?? payload.room,
      };
      const res = await apiClient.post(ENDPOINTS.CHAT.CHAT_ROOM_UPDATE, reqPayload);
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["support_rooms"] });
      if (variables.is_resolved !== undefined) {
        toast({
          title: variables.is_resolved ? "Ticket Resolved" : "Ticket Re-opened",
          description: `Room status updated successfully.`,
        });
      }
    },
    onError: (err: any) => {
      toast({
        title: "Update Failed",
        description: err?.response?.data?.message || "Failed to update room status.",
        variant: "destructive",
      });
    },
  });

  // Upload file / media message
  const uploadMediaMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await apiClient.post(ENDPOINTS.CHAT.CREATE_MESSAGE, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
    onError: (err: any) => {
      toast({
        title: "Upload Failed",
        description: err?.response?.data?.message || "Could not upload file.",
        variant: "destructive",
      });
    },
  });

  return {
    assignAgentMutation,
    updateRoomMutation,
    uploadMediaMutation,
  };
}
