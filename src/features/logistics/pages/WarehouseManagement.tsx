import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Warehouse, ExternalLink, MapPin, Loader2 } from "lucide-react";
import DataTable, { DataTableColumn } from "@/components/table";
import StatusCell from "@/components/StatusCell";
import { useWarehouses } from "../hooks/useWarehouses";
import { WarehouseDialog } from "../components/WarehouseDialog";
import { WarehouseFormData } from "../types/logistics.types";

interface WarehouseManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const WarehouseManagement: React.FC<WarehouseManagementProps> = ({
  permissions,
  userRole,
  loadingPermissions,
}) => {
  const {
    warehouses,
    isLoading,
    refetch,
    createWarehouse,
    updateWarehouse,
    updateWarehouseStatusApi,
    isCreating,
    isUpdating,
  } = useWarehouses();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<WarehouseFormData | null>(null);
  const [save, setSave] = useState(false);

  const handleEdit = (item: any) => {
    setIsEditMode(true);
    setSelectedWarehouse({
      id: item.id,
      name: item.name || "",
      contact_person: item.contact_person || "",
      phone: item.phone || "",
      country: item.country || "",
      province: item.province || "",
      city: item.city || "",
      district: item.district || "",
      street: item.street || "",
      building: item.building || "",
      unit: item.unit || "",
      room: item.room || "",
      postal_code: item.postal_code || "",
      alternate_phone: item.alternate_phone || "",
      location_link: item.location_link || "",
    });
    setIsDialogOpen(true);
  };

  const handleOpenAdd = () => {
    setIsEditMode(false);
    setSelectedWarehouse(null);
    setIsDialogOpen(true);
  };

  const handleSave = async (data: WarehouseFormData) => {
    try {
      if (isEditMode) {
        await updateWarehouse(data);
      } else {
        await createWarehouse(data);
      }
      setIsDialogOpen(false);
    } catch {
      // Toast notifications handled by React Query hook
    }
  };

  const columns: DataTableColumn[] = [
    {
      header: "Warehouse Name",
      key: "name",
      align: "left",
      render: (item: any) => (
        <div>
          <span className="font-semibold text-slate-900 block">{item.name || "-"}</span>
          {item.location_link && (
            <a
              href={item.location_link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-orange-600 hover:text-orange-700 hover:underline mt-0.5"
            >
              <ExternalLink className="w-3 h-3" />
              View Map
            </a>
          )}
        </div>
      ),
    },
    {
      header: "Contact Person",
      key: "contact_person",
      align: "left",
      render: (item: any) => (
        <div>
          <span className="font-medium text-slate-800 block">{item.contact_person || "-"}</span>
          <span className="text-xs text-slate-500 font-mono">
            {item.phone ? `+${item.phone}` : "-"}
          </span>
        </div>
      ),
    },
    {
      header: "Location",
      key: "location",
      align: "left",
      render: (item: any) => (
        <div className="space-y-0.5 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-slate-800">
            <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
            <span>{[item.city, item.province, item.country].filter(Boolean).join(", ") || "-"}</span>
          </div>
          {item.street && (
            <p className="text-slate-500 truncate max-w-xs">
              {[item.building, item.street, item.district].filter(Boolean).join(" ")}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Country",
      key: "country",
      align: "left",
      render: (item: any) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800">
          {item.country || "-"}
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
            apiLink={updateWarehouseStatusApi}
          />
        </div>
      ),
    },
  ];

  const actions = [
    (userRole === "admin" ||
      (userRole === "subadmin" && permissions?.update)) && {
      icon: Edit,
      label: "Edit Warehouse",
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
        <p className="text-sm font-semibold text-slate-600">Loading warehouse permissions...</p>
      </div>
    );
  }

  if (isLoading && warehouses.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Warehouse className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Warehouses</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage international and regional fulfillment centers and storage hubs
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-28 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <Loader2 className="w-9 h-9 animate-spin text-orange-600" />
          <p className="text-sm font-semibold text-slate-600">Loading fulfillment warehouses...</p>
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
            <Warehouse className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Warehouses</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage international and regional fulfillment centers and storage hubs
            </p>
          </div>
        </div>

        {permissions?.create && (
          <Button
            onClick={handleOpenAdd}
            className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Warehouse
          </Button>
        )}
      </div>

      {/* ── Warehouse Dialog ── */}
      <WarehouseDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedWarehouse}
        onSubmit={handleSave}
        isSubmitting={isCreating || isUpdating}
      />

      {/* ── Common DataTable ── */}
      <DataTable
        data={warehouses}
        columns={columns}
        searchPlaceholder="Search warehouses..."
        searchFields={["name", "contact_person", "country", "city"]}
        actions={actions}
        filters={filters}
        onRefresh={() => refetch()}
        loading={isLoading}
        itemsPerPage={10}
      />
    </div>
  );
};

export default WarehouseManagement;
