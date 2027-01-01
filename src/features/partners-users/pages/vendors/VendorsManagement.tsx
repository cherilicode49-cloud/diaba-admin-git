import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Store,
  Eye,
  Mail,
  MapPin,
  CheckCircle,
  XCircle,
  Loader2,
  ShieldCheck,
  Plus,
  Clock,
  ShieldAlert,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import DataTable, { DataTableColumn } from "@/components/table";
import { Badge } from "@/components/ui/badge";
import { useVendors } from "../../hooks/useVendors";
import { VendorApprovalModal } from "../../components/VendorApprovalModal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface VendorsManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
  vendors?: any[];
  products?: any[];
  onApproveVendor?: (vendorId: string) => void;
  onRejectVendor?: (vendorId: string) => void;
  onViewVendorDetails?: (vendor: any) => void;
}

export const VendorsManagement: React.FC<VendorsManagementProps> = ({
  permissions,
  userRole,
  loadingPermissions,
}) => {
  const navigate = useNavigate();
  const {
    vendors,
    totalRecords,
    isLoading,
    loadVendorsData,
    resendCredentials,
    approveRejectVendor,
    isProcessingStatus,
  } = useVendors();

  const [resendingId, setResendingId] = useState<number | string | null>(null);
  const [resendTarget, setResendTarget] = useState<any>(null);
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [actionType, setActionType] = useState<"approved" | "rejected" | null>(null);

  const handleResend = (item: any) => {
    setResendTarget(item);
  };

  const handleConfirmResend = async () => {
    if (!resendTarget) return;
    const target = resendTarget;
    setResendTarget(null);
    setResendingId(target.id);
    try {
      await resendCredentials({ id: target.id, email: target.email });
    } finally {
      setResendingId(null);
    }
  };

  const handleOpenApproval = (item: any, type: "approved" | "rejected") => {
    setSelectedVendor(item);
    setActionType(type);
    setApprovalModalOpen(true);
  };

  const handleConfirmApproval = async (reason?: string) => {
    if (!selectedVendor || !actionType) return;
    try {
      await approveRejectVendor({
        id: selectedVendor.id,
        status: actionType,
        reason,
      });
      setApprovalModalOpen(false);
    } catch {
      // Toast notifications handled by React Query hook
    }
  };

  const getStatusColor = (status: string) => {
    const s = status?.toLowerCase();
    switch (s) {
      case "active":
      case "approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-200/60";
      case "rejected":
        return "bg-rose-50 text-rose-700 border-rose-200/60";
      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200/60";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200/60";
    }
  };

  const getVerificationBadge = (isVerify?: string) => {
    const v = isVerify?.toLowerCase();
    if (v === "approved" || v === "verified") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Verified</span>
        </span>
      );
    }
    if (v === "rejected") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80">
          <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
          <span>Rejected</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/80">
        <Clock className="w-3.5 h-3.5 text-amber-600" />
        <span>Pending</span>
      </span>
    );
  };

  const columns: DataTableColumn[] = [
    {
      header: "Vendor & Store",
      key: "company_name",
      align: "left",
      className: "min-w-[210px]",
      render: (item: any) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center border border-orange-200 uppercase shrink-0">
            {item.company_name?.charAt(0) || item.vendor_name?.charAt(0) || "V"}
          </div>
          <div className="min-w-0">
            <span
              onClick={() => navigate(`${item?.id}`)}
              className="font-semibold text-xs text-slate-900 hover:text-orange-600 cursor-pointer transition-colors block truncate max-w-[180px]"
              title={item.company_name || "-"}
            >
              {item.company_name || "-"}
            </span>
            <span className="text-[11px] text-slate-500 block truncate max-w-[180px]">
              {item.vendor_name || "Merchant"}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: "Contact Info",
      key: "contact",
      align: "left",
      className: "min-w-[180px]",
      render: (item: any) => (
        <div className="space-y-0.5 text-xs">
          <span className="font-medium text-slate-800 block truncate max-w-[190px]" title={item.email || ""}>
            {item.email || "-"}
          </span>
          <span className="text-[11px] text-slate-500 font-mono block">
            {item.phone_number ? `+${String(item.phone_number).replace(/^\+/, "")}` : "-"}
          </span>
        </div>
      ),
    },
    {
      header: "Category",
      key: "category_name",
      align: "left",
      className: "min-w-[150px]",
      render: (item: any) => (
        <div className="flex flex-col text-xs leading-snug">
          <span className="font-semibold text-slate-800">
            {item.category_name || "General"}
          </span>
          {item.subcategory_name && (
            <span className="text-[11px] text-slate-400 mt-0.5">
              {item.subcategory_name}
            </span>
          )}
        </div>
      ),
    },
    {
      header: "Location",
      key: "location",
      align: "left",
      className: "min-w-[180px]",
      render: (item: any) => {
        const cityCountry = [item.city, item.country].filter(Boolean).join(", ");
        return (
          <div className="space-y-0.5 max-w-[200px]">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800">
              <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
              <span className="truncate">{cityCountry || "-"}</span>
            </div>
            {item.office_address && (
              <p
                className="text-[11px] text-slate-400 truncate pl-5"
                title={item.office_address}
              >
                {item.office_address}
              </p>
            )}
          </div>
        );
      },
    },
    {
      header: "Verification",
      key: "is_verify",
      align: "center",
      className: "whitespace-nowrap min-w-[120px]",
      render: (item: any) => (
        <div className="flex items-center justify-center">
          {getVerificationBadge(item.is_verify)}
        </div>
      ),
    },
    {
      header: "Status",
      key: "status",
      align: "center",
      className: "whitespace-nowrap min-w-[100px]",
      render: (item: any) => (
        <div className="flex items-center justify-center">
          <Badge
            variant="outline"
            className={`font-medium px-2.5 py-0.5 rounded-lg text-xs uppercase ${getStatusColor(
              item.status
            )}`}
          >
            {item.status || "Active"}
          </Badge>
        </div>
      ),
    },
  ];

  const actions = [
    {
      icon: Eye,
      label: "View Vendor Profile",
      onClick: (item: any) => navigate(`${item?.id}`),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
    {
      icon: Mail,
      label: "Resend Credentials",
      onClick: (item: any) => handleResend(item),
      disabled: (item: any) => resendingId === item?.id,
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-slate-700 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
    (userRole === "admin" ||
      (userRole === "subadmin" && permissions?.update)) && {
      icon: CheckCircle,
      label: "Approve Vendor",
      onClick: (item: any) => handleOpenApproval(item, "approved"),
      disabled: (item: any) =>
        ["approved", "verified"].includes(
          String(item?.is_verify || "").toLowerCase()
        ),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors border border-emerald-200/80 shadow-2xs",
    },
    (userRole === "admin" ||
      (userRole === "subadmin" && permissions?.update)) && {
      icon: XCircle,
      label: "Reject Vendor",
      onClick: (item: any) => handleOpenApproval(item, "rejected"),
      disabled: (item: any) =>
        String(item?.is_verify || "").toLowerCase() === "rejected",
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors border border-rose-200/80 shadow-2xs",
    },
  ].filter(Boolean);

  const filters = [
    {
      key: "status",
      label: "Status",
      placeholder: "All Status",
      options: [
        { label: "Approved / Active", value: "approved" },
        { label: "Pending Verification", value: "pending" },
        { label: "Rejected", value: "rejected" },
      ],
    },
  ];

  if (loadingPermissions) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
        <p className="text-sm font-semibold text-slate-600">Loading vendor permissions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Single Clean Upper Heading ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Vendors</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage merchants, review registration applications, and monitor seller performance
            </p>
          </div>
        </div>

        {(userRole === "admin" || permissions?.create !== false) && (
          <Button
            onClick={() =>
              navigate(`/dashboard/${userRole === "subadmin" ? "subadmin" : "admin"}/vendor/create`)
            }
            className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Vendor</span>
          </Button>
        )}
      </div>

      {/* ── Vendor Approval / Rejection Modal ── */}
      <VendorApprovalModal
        open={approvalModalOpen}
        onOpenChange={setApprovalModalOpen}
        vendor={selectedVendor}
        actionType={actionType}
        onConfirm={handleConfirmApproval}
        isProcessing={isProcessingStatus}
      />

      {/* ── Common Paginated DataTable ── */}
      <DataTable
        data={vendors}
        columns={columns}
        searchPlaceholder="Search vendor by store name, merchant, email..."
        searchFields={["company_name", "vendor_name", "email", "phone_number"]}
        actions={actions}
        filters={filters}
        loading={isLoading}
        isLoadApi={true}
        onDataLoad={loadVendorsData}
        totalRecords={totalRecords}
        searchDebounceTime={500}
        itemsPerPage={10}
      />

      <Dialog open={Boolean(resendTarget)} onOpenChange={(open) => !open && setResendTarget(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Resend Vendor Credentials</DialogTitle>
            <DialogDescription>
              Are you sure you want to resend login credentials to{" "}
              <span className="font-semibold text-slate-800">
                {resendTarget?.company_name || resendTarget?.vendor_name || "this vendor"}
              </span>
              {resendTarget?.email ? ` (${resendTarget.email})` : ""}?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setResendTarget(null)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmResend} className="bg-blue-600 hover:bg-blue-700 text-white">
              Yes, Resend
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VendorsManagement;
