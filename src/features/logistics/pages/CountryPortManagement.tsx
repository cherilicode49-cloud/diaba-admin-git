import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SelectInput } from "@/components/form";
import DataTable, { DataTableColumn, DataTableFilter } from "@/components/table";
import { Anchor, Plus, Edit, Trash2, Loader2 } from "lucide-react";
import { useCountries } from "../hooks/useCountries";
import { useCountryPorts } from "../hooks/useCountryPorts";
import { CountryPortDialog } from "../components/CountryPortDialog";
import { CountryPortFormData, CountryPortItem } from "../types/logistics.types";

interface CountryPortManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const CountryPortManagement: React.FC<CountryPortManagementProps> = ({
  permissions,
  userRole,
  loadingPermissions,
}) => {
  const [selectedCountryId, setSelectedCountryId] = useState<string>("");
  const { countries } = useCountries();
  const {
    ports,
    isLoading,
    refetch,
    addPort,
    updatePort,
    deletePort,
    isAdding,
    isUpdating,
  } = useCountryPorts({
    country_id: selectedCountryId || undefined,
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedPort, setSelectedPort] = useState<CountryPortItem | null>(null);

  const handleOpenAdd = () => {
    setSelectedPort(null);
    setIsEditMode(false);
    setIsDialogOpen(true);
  };

  const handleEdit = (item: CountryPortItem) => {
    setSelectedPort(item);
    setIsEditMode(true);
    setIsDialogOpen(true);
  };

  const handleDelete = async (item: CountryPortItem) => {
    if (!window.confirm(`Delete port "${item.port_name}"?`)) return;
    await deletePort(item.id);
  };

  const handleSave = async (data: CountryPortFormData) => {
    if (isEditMode) {
      await updatePort(data);
    } else {
      await addPort(data);
    }
  };

  const countryNameById = useMemo(() => {
    const map = new Map<string, string>();
    (countries || []).forEach((c) => {
      map.set(String(c.id), c.country_name);
    });
    return map;
  }, [countries]);

  const columns: DataTableColumn<CountryPortItem>[] = [
    {
      key: "port_name",
      header: "Port Name",
      render: (item) => (
        <div className="flex flex-col">
          <span className="font-semibold text-slate-900 text-sm">
            {item.port_name}
          </span>
          {item.port_name_french && (
            <span className="text-xs text-slate-400">
              {item.port_name_french}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "port_code",
      header: "Port Code",
      render: (item) => (
        <span className="font-mono text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-1 rounded-md">
          {item.port_code || "-"}
        </span>
      ),
    },
    {
      key: "country_name",
      header: "Country",
      render: (item) => (
        <span className="text-sm font-medium text-slate-700">
          {item.country_name ||
            countryNameById.get(String(item.country_id ?? item.country ?? "")) ||
            "-"}
        </span>
      ),
    },
    {
      key: "city",
      header: "City",
      render: (item) => (
        <span className="text-sm text-slate-600">{item.city || "-"}</span>
      ),
    },
    {
      key: "is_default",
      header: "Default",
      render: (item) =>
        item.is_default ? (
          <Badge className="bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-50">
            Default
          </Badge>
        ) : (
          <span className="text-xs text-slate-400">-</span>
        ),
    },
    {
      key: "status",
      header: "Status",
      render: (item) => (
        <Badge
          className={
            item.status === "Active"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50"
              : "bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-100"
          }
        >
          {item.status || "Active"}
        </Badge>
      ),
    },
  ];

  const canUpdate = userRole === "admin" || (userRole === "subadmin" && permissions?.update);
  const canDelete = userRole === "admin" || (userRole === "subadmin" && permissions?.delete);
  const canCreate = userRole === "admin" || permissions?.create !== false;

  const actions = [
    canUpdate && {
      icon: Edit,
      label: "Edit Port",
      onClick: (item: CountryPortItem) => handleEdit(item),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-blue-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
    canDelete && {
      icon: Trash2,
      label: "Delete Port",
      onClick: (item: CountryPortItem) => handleDelete(item),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-red-700 hover:text-red-600 hover:bg-rose-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
  ].filter(Boolean);

  const filters: DataTableFilter[] = useMemo(
    () => [
      {
        key: "status",
        label: "Status",
        type: "select",
        options: [
          { label: "Active", value: "Active" },
          { label: "Inactive", value: "Inactive" },
        ],
      },
    ],
    []
  );

  if (loadingPermissions) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
        <p className="text-sm font-semibold text-slate-600">
          Loading port permissions...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Anchor className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Country Ports
            </h1>
            <p className="text-xs text-slate-500">
              Manage shipping ports per country, port codes, and default destinations
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-56">
            <SelectInput
              value={selectedCountryId}
              onChange={(val) => setSelectedCountryId(val)}
              options={[
                { label: "All Countries", value: "" },
                ...(countries || []).map((c) => ({
                  label: c.country_name,
                  value: String(c.id),
                })),
              ]}
              searchable
              searchPlaceholder="Search country..."
              placeholder="Filter by country"
              triggerClassName="h-10 rounded-xl text-xs px-3"
            />
          </div>

          {canCreate && (
            <Button
              onClick={handleOpenAdd}
              className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add Port
            </Button>
          )}
        </div>
      </div>

      <CountryPortDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedPort}
        countries={countries}
        onSubmit={handleSave}
        isSubmitting={isAdding || isUpdating}
      />

      <DataTable
        data={ports}
        columns={columns}
        searchPlaceholder="Search ports by name, code, or city..."
        searchFields={["port_name", "port_name_french", "port_code", "city", "country_name"]}
        actions={actions}
        filters={filters}
        onRefresh={() => refetch()}
        loading={isLoading}
        itemsPerPage={10}
      />
    </div>
  );
};

export default CountryPortManagement;
