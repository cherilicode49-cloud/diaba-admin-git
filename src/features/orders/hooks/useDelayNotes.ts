import React, { useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { bindActionCreators } from "redux";
import * as Action from "@/store/action/delaynote";
import { useToast } from "@/hooks/use-toast";
import { DelayNoteItem } from "../types";

export function useDelayNotes() {
  const dispatch = useDispatch();
  const { toast } = useToast();

  const [delayNotes, setDelayNotes] = useState<DelayNoteItem[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const {
    delay_note_create,
    delay_note_list,
    vendor_list_with_delay_note,
    delay_note_update,
    delay_note_status_update,
  } = React.useMemo(() => bindActionCreators(Action, dispatch), [dispatch]);

  const fetchDelayNotes = useCallback(async () => {
    setLoading(true);
    try {
      const [notesRes, vendorsRes] = await Promise.allSettled([
        delay_note_list(),
        vendor_list_with_delay_note(),
      ]);

      if (notesRes.status === "fulfilled" && notesRes.value?.status === 200) {
        setDelayNotes(notesRes.value?.data?.data || []);
      }
      if (vendorsRes.status === "fulfilled" && vendorsRes.value?.status === 200) {
        setVendors(vendorsRes.value?.data?.data || []);
      }
    } catch (err) {
      console.error("Failed to load delay notes:", err);
    } finally {
      setLoading(false);
    }
  }, [delay_note_list, vendor_list_with_delay_note]);

  const saveDelayNote = useCallback(
    async (payload: any) => {
      setSubmitting(true);
      try {
        const isEdit = Boolean(payload.id);
        const res = isEdit
          ? await delay_note_update(payload)
          : await delay_note_create(payload);

        if (res?.status === 200 || res?.statuscode === 200) {
          toast({
            title: "Success",
            description: res?.data?.message || `Delay note ${isEdit ? "updated" : "created"} successfully`,
          });
          fetchDelayNotes();
          return true;
        } else {
          toast({
            title: "Error",
            description: res?.data?.message || "Failed to save delay note",
            variant: "destructive",
          });
          return false;
        }
      } catch (err: any) {
        toast({
          title: "Error",
          description: err?.message || "Error saving delay note",
          variant: "destructive",
        });
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [delay_note_create, delay_note_update, fetchDelayNotes, toast]
  );

  const toggleStatus = useCallback(
    async (id: string | number, currentStatus: boolean) => {
      try {
        const nextStatus = !currentStatus;
        const res = await delay_note_status_update({
          delay_note_id: id,
          status: nextStatus,
        });
        if (res?.status === 200 || res?.statuscode === 200) {
          toast({
            title: "Success",
            description: res?.data?.message || "Status updated",
          });
          setDelayNotes((prev) =>
            prev.map((n) => (n.id === id ? { ...n, status: nextStatus } : n))
          );
          return true;
        }
        return false;
      } catch (err: any) {
        toast({
          title: "Error",
          description: err?.message || "Error updating status",
          variant: "destructive",
        });
        return false;
      }
    },
    [delay_note_status_update, toast]
  );

  return {
    delayNotes,
    vendors,
    loading,
    submitting,
    fetchDelayNotes,
    saveDelayNote,
    toggleStatus,
  };
}
