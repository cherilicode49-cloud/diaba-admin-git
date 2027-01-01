import React, { useEffect, useState, useMemo } from "react";
import { useDispatch } from "react-redux";
import { bindActionCreators } from "redux";
import { Plus, Edit } from "lucide-react";

import { DataTable, DataTableColumn, DataTableAction } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MultiSelect } from "@/components/ui/multi-select";
import RichTextEditor from "@/components/ui/RichTextEditor";
import StatusCell from "@/components/StatusCell";
import { useToast } from "@/hooks/use-toast";
import * as Action from "@/store/action/delaynote";
import { DelayNoteItem } from "../types";

interface DelayNotesManagementPageProps {
  permissions?: any;
  userRole?: string;
}

export const DelayNotesManagementPage: React.FC<DelayNotesManagementPageProps> = ({
  permissions,
  userRole,
}) => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const {
    delay_note_create,
    delay_note_list,
    vendor_list_with_delay_note,
    delay_note_update,
    delay_note_status_update,
  } = useMemo(() => bindActionCreators(Action, dispatch), [dispatch]);

  const [delayNotes, setDelayNotes] = useState<DelayNoteItem[]>([]);
  const [vendorList, setVendorList] = useState<any[]>([]);
  const [save, setSave] = useState(false);
  const [editDelayNote, setEditDelayNote] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [loadingForm, setLoadingForm] = useState(false);

  const [newDelayNote, setNewDelayNote] = useState<any>({
    id: null,
    note: "",
    start_at: "",
    end_at: "",
    vendor_ids: [],
  });

  const [errors, setErrors] = useState({
    note: false,
    start_at: false,
    end_at: false,
    vendor_ids: false,
  });

  const fetchData = async () => {
    try {
      setLoadingData(true);
      const [notesRes, vendorsRes] = await Promise.all([
        delay_note_list(),
        vendor_list_with_delay_note(),
      ]);

      if (notesRes?.status === 200) {
        setDelayNotes(notesRes.data?.data || []);
      }
      if (vendorsRes?.status === 200) {
        setVendorList(
          (vendorsRes.data?.data || []).map((v: any) => ({
            value: v.id,
            label: v.name,
          }))
        );
      }
    } catch (error) {
      console.error("Failed to load delay notes:", error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [save]);

  const resetForm = () => {
    setNewDelayNote({
      id: null,
      note: "",
      start_at: "",
      end_at: "",
      vendor_ids: [],
    });
    setErrors({
      note: false,
      start_at: false,
      end_at: false,
      vendor_ids: false,
    });
    setEditDelayNote(false);
  };

  const handleSaveDelayNote = async (event: React.FormEvent) => {
    event.preventDefault();

    const newErrors = {
      note: !newDelayNote.note.trim(),
      start_at: !newDelayNote.start_at,
      end_at: !newDelayNote.end_at,
      vendor_ids: newDelayNote.vendor_ids.length === 0,
    };

    setErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    try {
      setLoadingForm(true);
      const api_calling = editDelayNote ? delay_note_update : delay_note_create;
      const resData = await api_calling(newDelayNote);
      if (resData?.status === 200 || resData?.status === 201) {
        setSave(!save);
        toast({
          title: "Success",
          description: resData?.data?.message || "Operation successful",
        });
        setIsAddDialogOpen(false);
        resetForm();
      } else {
        toast({
          title: "Error",
          description: resData?.message || "Operation failed",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "An error occurred",
        variant: "destructive",
      });
    } finally {
      setLoadingForm(false);
    }
  };

  const handleEdit = (item: DelayNoteItem) => {
    setEditDelayNote(true);
    setNewDelayNote({
      ...item,
      vendor_ids: item.vendor_ids || [],
    });
    setIsAddDialogOpen(true);
  };

  const columns: DataTableColumn<DelayNoteItem>[] = [
    {
      header: "Note",
      key: "note",
      render: (item: DelayNoteItem) => (
        <div
          className="max-w-md text-xs text-slate-800 line-clamp-2"
          dangerouslySetInnerHTML={{
            __html:
              item.note.substring(0, 120) + (item.note.length > 120 ? "..." : ""),
          }}
        />
      ),
    },
    {
      header: "Start Date",
      key: "start_at",
      className: "whitespace-nowrap text-xs font-semibold text-slate-700",
      render: (item: DelayNoteItem) => (
        <span>{item.start_at ? new Date(item.start_at).toLocaleDateString() : "—"}</span>
      ),
    },
    {
      header: "End Date",
      key: "end_at",
      className: "whitespace-nowrap text-xs font-semibold text-slate-700",
      render: (item: DelayNoteItem) => (
        <span>{item.end_at ? new Date(item.end_at).toLocaleDateString() : "—"}</span>
      ),
    },
    {
      header: "Status",
      key: "status",
      className: "whitespace-nowrap",
      render: (item: DelayNoteItem) => (
        <StatusCell
          item={item}
          setSave={setSave}
          permissions={permissions?.update}
          save={save}
          apiLink={delay_note_status_update}
        />
      ),
    },
  ];

  const actions: DataTableAction<DelayNoteItem>[] = [
    ...(permissions?.update !== false
      ? [
          {
            label: "Edit",
            icon: Edit,
            variant: "ghost" as const,
            className:
              "hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-semibold px-2.5 py-1.5 h-auto text-xs rounded-lg border border-slate-200/80 shadow-2xs transition-all",
            onClick: handleEdit,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <DataTable
        data={delayNotes}
        columns={columns}
        title="Delay Notes Management"
        subtitle="Schedule and notify vendors of operational delay windows"
        searchPlaceholder="Search delay notes..."
        searchFields={["note"]}
        filters={[]}
        actions={actions}
        onRefresh={fetchData}
        loading={loadingData}
        isLoadApi={false}
        emptyMessage="No delay notes registered yet"
        headerRightContent={
          permissions?.create !== false && (
            <Button
              onClick={() => {
                resetForm();
                setIsAddDialogOpen(true);
              }}
              size="sm"
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white shadow-2xs text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Delay Note</span>
            </Button>
          )
        }
      />

      {/* Add / Edit Dialog */}
      <Dialog
        open={isAddDialogOpen}
        onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editDelayNote ? "Edit Delay Note" : "Create Delay Note"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveDelayNote} className="space-y-4 pt-2">
            <div>
              <Label className="text-xs font-semibold text-slate-700">Note Content</Label>
              <div className="mt-1">
                <RichTextEditor
                  value={newDelayNote.note}
                  onChange={(val) =>
                    setNewDelayNote((prev: any) => ({ ...prev, note: val }))
                  }
                />
              </div>
              {errors.note && (
                <p className="text-xs text-rose-500 mt-1">Note content is required.</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-semibold text-slate-700">Start Date</Label>
                <Input
                  type="date"
                  value={newDelayNote.start_at}
                  onChange={(e) =>
                    setNewDelayNote((prev: any) => ({
                      ...prev,
                      start_at: e.target.value,
                    }))
                  }
                  className="mt-1 text-xs"
                />
                {errors.start_at && (
                  <p className="text-xs text-rose-500 mt-1">Start date is required.</p>
                )}
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-700">End Date</Label>
                <Input
                  type="date"
                  value={newDelayNote.end_at}
                  onChange={(e) =>
                    setNewDelayNote((prev: any) => ({
                      ...prev,
                      end_at: e.target.value,
                    }))
                  }
                  className="mt-1 text-xs"
                />
                {errors.end_at && (
                  <p className="text-xs text-rose-500 mt-1">End date is required.</p>
                )}
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold text-slate-700">Target Vendors</Label>
              <div className="mt-1">
                <MultiSelect
                  options={vendorList}
                  selected={newDelayNote.vendor_ids}
                  onChange={(selected) =>
                    setNewDelayNote((prev: any) => ({
                      ...prev,
                      vendor_ids: selected,
                    }))
                  }
                  placeholder="Select applicable vendors..."
                />
              </div>
              {errors.vendor_ids && (
                <p className="text-xs text-rose-500 mt-1">Select at least one vendor.</p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsAddDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={loadingForm}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {loadingForm
                  ? editDelayNote
                    ? "Updating..."
                    : "Creating..."
                  : editDelayNote
                  ? "Update Delay Note"
                  : "Create Delay Note"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export const DelayNoteManagement = DelayNotesManagementPage;
export default DelayNotesManagementPage;
