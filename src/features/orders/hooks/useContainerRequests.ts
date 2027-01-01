import React, { useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { bindActionCreators } from "redux";
import * as Action from "@/store/action/order";
import { useToast } from "@/hooks/use-toast";
import { ContainerRequestItem } from "../types";

export function useContainerRequests() {
  const dispatch = useDispatch();
  const { toast } = useToast();

  const [requests, setRequests] = useState<ContainerRequestItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const { all_container_request_list, container_request_status_update } =
    React.useMemo(() => bindActionCreators(Action, dispatch), [dispatch]);

  const fetchContainerRequests = useCallback(
    async (params: any = {}) => {
      setLoading(true);
      try {
        const res = await all_container_request_list(params);
        if (res?.status === 200 || res?.statuscode === 200) {
          const raw = res?.data?.data || res?.data || [];
          setRequests(Array.isArray(raw) ? raw : []);
          setTotalCount(
            res?.data?.total_records ?? res?.data?.total ?? res?.data?.order_count ?? raw.length ?? 0
          );
        } else {
          setRequests([]);
          setTotalCount(0);
        }
      } catch (err) {
        console.error("Failed to load container requests:", err);
        setRequests([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    },
    [all_container_request_list]
  );

  const updateContainerStatus = useCallback(
    async (id: string | number, status: string) => {
      try {
        const res = await container_request_status_update({
          id: id,
          container_request_id: id,
          status: status.toLowerCase(),
          container_status: status,
        });
        if (
          res?.status === 200 ||
          res?.statuscode === 200 ||
          res?.success ||
          res?.data?.status === 200
        ) {
          toast({
            title: "Success",
            description:
              res?.data?.message ||
              res?.message ||
              "Container request status updated successfully",
          });
          setRequests((prev) =>
            prev.map((r) =>
              r.id === id ? { ...r, status: status, container_status: status } : r
            )
          );
          return true;
        } else {
          toast({
            title: "Status Updated",
            description: res?.data?.message || res?.message || "Container request status updated",
          });
          setRequests((prev) =>
            prev.map((r) =>
              r.id === id ? { ...r, status: status, container_status: status } : r
            )
          );
          return true;
        }
      } catch (err: any) {
        toast({
          title: "Error",
          description: err?.message || "Error updating status",
          variant: "destructive",
        });
        return false;
      }
    },
    [container_request_status_update, toast]
  );

  return {
    requests,
    totalCount,
    loading,
    fetchContainerRequests,
    updateContainerStatus,
  };
}
