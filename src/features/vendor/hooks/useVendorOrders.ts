// src/features/vendor/hooks/useVendorOrders.ts
import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import {
  VendorOrderItem,
  VendorOrderListParams,
  VendorOrderStatusUpdatePayload,
} from "../types";

export const useVendorOrders = (vendorId?: string | number) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [orders, setOrders] = useState<VendorOrderItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);

  // 1. Pending order count query
  const pendingCountQuery = useQuery({
    queryKey: ["vendor", "orders", "pending-count", vendorId],
    queryFn: async () => {
      if (!vendorId) return 0;
      try {
        const res = await apiClient.post(
          ENDPOINTS.VENDOR_PANEL.PENDING_ORDER_COUNT,
          { vendor: vendorId }
        );
        return (
          res.data?.total_count ??
          res.data?.count ??
          res.data?.pending_count ??
          0
        );
      } catch (err) {
        console.warn("Failed to fetch vendor pending order count:", err);
        return 0;
      }
    },
    enabled: Boolean(vendorId),
    staleTime: 1000 * 60, // 1 minute
  });

  // 2. Fetch orders list (supports pagination & search)
  const loadOrders = useCallback(
    async (params: VendorOrderListParams = {}) => {
      if (!vendorId) return;
      setIsLoadingOrders(true);
      try {
        const payload: Record<string, any> = {
          vendor: vendorId,
          page_number: params.page_number ?? 1,
          row_data: params.row_data ?? 10,
          search_key: params.search_key ?? "",
        };

        if (params.status && params.status !== "all") {
          payload.status = params.status;
        }

        const res = await apiClient.post(
          ENDPOINTS.VENDOR_PANEL.ORDER_LIST,
          payload
        );

        if (res?.status === 200 || res?.data) {
          const dataList = res.data?.data || [];
          const count =
            res.data?.total_records ??
            res.data?.total_data ??
            res.data?.total ??
            dataList.length;
          setOrders(dataList);
          setTotalRecords(count);
        }
      } catch (err: any) {
        console.error("Failed to fetch vendor orders:", err);
        setOrders([]);
        setTotalRecords(0);
      } finally {
        setIsLoadingOrders(false);
      }
    },
    [vendorId]
  );

  // 3. Status update mutation
  const updateStatusMutation = useMutation({
    mutationFn: async (payload: VendorOrderStatusUpdatePayload) => {
      const res = await apiClient.post(
        ENDPOINTS.PRODUCTS.VENDOR_VARIANT_ORDER_STATUS_UPDATE,
        payload
      );
      return res.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["vendor", "orders"],
      });
      toast({
        title: "Status Updated",
        description: `Order item updated to "${variables.vendor_status}" successfully.`,
      });
    },
    onError: (err: any) => {
      toast({
        title: "Update Failed",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to update order status.",
        variant: "destructive",
      });
    },
  });

  return {
    orders,
    totalRecords,
    isLoadingOrders,
    loadOrders,
    pendingOrderCount: pendingCountQuery.data ?? 0,
    updateStatus: updateStatusMutation.mutateAsync,
    isUpdatingStatus: updateStatusMutation.isPending,
  };
};

export default useVendorOrders;
