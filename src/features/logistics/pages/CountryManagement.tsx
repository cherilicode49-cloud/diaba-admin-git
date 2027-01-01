import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Globe, Calculator, Building2, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DataTable, { DataTableColumn, DataTableFilter } from "@/components/table";
import { Badge } from "@/components/ui/badge";
import { useCountries } from "../hooks/useCountries";
import { CountryDialog } from "../components/CountryDialog";
import { CountryFormData } from "../types/logistics.types";

interface CountryManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const CountryManagement: React.FC<CountryManagementProps> = ({
  permissions,
  userRole,
  loadingPermissions,
}) => {
  const navigate = useNavigate();
  const {
    countries,
    isLoading,
    refetch,
    createCountry,
    updateCountry,
    isCreating,
    isUpdating,
  } = useCountries();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<any>(null);

  const handleEdit = (item: any) => {
    setIsEditMode(true);
    setSelectedCountry(item);
    setIsDialogOpen(true);
  };

  const handleOpenAdd = () => {
    setIsEditMode(false);
    setSelectedCountry(null);
    setIsDialogOpen(true);
  };

  const handleSave = async (data: CountryFormData) => {
    try {
      if (isEditMode) {
        await updateCountry(data);
      } else {
        await createCountry(data);
      }
      setIsDialogOpen(false);
    } catch {
      // Toast notifications handled by React Query hook
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-emerald-50 text-emerald-700 border-emerald-200/60";
      case "Inactive":
        return "bg-rose-50 text-rose-700 border-rose-200/60";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200/60";
    }
  };

  const columns: DataTableColumn[] = [
    {
      header: "Country Name",
      key: "country_name",
      align: "left",
      render: (item: any) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 font-bold text-xs flex items-center justify-center border border-orange-100 uppercase">
            {item.country_iso_alphaTwo_key || item.country_name?.substring(0, 2) || "GL"}
          </div>
          <div>
            <span className="font-semibold text-slate-900 block">{item.country_name || "-"}</span>
            <span className="text-xs text-slate-400 font-mono">
              {item.country_calling_code || "-"}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: "Currency",
      key: "currency_code",
      align: "left",
      render: (item: any) => (
        <div className="space-y-0.5">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
            {item.currency_code || "-"}
          </span>
          <span className="text-xs text-slate-500 font-medium block">
            Symbol: {item.currency_symbol || "-"}
          </span>
        </div>
      ),
    },
    {
      header: "Bank Settlement",
      key: "bank_detail",
      align: "left",
      render: (item: any) => {
        const bank = item.bank_detail;
        if (!bank || (!bank.bank_name && !bank.account_number)) {
          return <span className="text-xs text-slate-400 italic">No bank configured</span>;
        }
        return (
          <div className="text-xs space-y-0.5 max-w-xs">
            <div className="flex items-center gap-1 font-medium text-slate-800">
              <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>{bank.bank_name || "-"}</span>
            </div>
            {bank.account_number && (
              <span className="text-slate-500 font-mono block truncate">
                Acc: {bank.account_number}
              </span>
            )}
            {bank.holder_name && (
              <span className="text-slate-400 block truncate">({bank.holder_name})</span>
            )}
          </div>
        );
      },
    },
    {
      header: "COD Limit",
      key: "cash_limit",
      align: "left",
      render: (item: any) => (
        <span className="text-xs font-medium text-slate-700">
          {item.cash_limit ? `${Number(item.cash_limit).toLocaleString()} ${item.currency_symbol || ""}` : "No Limit"}
        </span>
      ),
    },
    {
      header: "Status",
      key: "status",
      align: "center",
      width: "110px",
      render: (item: any) => (
        <div className="flex items-center justify-center">
          <Badge
            variant="outline"
            className={`font-medium px-2.5 py-0.5 rounded-lg text-xs ${getStatusColor(item.status)}`}
          >
            {item.status || "Active"}
          </Badge>
        </div>
      ),
    },
  ];

  const actions = [
    (userRole === "admin" ||
      (userRole === "subadmin" && permissions?.update)) && {
      icon: Edit,
      label: "Edit Country",
      onClick: (item: any) => handleEdit(item),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
  ].filter(Boolean);

  const filters: DataTableFilter[] = useMemo(() => {
    return [
      {
        key: "status",
        label: "Status",
        type: "select",
        options: [
          { label: "Active", value: "Active" },
          { label: "Inactive", value: "Inactive" },
        ],
      },
    ];
  }, []);

  if (loadingPermissions) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
        <p className="text-sm font-semibold text-slate-600">Loading country permissions...</p>
      </div>
    );
  }

  if (isLoading && countries.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Supported Countries</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage international service regions, currencies, and official bank collection details
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-28 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <Loader2 className="w-9 h-9 animate-spin text-orange-600" />
          <p className="text-sm font-semibold text-slate-600">Loading supported countries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Single Clean Upper Heading with Action Buttons ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Supported Countries</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage international service regions, currencies, and official bank collection details
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => navigate("/dashboard/admin/country/shipping")}
            className="rounded-xl border-slate-200 hover:bg-slate-50 shadow-2xs text-slate-700"
          >
            <Calculator className="w-4 h-4 mr-1.5 text-orange-600" />
            Shipping Rates
          </Button>

          {permissions?.create && (
            <Button
              onClick={handleOpenAdd}
              className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add Country
            </Button>
          )}
        </div>
      </div>

      {/* ── Country Dialog ── */}
      <CountryDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedCountry}
        onSubmit={handleSave}
        isSubmitting={isCreating || isUpdating}
      />

      {/* ── Common DataTable ── */}
      <DataTable
        data={countries}
        columns={columns}
        searchPlaceholder="Search countries..."
        searchFields={["country_name", "currency_code", "country_calling_code"]}
        actions={actions}
        filters={filters}
        onRefresh={() => refetch()}
        loading={isLoading}
        itemsPerPage={10}
      />
    </div>
  );
};

export default CountryManagement;
