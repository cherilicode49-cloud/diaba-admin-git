import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { VendorItem } from "../types/partners.types";

export const useVendors = () => {
  const { toast } = useToast();
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Paginated load for vendors
  const loadVendorsData = useCallback(async (params: any) => {
    setIsLoading(true);
    try {
      const res = await apiClient.post(ENDPOINTS.VENDORS.LIST, {
        page_number: params.page_number ?? 1,
        row_data: params.row_data ?? 10,
        search_key: params.search_key ?? "",
        status: params.status ?? "",
      });

      if (res?.status === 200) {
        const data = res.data?.data || [];
        const total = res.data?.vendor_count ?? res.data?.total ?? data.length;
        setVendors(data);
        setTotalRecords(total);
      }
    } catch (err) {
      console.error("Failed to load vendors:", err);
      setVendors([]);
      setTotalRecords(0);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 2. Resend Credentials Mutation
  const resendCredentialsMutation = useMutation({
    mutationFn: async ({ id, email }: { id: number | string; email: string }) => {
      const res = await apiClient.post(ENDPOINTS.VENDORS.CREDENTIALS_RESEND, { id, email });
      return res.data;
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: data?.message || "Credentials resent successfully to vendor email!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to resend credentials",
        variant: "destructive",
      });
    },
  });

  // 3. Approve or Reject Vendor Mutation
  const approveRejectMutation = useMutation({
    mutationFn: async ({ id, status, reason }: { id: number | string; status: "approved" | "rejected"; reason?: string }) => {
      const res = await apiClient.post(ENDPOINTS.VENDORS.APPROVE_REJECT, {
        id,
        status,
        reason,
      });
      return res.data;
    },
    onSuccess: (data, vars) => {
      toast({
        title: vars.status === "approved" ? "Vendor Approved" : "Vendor Rejected",
        description: data?.message || `Vendor application marked as ${vars.status}`,
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Action failed",
        variant: "destructive",
      });
    },
  });

  return {
    vendors,
    totalRecords,
    isLoading,
    loadVendorsData,
    resendCredentials: resendCredentialsMutation.mutateAsync,
    isResending: resendCredentialsMutation.isPending,
    approveRejectVendor: approveRejectMutation.mutateAsync,
    isProcessingStatus: approveRejectMutation.isPending,
  };
};
