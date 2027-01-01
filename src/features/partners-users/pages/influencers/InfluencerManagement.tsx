import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Sparkles, Percent, Mail, Phone, Loader2 } from "lucide-react";
import DataTable, { DataTableColumn } from "@/components/table";
import StatusCell from "@/components/StatusCell";
import { useInfluencers, updateInfluencerStatusApi } from "../../hooks/useInfluencers";
import { InfluencerDialog } from "../../components/InfluencerDialog";
import { InfluencerFormData } from "../../types/partners.types";

interface InfluencerManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const InfluencerManagement: React.FC<InfluencerManagementProps> = ({
  permissions,
  userRole,
  loadingPermissions,
}) => {
  const {
    influencers,
    isLoading,
    refetch,
    createInfluencer,
    updateInfluencer,
    isCreating,
    isUpdating,
  } = useInfluencers();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedInfluencer, setSelectedInfluencer] = useState<InfluencerFormData | null>(null);
  const [save, setSave] = useState(false);

  const handleEdit = (item: any) => {
    setIsEditMode(true);
    setSelectedInfluencer({
      id: item.id,
      name: item.name || "",
      mobileNumber: item.mobileNumber || "",
      email: item.email || "",
      commission: item.commission ?? "",
    });
    setIsDialogOpen(true);
  };

  const handleOpenAdd = () => {
    setIsEditMode(false);
    setSelectedInfluencer(null);
    setIsDialogOpen(true);
  };

  const handleSave = async (data: InfluencerFormData) => {
    try {
      if (isEditMode) {
        await updateInfluencer(data);
      } else {
        await createInfluencer(data);
      }
      setIsDialogOpen(false);
    } catch {
      // Toast notifications handled by React Query hook
    }
  };

  const columns: DataTableColumn[] = [
    {
      header: "Influencer",
      key: "name",
      align: "left",
      render: (item: any) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center border border-purple-200 uppercase">
            {item.name?.substring(0, 2) || "IN"}
          </div>
          <div>
            <span className="font-semibold text-slate-900 block">{item.name || "-"}</span>
            <span className="text-xs text-slate-400">ID: #{item.id}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Contact Details",
      key: "contact",
      align: "left",
      render: (item: any) => (
        <div className="space-y-1 text-xs">
          {item.email && (
            <div className="flex items-center gap-1.5 text-slate-700">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{item.email}</span>
            </div>
          )}
          {item.mobileNumber && (
            <div className="flex items-center gap-1.5 text-slate-500 font-mono">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>+{item.mobileNumber}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      header: "Commission",
      key: "commission",
      align: "left",
      render: (item: any) => (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-mono">
          <Percent className="w-3 h-3 text-emerald-600" />
          {item.commission ?? 0}%
        </span>
      ),
    },
    {
      header: "Status",
      key: "status",
      align: "center",
      width: "120px",
      render: (item: any) => (
        <div className="flex items-center justify-center">
          <StatusCell
            item={item}
            setSave={setSave}
            permissions={permissions?.update}
            save={save}
            apiLink={updateInfluencerStatusApi}
          />
        </div>
      ),
    },
  ];

  const actions = [
    (userRole === "admin" ||
      (userRole === "subadmin" && permissions?.update)) && {
      icon: Edit,
      label: "Edit Influencer",
      onClick: (item: any) => handleEdit(item),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
  ].filter(Boolean);

  const filters = [
    {
      key: "status",
      placeholder: "All Status",
      options: [
        { label: "Active", value: "Active" },
        { label: "Inactive", value: "Inactive" },
      ],
    },
  ];

  if (loadingPermissions) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
        <p className="text-sm font-semibold text-slate-600">Loading influencer permissions...</p>
      </div>
    );
  }

  if (isLoading && influencers.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Influencers</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage affiliate influencer partnerships, commission splits, and account statuses
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-28 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <Loader2 className="w-9 h-9 animate-spin text-orange-600" />
          <p className="text-sm font-semibold text-slate-600">Loading influencers directory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Single Clean Upper Heading with Action Button ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Influencers</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage affiliate influencer partnerships, commission splits, and account statuses
            </p>
          </div>
        </div>

        {permissions?.create && (
          <Button
            onClick={handleOpenAdd}
            className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Influencer
          </Button>
        )}
      </div>

      {/* ── Influencer Dialog ── */}
      <InfluencerDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedInfluencer}
        onSubmit={handleSave}
        isSubmitting={isCreating || isUpdating}
      />

      {/* ── Common DataTable ── */}
      <DataTable
        data={influencers}
        columns={columns}
        searchPlaceholder="Search influencers..."
        searchFields={["name", "email", "mobileNumber"]}
        actions={actions}
        filters={filters}
        onRefresh={() => refetch()}
        loading={isLoading}
        itemsPerPage={10}
      />
    </div>
  );
};

export default InfluencerManagement;
