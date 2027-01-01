import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { ChatRoom, RoomStatusTab } from "../types";

export interface UseSupportRoomsProps {
  role: "admin" | "agent";
  agentId?: number | string;
}

export function useSupportRooms({ role, agentId }: UseSupportRoomsProps) {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<RoomStatusTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const endpoint =
    role === "admin" ? ENDPOINTS.CHAT.ROOM_LIST : ENDPOINTS.CHAT.AGENT_CHAT_ROOM_LIST;

  const currentRoleRef = useRef(role);
  currentRoleRef.current = role;

  // Initial fetch for Page 1 whenever activeTab, endpoint, role, or agentId changes
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setCurrentPage(1);

    const fetchInitialRooms = async () => {
      try {
        const payload: Record<string, any> = {
          page_number: 1,
          row_data: 10,
          ...(activeTab && activeTab !== "all" ? { room_status: activeTab } : {}),
          ...(role === "agent" && agentId ? { agent_id: agentId } : {}),
        };

        const res = await apiClient.post(endpoint, payload);
        if (!isMounted) return;

        const list =
          res.data?.chat_data ||
          res.data?.data ||
          (Array.isArray(res.data) ? res.data : []);
        const total = res.data?.total_pages || 1;

        setRooms(Array.isArray(list) ? list : []);
        setTotalPages(total);
        setCurrentPage(1);
        setHasMore(1 < total);
      } catch (err) {
        console.error("Failed to load conversation list:", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchInitialRooms();

    return () => {
      isMounted = false;
    };
  }, [endpoint, role, agentId, activeTab]);

  // Load next page on scroll down
  const fetchMoreRooms = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;

    const nextPage = currentPage + 1;
    setIsLoadingMore(true);

    try {
      const payload: Record<string, any> = {
        page_number: nextPage,
        row_data: 10,
        ...(activeTab && activeTab !== "all" ? { room_status: activeTab } : {}),
        ...(role === "agent" && agentId ? { agent_id: agentId } : {}),
      };

      const res = await apiClient.post(endpoint, payload);
      if (currentRoleRef.current !== role) return;

      const list =
        res.data?.chat_data ||
        res.data?.data ||
        (Array.isArray(res.data) ? res.data : []);
      const total = res.data?.total_pages || totalPages;

      setTotalPages(total);
      setCurrentPage(nextPage);
      setHasMore(nextPage < total);

      // Append new rooms deduplicated by room key
      setRooms((prev) => {
        const existingKeys = new Set(prev.map((r) => String(r.room || r.id)));
        const newUnique = (Array.isArray(list) ? list : []).filter(
          (r) => !existingKeys.has(String(r.room || r.id))
        );
        return [...prev, ...newUnique];
      });
    } catch (err) {
      console.error("Failed to load more conversations:", err);
    } finally {
      setIsLoadingMore(false);
    }
  }, [currentPage, hasMore, isLoadingMore, endpoint, role, agentId, totalPages, activeTab]);

  // Filtered rooms based on searchQuery (backend filters by room_status when activeTab is set)
  const filteredRooms = useMemo(() => {
    if (!searchQuery.trim()) return rooms;
    const query = searchQuery.toLowerCase();
    return rooms.filter((room) => {
      const userName = (room.user_name || "").toLowerCase();
      const userEmail = (room.user_email || "").toLowerCase();
      const userPhone = `${room.user_country_code || ""} ${room.user_mobile_number || ""} ${
        room.user_phone || ""
      }`.toLowerCase();
      const lastMsg = (room.last_message || "").toLowerCase();
      const roomNum = String(room.room || "").toLowerCase();

      return (
        userName.includes(query) ||
        userEmail.includes(query) ||
        userPhone.includes(query) ||
        lastMsg.includes(query) ||
        roomNum.includes(query)
      );
    });
  }, [rooms, searchQuery]);

  // Real-time optimistic update of a room in list
  const updateRoomInCache = (updatedRoomData: Partial<ChatRoom>) => {
    setRooms((oldRooms) => {
      const exists = oldRooms.some(
        (r) => String(r.room) === String(updatedRoomData.room)
      );
      if (exists) {
        return oldRooms.map((r) =>
          String(r.room) === String(updatedRoomData.room)
            ? { ...r, ...updatedRoomData }
            : r
        );
      }
      return [updatedRoomData as ChatRoom, ...oldRooms];
    });
  };

  return {
    rooms,
    filteredRooms,
    isLoading,
    isLoadingMore,
    hasMore,
    fetchMoreRooms,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    updateRoomInCache,
  };
}
