import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CalendarClock,
  Truck,
  Plane,
  Ship,
  Globe,
  SlidersHorizontal,
  RefreshCw,
  AlertCircle,
  Hash,
  Coins,
  Plus,
  Edit,
  Loader2,
} from "lucide-react";
import DataTable, { DataTableColumn } from "@/components/table";
import { DeliveryDaysManager } from "../components";
import {
  CountryDeliveryDayDetail,
  DeliveryDayDetailFormData,
} from "../types/logistics.types";
import { DeliveryDaysDialog } from "../components/DeliveryDaysDialog";
import { useDeliveryDays } from "../hooks";

interface CountryDeliveryDaysManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

// Convert 2-letter ISO code to unicode flag emoji (e.g. "IN" -> 🇮🇳, "SN" -> 🇸🇳)
function getCountryFlag(isoCode: string | null): string | null {
  if (!isoCode || isoCode.length !== 2) return null;
  try {
    const codePoints = isoCode
      .toUpperCase()
      .split("")
      .map((char) => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  } catch {
    return null;
  }
}

export const CountryDeliveryDaysManagement: React.FC<CountryDeliveryDaysManagementProps> = ({
  permissions,
  userRole,
  loadingPermissions,
}) => {
  const {
    deliveryDays,
    availableCountries,
    isLoading,
    isError,
    error,
    refetch,
    createDeliveryDay,
    updateDeliveryDay,
    isCreating,
    isUpdating,
  } = useDeliveryDays();

  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Dialog State
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] =
    useState<DeliveryDayDetailFormData | null>(null);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleOpenAdd = () => {
    setIsEditMode(false);
    setSelectedItem(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (item: CountryDeliveryDayDetail) => {
    setIsEditMode(true);
    setSelectedItem({
      id: item.id,
      country: item.country,
      country_name: item.country_name,
      express_delivery: item.express_delivery,
      air_delivery: item.air_delivery,
      ship_delivery: item.ship_delivery,
    });
    setDialogOpen(true);
  };

  const handleFormSubmit = async (formData: DeliveryDayDetailFormData) => {
    if (isEditMode) {
      await updateDeliveryDay(formData);
    } else {
      await createDeliveryDay(formData);
    }
    setDialogOpen(false);
    setSelectedItem(null);
  };

  const columns: DataTableColumn<CountryDeliveryDayDetail>[] = [
    {
      header: "Country",
      key: "country_name",
      align: "left",
      render: (item) => {
        const flag = getCountryFlag(item.country_iso_alphaTwo_key);
        return (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200/70 select-none">
              {flag ? (
                <span className="text-xl" role="img" aria-label={item.country_name}>
                  {flag}
                </span>
              ) : (
                <Globe className="w-5 h-5 text-slate-500" />
              )}
            </div>
            <div>
              <div className="font-semibold text-slate-900 text-xs flex items-center gap-1.5">
                <span>{item.country_name}</span>
                {item.country_iso_alphaTwo_key && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono font-semibold uppercase">
                    {item.country_iso_alphaTwo_key}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                <span className="font-mono text-slate-600 font-medium">
                  {item.country_calling_code}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Coins className="w-3 h-3 text-slate-400" />
                  {item.currency_code} ({item.currency_symbol})
                </span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: "Express Delivery",
      key: "express_delivery",
      align: "center",
      render: (item) => (
        <div className="flex flex-col items-center justify-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-50 border border-orange-200/70 text-orange-800 text-xs font-semibold">
            <Truck className="w-3.5 h-3.5 text-orange-600" />
            <span>{item.express_delivery} Days</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5">Express Priority</span>
        </div>
      ),
    },
    {
      header: "Air Delivery",
      key: "air_delivery",
      align: "center",
      render: (item) => (
        <div className="flex flex-col items-center justify-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 border border-blue-200/70 text-blue-800 text-xs font-semibold">
            <Plane className="w-3.5 h-3.5 text-blue-600" />
            <span>{item.air_delivery} Days</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5">Cargo Flight</span>
        </div>
      ),
    },
    {
      header: "Cargo Delivery",
      key: "ship_delivery",
      align: "center",
      render: (item) => (
        <div className="flex flex-col items-center justify-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-teal-50 border border-teal-200/70 text-teal-800 text-xs font-semibold">
            <Ship className="w-3.5 h-3.5 text-teal-600" />
            <span>{item.ship_delivery} Days</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5">Maritime Port</span>
        </div>
      ),
    },
    {
      header: "Currency",
      key: "currency_code",
      align: "center",
      render: (item) => (
        <Badge
          variant="outline"
          className="bg-slate-50 text-slate-700 border-slate-200 text-xs font-mono font-medium px-2.5 py-0.5 rounded-lg"
        >
          {item.currency_symbol} {item.currency_code}
        </Badge>
      ),
    },

  ];

  const actions = [
    (!userRole ||
      userRole === "admin" ||
      (userRole === "subadmin" && permissions?.update !== false)) && {
      icon: Edit,
      label: "Edit Delivery Schedule",
      onClick: (item: CountryDeliveryDayDetail) => handleOpenEdit(item),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
  ].filter(Boolean);

  const canCreate =
    !userRole ||
    userRole === "admin" ||
    (userRole === "subadmin" && permissions?.create !== false);

  if (loadingPermissions) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
        <p className="text-sm font-semibold text-slate-600">Loading delivery schedules...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <CalendarClock className="w-5 h-5 text-white-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Delivery Days Schedules
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Live country-specific transit day estimates alongside common global baseline
            </p>
          </div>
        </div>

        {/* Counter, Refresh Action, and Add Button */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs">
            <Globe className="w-3.5 h-3.5 text-slate-400" />
            <span>{deliveryDays.length} Configured</span>
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="h-9 px-3 rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 gap-1.5 shadow-2xs"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-slate-500 ${isRefreshing ? "animate-spin" : ""
                }`}
            />
            <span>Refresh</span>
          </Button>

          {canCreate && (
            <Button
              type="button"
              size="sm"
              onClick={handleOpenAdd}
              className="h-9 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold gap-1.5 shadow-xs transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Country Schedule</span>
            </Button>
          )}
        </div>
      </div>

      {/* ── Top Section: Common Global Delivery Days Baseline ── */}


      {/* ── Country-Specific Schedules Table ── */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Country-Specific Transit Schedules
            </h2>
            <p className="text-xs text-slate-500">
              Timeframes configured per country returned directly from the delivery day detail admin endpoint
            </p>
          </div>
        </div>

        <DataTable
          data={deliveryDays}
          columns={columns}
          actions={actions as any}
          loading={isLoading}
          searchPlaceholder="Search country by name, code, currency..."
          searchFields={[
            "country_name",
            "country_calling_code",
            "currency_code",
            "currency_symbol",
            "country_iso_alphaTwo_key",
          ]}
          onRefresh={handleRefresh}
          itemsPerPage={10}
        />
      </div>

      {/* ── Add / Edit Delivery Days Dialog ── */}
      <DeliveryDaysDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedItem}
        availableCountries={availableCountries}
        onSubmit={handleFormSubmit}
        isSubmitting={isCreating || isUpdating}
      />
    </div>
  );
};

export default CountryDeliveryDaysManagement;
