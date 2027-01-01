import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Route, Plane, Ship, Loader2 } from "lucide-react";
import DataTable, { DataTableColumn } from "@/components/table";
import StatusCell from "@/components/StatusCell";
import { useCargo } from "../hooks/useCargo";
import { CargoDialog } from "../components/CargoDialog";
import { CargoFormData } from "../types/logistics.types";

interface CargoManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const CargoManagement: React.FC<CargoManagementProps> = ({
  permissions,
  userRole,
  loadingPermissions,
}) => {
  const {
    cargo,
    countries,
    isLoading,
    refetch,
    createCargo,
    updateCargo,
    updateCargoStatusApi,
    isCreating,
    isUpdating,
  } = useCargo();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedCargo, setSelectedCargo] = useState<CargoFormData | null>(null);
  const [save, setSave] = useState(false);

  const handleEdit = (item: any) => {
    setIsEditMode(true);
    setSelectedCargo({
      id: item.id,
      country: item.country_id || item.country || item.destination_country || "",
      cargo_name: item.cargo_name || "",
      email: item.email || "",
      air_express_address: item.air_express_address || "",
      air_express_number: item.air_express_number || "",
      air_express_postal_code: item.air_express_postal_code || "",
      ship_address: item.ship_address || "",
      ship_number: item.ship_number || "",
      ship_postal_code: item.ship_postal_code || "",
    });
    setIsDialogOpen(true);
  };

  const handleOpenAdd = () => {
    setIsEditMode(false);
    setSelectedCargo(null);
    setIsDialogOpen(true);
  };

  const handleSave = async (data: CargoFormData) => {
    try {
      if (isEditMode) {
        await updateCargo(data);
      } else {
        await createCargo(data);
      }
      setIsDialogOpen(false);
    } catch {
      // Toast notifications handled by React Query hook
    }
  };

  const columns: DataTableColumn[] = [
    {
      header: "Country",
      key: "country_name",
      align: "left",
      render: (item: any) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800">
          {item.country_name || item.country || "-"}
        </span>
      ),
    },
    {
      header: "Cargo Name",
      key: "cargo_name",
      align: "left",
      render: (item: any) => (
        <div>
          <span className="font-semibold text-slate-900 block">{item.cargo_name || "-"}</span>
          {item.email && <span className="text-xs text-slate-500">{item.email}</span>}
        </div>
      ),
    },
    {
      header: "Air Express Hub",
      key: "air_express",
      align: "left",
      render: (item: any) => (
        <div className="space-y-0.5 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-slate-800">
            <Plane className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span>{item.air_express_number ? `+${item.air_express_number}` : "-"}</span>
            {item.air_express_postal_code && (
              <span className="text-slate-400">({item.air_express_postal_code})</span>
            )}
          </div>
          {item.air_express_address && (
            <p className="text-slate-500 truncate max-w-xs">{item.air_express_address}</p>
          )}
        </div>
      ),
    },
    {
      header: "Sea Freight Hub",
      key: "ship_freight",
      align: "left",
      render: (item: any) => (
        <div className="space-y-0.5 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-slate-800">
            <Ship className="w-3.5 h-3.5 text-teal-500 shrink-0" />
            <span>{item.ship_number ? `+${item.ship_number}` : "-"}</span>
            {item.ship_postal_code && (
              <span className="text-slate-400">({item.ship_postal_code})</span>
            )}
          </div>
          {item.ship_address && (
            <p className="text-slate-500 truncate max-w-xs">{item.ship_address}</p>
          )}
        </div>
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
            apiLink={updateCargoStatusApi}
          />
        </div>
      ),
    },
  ];

  const actions = [
    (userRole === "admin" ||
      (userRole === "subadmin" && permissions?.update)) && {
      icon: Edit,
      label: "Edit Cargo Route",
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
        <p className="text-sm font-semibold text-slate-600">Loading permissions...</p>
      </div>
    );
  }

  if (isLoading && cargo.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Route className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Cargo Routes</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage international air express and sea freight transit collection routes
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-28 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <Loader2 className="w-9 h-9 animate-spin text-orange-600" />
          <p className="text-sm font-semibold text-slate-600">Loading cargo routes...</p>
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
            <Route className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Cargo Routes</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage international air express and sea freight transit collection routes
            </p>
          </div>
        </div>

        {permissions?.create && (
          <Button
            onClick={handleOpenAdd}
            className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Cargo Route
          </Button>
        )}
      </div>

      {/* ── Cargo Dialog ── */}
      <CargoDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedCargo}
        countries={countries}
        onSubmit={handleSave}
        isSubmitting={isCreating || isUpdating}
      />

      {/* ── Common DataTable ── */}
      <DataTable
        data={cargo}
        columns={columns}
        searchPlaceholder="Search cargo routes..."
        searchFields={["cargo_name", "country_name", "country", "email"]}
        actions={actions}
        filters={filters}
        onRefresh={() => refetch()}
        loading={isLoading}
        itemsPerPage={10}
      />
    </div>
  );
};

export default CargoManagement;
