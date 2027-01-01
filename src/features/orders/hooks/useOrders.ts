import React, { useState, useCallback, useRef } from "react";
import { useDispatch } from "react-redux";
import { bindActionCreators } from "redux";
import * as Action from "@/store/action/order";
import * as BiaAction from "@/store/action/transaction";
import { useToast } from "@/hooks/use-toast";
import { OrderItem, OrderStatusKey } from "../types";

export function useOrders(activeTab: OrderStatusKey) {
  const dispatch = useDispatch();
  const { toast } = useToast();

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string | number | null>(null);

  const tabCache = useRef<Record<string, { data: OrderItem[]; total: number }>>({});

  const { all_order_list_admin, order_delete_admin } = React.useMemo(
    () => bindActionCreators(Action, dispatch),
    [dispatch]
  );
  const { cash_status_update } = React.useMemo(
    () => bindActionCreators(BiaAction, dispatch),
    [dispatch]
  );

  const fetchOrders = useCallback(
    async (params: any = {}) => {
      setLoading(true);
      try {
        const payload = {
          ...params,
          order_status: activeTab,
          page_number: params.page_number || 1,
          row_data: params.row_data || 10,
        };

        const res = await all_order_list_admin(payload);
        if (res && (res.status === 200 || res.statuscode === 200)) {
          const rawData = res?.data?.data || res?.data || [];
          const total =
            res?.data?.order_count ?? res?.data?.total ?? rawData.length ?? 0;
          setOrders(Array.isArray(rawData) ? rawData : []);
          setTotalCount(total);
          tabCache.current[activeTab] = { data: rawData, total };
        } else {
          setOrders([]);
          setTotalCount(0);
        }
      } catch (err: any) {
        console.error("Failed to load orders:", err);
        setOrders([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    },
    [activeTab, all_order_list_admin]
  );

  const deleteOrder = useCallback(
    async (orderId: string | number) => {
      setDeletingId(orderId);
      try {
        const res = await order_delete_admin({ order: orderId });
        if (res?.status === 200 || res?.statuscode === 200) {
          toast({
            title: "Success",
            description: res?.data?.message || "Order deleted successfully",
          });
          setOrders((prev) => prev.filter((o) => (o.order_id || o.id) !== orderId));
          setTotalCount((prev) => Math.max(0, prev - 1));
          return true;
        } else {
          toast({
            title: "Error",
            description: res?.data?.message || "Failed to delete order",
            variant: "destructive",
          });
          return false;
        }
      } catch (err: any) {
        toast({
          title: "Error",
          description: err?.message || "Error deleting order",
          variant: "destructive",
        });
        return false;
      } finally {
        setDeletingId(null);
      }
    },
    [order_delete_admin, toast]
  );

  const toggleCashStatus = useCallback(
    async (item: OrderItem) => {
      try {
        const nextStatus = item.cash_status === "False" || !item.cash_status ? "True" : "False";
        const res = await cash_status_update({
          transaction: item.transaction_id,
          cash_status: nextStatus,
        });
        if (res?.status === 200 || res?.statuscode === 200) {
          toast({
            title: "Success",
            description: res?.data?.message || "Cash status updated successfully",
          });
          setOrders((prev) =>
            prev.map((o) =>
              o.id === item.id ? { ...o, cash_status: nextStatus } : o
            )
          );
          return true;
        }
        return false;
      } catch (err: any) {
        toast({
          title: "Error",
          description: err?.message || "Failed to update cash status",
          variant: "destructive",
        });
        return false;
      }
    },
    [cash_status_update, toast]
  );

  return {
    orders,
    totalCount,
    loading,
    deletingId,
    fetchOrders,
    deleteOrder,
    toggleCashStatus,
  };
}
