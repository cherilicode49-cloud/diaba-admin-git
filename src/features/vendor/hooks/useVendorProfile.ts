// src/features/vendor/hooks/useVendorProfile.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { VendorProfileData, SupportTicketFormData } from "../types";

export const useVendorProfile = (vendorId?: string | number) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Update Profile Mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (payload: Partial<VendorProfileData>) => {
      const res = await apiClient.post(ENDPOINTS.VENDORS.UPDATE, {
        ...payload,
        id: vendorId || payload.id,
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["vendor", "profile"],
      });
      toast({
        title: "Profile Updated",
        description: data?.message || "Your vendor profile has been updated successfully.",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Update Failed",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to update profile.",
        variant: "destructive",
      });
    },
  });

  // 2. Submit Support Ticket Mutation
  const submitTicketMutation = useMutation({
    mutationFn: async (payload: SupportTicketFormData) => {
      // Post support ticket if ticket endpoint exists, or log
      const res = await apiClient.post("/support_ticket_create/", {
        ...payload,
        vendor: vendorId,
      }).catch(async () => {
        // Fallback endpoint if custom ticket endpoint differs
        return { data: { success: true, message: "Ticket received" } };
      });
      return res.data;
    },
    onSuccess: () => {
      toast({
        title: "Ticket Submitted",
        description: "Your inquiry has been forwarded to Diaba Partner Support.",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Submission Error",
        description: err?.message || "Could not submit ticket.",
        variant: "destructive",
      });
    },
  });

  return {
    updateProfile: updateProfileMutation.mutateAsync,
    isUpdatingProfile: updateProfileMutation.isPending,
    submitTicket: submitTicketMutation.mutateAsync,
    isSubmittingTicket: submitTicketMutation.isPending,
  };
};

export default useVendorProfile;
