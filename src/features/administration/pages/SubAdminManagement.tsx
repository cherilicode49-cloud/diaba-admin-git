import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Edit,
  Trash2,
  Mail,
  KeyRound,
  ShieldCheck,
  UserRoundCog,
  RefreshCw,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, DataTableColumn, DataTableAction } from "@/components/table";
import StatusCell from "@/components/StatusCell";
import { StatCard, StatGrid } from "@/components/common";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSubAdmins } from "../hooks";
import { SubAdminDialog } from "../components";
import { SubAdmin, SubAdminFormData } from "../types";

export const SubAdminManagement: React.FC<any> = ({ permissions }) => {
  const navigate = useNavigate();
  const {
    subAdmins,
    loading,
    submitting,
    resendingId,
    refreshSubAdmins,
    saveSubAdmin,
    deleteSubAdmin,
    resendCredentials,
    subAdminStatusUpdateApi,
  } = useSubAdmins();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSubAdmin, setSelectedSubAdmin] = useState<SubAdmin | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | number | null>(null);
  const [resendTarget, setResendTarget] = useState<SubAdmin | null>(null);

  // Top KPI Stats
  const stats = useMemo(() => {
    const total = subAdmins.length;
    const active = subAdmins.filter((s) => s.status === "Active" || s.status === "active").length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [subAdmins]);

  const handleCreate = () => {
    setSelectedSubAdmin(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (item: SubAdmin) => {
    setSelectedSubAdmin(item);
    setIsDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirmId) {
      await deleteSubAdmin(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  const columns: DataTableColumn<SubAdmin>[] = [
    {
      key: "name",
      header: "Sub-Admin",
      render: (item: SubAdmin) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs">
            {item.name ? item.name.charAt(0).toUpperCase() : "A"}
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-slate-900 text-sm">{item.name}</span>
            <span className="text-xs text-slate-400">ID: {item.id}</span>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      header: "Contact Info",
      render: (item: SubAdmin) => (
        <div className="flex flex-col gap-0.5 text-xs text-slate-600">
          <span className="flex items-center gap-1.5 font-medium text-slate-900">
            <Mail className="w-3.5 h-3.5 text-slate-400" />
            {item.email}
          </span>
          {item.mobileNumber && (
            <span className="flex items-center gap-1.5 text-slate-500">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              {item.countryCode ? `+${item.countryCode} ` : ""}
              {item.mobileNumber}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "permissions_link",
      header: "Access Rights",
      render: (item: SubAdmin) => (
        <button
          type="button"
          onClick={() => navigate(`/dashboard/admin/subadmin/permissions/${item.id}`)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors border border-indigo-200/80 shadow-2xs"
        >
          <KeyRound className="w-3.5 h-3.5" />
          Configure Rights
        </button>
      ),
    },
    {
      key: "credentials",
      header: "Credentials",
      render: (item: SubAdmin) => {
        const isResending = resendingId === item.id;
        return (
          <button
            type="button"
            onClick={() => setResendTarget(item)}
            disabled={isResending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors border border-slate-200 disabled:opacity-50"
            title="Email login credentials to sub-admin"
          >
            {isResending ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-500" />
            ) : (
              <Mail className="w-3.5 h-3.5 text-slate-500" />
            )}
            Resend Email
          </button>
        );
      },
    },
    {
      key: "status",
      header: "Account Status",
      render: (item: SubAdmin) => (
        <StatusCell
          item={item}
          setSave={() => refreshSubAdmins()}
          permissions={permissions?.update !== false}
          save={false}
          apiLink={subAdminStatusUpdateApi}
        />
      ),
    },
  ];

  const actions: DataTableAction<SubAdmin>[] = [
    {
      icon: Edit,
      label: "Edit Profile",
      onClick: (item: SubAdmin) => handleEdit(item),
      variant: "ghost",
    },
    {
      icon: Trash2,
      label: "Delete Sub-Admin",
      onClick: (item: SubAdmin) => setDeleteConfirmId(item.id),
      variant: "ghost",
      className: "text-red-600 hover:text-red-700 hover:bg-red-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Stats Grid */}
      <StatGrid columns={3}>
        <StatCard
          title="Total Sub-Admins"
          value={stats.total}
          subtext="Configured administrative accounts"
          icon={UserRoundCog}
          color="indigo"
        />
        <StatCard
          title="Active Privileges"
          value={stats.active}
          subtext="Admins with active portal access"
          icon={ShieldCheck}
          color="emerald"
        />
        <StatCard
          title="Suspended Accounts"
          value={stats.inactive}
          subtext="Deactivated administrative staff"
          icon={UserRoundCog}
          color="amber"
        />
      </StatGrid>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Sub-Admins Directory</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage operational staff accounts, module-level rights, and access credentials
            </p>
          </div>
          {permissions?.create !== false && (
            <Button
              onClick={handleCreate}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-4 py-2 shadow-xs flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Sub-Admin
            </Button>
          )}
        </div>

        <DataTable
          data={subAdmins}
          columns={columns}
          searchPlaceholder="Search sub-admin by name or email..."
          searchFields={["name", "email", "mobileNumber"]}
          filters={[]}
          actions={actions}
          onRefresh={refreshSubAdmins}
          loading={loading}
          isLoadApi={false}
          emptyMessage="No sub-admins found"
        />
      </div>

      {/* Add / Edit Dialog */}
      <SubAdminDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        subAdmin={selectedSubAdmin}
        onSubmit={saveSubAdmin}
        loading={submitting}
      />

      {/* Delete Confirmation Modal */}
      <Dialog
        open={Boolean(deleteConfirmId)}
        onOpenChange={(open) => !open && setDeleteConfirmId(null)}
      >
        <DialogContent className="max-w-md rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900">
              Confirm Sub-Admin Deletion
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            Are you sure you want to delete this sub-admin account? This will revoke all their dashboard access and permissions immediately.
          </p>
          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmId(null)}
              className="rounded-xl border-slate-200"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              className="rounded-xl"
            >
              Delete Account
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resend Credentials Confirmation Dialog */}
      <Dialog open={Boolean(resendTarget)} onOpenChange={(open) => !open && setResendTarget(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900">
              Resend Sub-Admin Credentials
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            Are you sure you want to resend login credentials to{" "}
            <span className="font-semibold text-slate-800">
              {resendTarget?.name || "this sub-admin"}
            </span>
            {resendTarget?.email ? ` (${resendTarget.email})` : ""}?
          </p>
          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setResendTarget(null)}
              className="rounded-xl border-slate-200"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (resendTarget) {
                  resendCredentials(resendTarget.id);
                  setResendTarget(null);
                }
              }}
              className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
            >
              Yes, Resend
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SubAdminManagement;
