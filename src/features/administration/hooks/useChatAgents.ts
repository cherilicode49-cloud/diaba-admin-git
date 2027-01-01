import { useState, useEffect, useCallback, useRef } from "react";
import { useDispatch } from "react-redux";
import * as Action from "@/store/action/chatagent";
import { useToast } from "@/hooks/use-toast";
import { ChatAgent, ChatAgentFormData, AssignedCustomer } from "../types";

export const useChatAgents = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();

  const [chatAgents, setChatAgents] = useState<ChatAgent[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resendingId, setResendingId] = useState<string | number | null>(null);

  // Assigned customers state for selected agent
  const [assignedUsers, setAssignedUsers] = useState<AssignedCustomer[]>([]);
  const [loadingAssignedUsers, setLoadingAssignedUsers] = useState(false);

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const fetchChatAgents = useCallback(async () => {
    try {
      setLoading(true);
      const resData = await (dispatch(Action.chat_agent_list({}) as any) as any);
      if (isMounted.current && resData?.status === 200) {
        setChatAgents(resData?.data?.data || []);
      }
    } catch (error) {
      console.error("Error fetching chat agents:", error);
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, [dispatch]);

  useEffect(() => {
    fetchChatAgents();
  }, [fetchChatAgents]);

  const saveChatAgent = async (formData: ChatAgentFormData, isEdit: boolean): Promise<boolean> => {
    try {
      setSubmitting(true);
      const actionToCall = isEdit ? Action.chat_agent_update : Action.chat_agent_register;
      const resData = await (dispatch(actionToCall(formData) as any) as any);

      if (resData?.status === 200 || resData?.status === 201) {
        toast({
          title: "Success",
          description:
            resData?.data?.message ||
            (isEdit ? "Chat Agent updated successfully" : "Chat Agent created successfully"),
        });
        await fetchChatAgents();
        return true;
      } else {
        toast({
          title: "Error",
          description: resData?.message || "Failed to save chat agent",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while saving chat agent",
        variant: "destructive",
      });
      return false;
    } finally {
      if (isMounted.current) {
        setSubmitting(false);
      }
    }
  };

  const resendCredentials = async (id: string | number): Promise<boolean> => {
    try {
      setResendingId(id);
      const resData = await (dispatch(Action.chat_agent_credentials_resend({ id }) as any) as any);
      if (resData?.status === 200) {
        toast({
          title: "Credentials Sent",
          description: resData?.data?.message || "Credentials emailed to agent successfully",
        });
        return true;
      } else {
        toast({
          title: "Error",
          description: resData?.message || "Failed to resend credentials",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to resend credentials",
        variant: "destructive",
      });
      return false;
    } finally {
      if (isMounted.current) {
        setResendingId(null);
      }
    }
  };

  const fetchAssignedUsers = async (agentId: string | number) => {
    try {
      setLoadingAssignedUsers(true);
      const resData = await (dispatch(
        Action.user_assigned_agent_list({ agent_id: agentId, id: agentId }) as any
      ) as any);
      if (isMounted.current && (resData?.status === 200 || resData?.data)) {
        const rawList =
          resData?.data?.data ||
          resData?.data?.user_data ||
          resData?.data?.users ||
          resData?.data?.chat_data ||
          (Array.isArray(resData?.data) ? resData.data : []);
        setAssignedUsers(Array.isArray(rawList) ? rawList : []);
      }
    } catch (error) {
      console.error("Error fetching assigned users:", error);
    } finally {
      if (isMounted.current) {
        setLoadingAssignedUsers(false);
      }
    }
  };

  const chatAgentStatusUpdateApi = useCallback(
    (payload: any) => dispatch(Action.chat_agent_status_update(payload) as any),
    [dispatch]
  );

  return {
    chatAgents,
    loading,
    submitting,
    resendingId,
    assignedUsers,
    loadingAssignedUsers,
    refreshChatAgents: fetchChatAgents,
    saveChatAgent,
    resendCredentials,
    fetchAssignedUsers,
    chatAgentStatusUpdateApi,
  };
};
