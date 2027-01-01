// src/features/products/hooks/useProductInquiries.ts
import { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import {
  ProductInquiryItem,
  InquiryStatusUpdatePayload,
  ProductInquiryParams,
} from "../types";

export const useProductInquiries = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [inquiries, setInquiries] = useState<ProductInquiryItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // 1. Load inquiries
  const loadInquiries = useCallback(
    async (params: ProductInquiryParams = {}) => {
      setIsLoading(true);
      try {
        const payload: Record<string, any> = {
          page_number: params.page_number || 1,
          row_data: params.row_data || 10,
        };

        if (params.search_key && params.search_key.trim()) {
          payload.search_key = params.search_key.trim();
        }
        if (params.status && params.status !== "all") {
          payload.status = params.status;
        }
        if (params.start_date) {
          payload.start_date = params.start_date;
        }
        if (params.end_date) {
          payload.end_date = params.end_date;
        }

        const response = await apiClient.post(
          ENDPOINTS.PRODUCTS.INQUIRY_LIST,
          payload
        );

        if (response.data && response.status === 200) {
          const items = response.data?.data || [];
          const total =
            response.data?.total_inquiry_count ??
            response.data?.total_count ??
            response.data?.total_inquiry_records ??
            response.data?.total_records ??
            response.data?.total ??
            items.length;

          setInquiries(items);
          setTotalRecords(total);
        } else {
          setInquiries([]);
          setTotalRecords(0);
        }
      } catch (error: any) {
        console.error("Error loading product inquiries:", error);
        setInquiries([]);
        setTotalRecords(0);
        toast({
          title: "Failed to Load Inquiries",
          description:
            error?.response?.data?.message ||
            error?.message ||
            "Please check network connection.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [toast]
  );

  // 2. Status update mutation (Toggle status: Closed / Pending)
  const updateStatusMutation = useMutation({
    mutationFn: async (payload: InquiryStatusUpdatePayload) => {
      const response = await apiClient.post(
        ENDPOINTS.PRODUCTS.INQUIRY_STATUS_UPDATE,
        payload
      );
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Inquiry Status Updated",
        description:
          data?.message ||
          `Inquiry marked as ${variables.status} successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["products", "inquiries"] });
    },
    onError: (error: any) => {
      console.error("Error updating inquiry status:", error);
      toast({
        title: "Status Update Failed",
        description:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to update inquiry status.",
        variant: "destructive",
      });
    },
  });

  // 3. Export inquiries to Excel
  const exportInquiries = useCallback(
    async (params: Record<string, any> = {}) => {
      setIsExporting(true);
      try {
        const payload: Record<string, any> = {
          user_type: "subadmin",
          ...params,
        };

        const response = await apiClient.post(
          ENDPOINTS.PRODUCTS.INQUIRY_EXPORT,
          payload,
          { responseType: "blob" }
        );

        if (response.data) {
          const blob = new Blob([response.data], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          });
          const downloadUrl = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = downloadUrl;
          const timestamp = new Date().toISOString().slice(0, 10);
          link.setAttribute(
            "download",
            `product_inquiry_list_${timestamp}.xlsx`
          );
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(downloadUrl);

          toast({
            title: "Export Successful",
            description: "Product inquiries have been exported to Excel.",
          });
        }
      } catch (error: any) {
        console.error("Inquiries export error:", error);
        toast({
          title: "Export Failed",
          description:
            error?.response?.data?.message ||
            error?.message ||
            "Failed to export inquiries spreadsheet.",
          variant: "destructive",
        });
      } finally {
        setIsExporting(false);
      }
    },
    [toast]
  );

  return {
    inquiries,
    totalRecords,
    isLoading,
    isExporting,
    loadInquiries,
    updateStatus: updateStatusMutation.mutateAsync,
    exportInquiries,
    isUpdating: updateStatusMutation.isPending,
  };
};

export default useProductInquiries;
