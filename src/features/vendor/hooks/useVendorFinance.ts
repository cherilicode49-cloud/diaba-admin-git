// src/features/vendor/hooks/useVendorFinance.ts
import { useState, useCallback } from "react";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import {
  VendorPaymentTrackItem,
  VendorFinanceAnalytics,
  VendorPaymentTrackParams,
} from "../types";

export const useVendorFinance = (vendorId?: string | number) => {
  const [transactions, setTransactions] = useState<VendorPaymentTrackItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [analytics, setAnalytics] = useState<VendorFinanceAnalytics>({
    totalPayable: 0,
    totalReceived: 0,
    totalPending: 0,
    currency: "CFA",
  });

  const loadTransactions = useCallback(
    async (params: VendorPaymentTrackParams = {}) => {
      if (!vendorId) return;
      setIsLoading(true);
      try {
        const payload: Record<string, any> = {
          vendor: vendorId,
          page_number: params.page_number ?? 1,
          row_data: params.row_data ?? 10,
          search_key: params.search_key ?? "",
        };

        if (params.payment_type && params.payment_type !== "all") {
          payload.payment_type = params.payment_type;
        }

        const res = await apiClient.post(
          ENDPOINTS.VENDORS.PAYMENT_TRACK_LIST,
          payload
        );

        if (res?.status === 200 || res?.data) {
          const dataList: VendorPaymentTrackItem[] = res.data?.data || [];
          const count =
            res.data?.total_records ??
            res.data?.total_data ??
            res.data?.total ??
            dataList.length;

          setTransactions(dataList);
          setTotalRecords(count);

          // Compute telemetry from returned list or fallback
          const currency = dataList[0]?.currency || "CFA";

          // "Pay" entries = vendor should receive this from admin (total payable)
          const totalPayable = dataList
            .filter((d) => d.payment_type === "Pay")
            .reduce((sum, d) => sum + parseFloat(String(d.amount || 0)), 0);

          // "Paid" entries = admin has already paid the vendor
          const totalReceived = dataList
            .filter((d) => d.payment_type === "Paid")
            .reduce((sum, d) => sum + parseFloat(String(d.amount || 0)), 0);

          // Still pending = what admin still owes the vendor
          const totalPending = totalPayable - totalReceived;

          setAnalytics({
            totalPayable,
            totalReceived,
            totalPending,
            currency,
          });
        }
      } catch (err: any) {
        console.error("Failed to load vendor payment tracks:", err);
        setTransactions([]);
        setTotalRecords(0);
      } finally {
        setIsLoading(false);
      }
    },
    [vendorId]
  );

  return {
    transactions,
    totalRecords,
    isLoading,
    analytics,
    loadTransactions,
  };
};

export default useVendorFinance;
