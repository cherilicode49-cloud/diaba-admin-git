import React, { useEffect, useCallback } from "react";
import { useContainerRequests } from "../hooks/useContainerRequests";
import { DataTable, DataTableColumn } from "@/components/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Ship,
  Plane,
  Truck,
  Clock,
  MapPin,
  ArrowRight,
  Package,
  AlertTriangle,
  Flame,
  Zap,
  Droplets,
  Tag,
} from "lucide-react";
import { ContainerRequestItem } from "../types";

interface ContainerRequestTableProps {
  permissions?: any;
}

export const ContainerRequestTable: React.FC<ContainerRequestTableProps> = ({
  permissions,
}) => {
  const {
    requests,
    totalCount,
    loading,
    fetchContainerRequests,
    updateContainerStatus,
  } = useContainerRequests();

  const handleDataLoad = useCallback(
    (params: {
      page_number?: number;
      row_data?: number;
      search_key?: string;
      page?: number;
      limit?: number;
      search?: string;
    }) => {
      fetchContainerRequests({
        page_number: params.page_number || params.page || 1,
        row_data: params.row_data || params.limit || 10,
        search_key: params.search_key || params.search || "",
      });
    },
    [fetchContainerRequests]
  );

  const getStatusColor = (status: string) => {
    const s = String(status || "").toLowerCase();
    if (s === "accepted" || s === "approved" || s === "completed") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (s === "pending") {
      return "bg-amber-50 text-amber-700 border-amber-200";
    }
    if (s === "closed" || s === "rejected" || s === "failed") {
      return "bg-slate-100 text-slate-700 border-slate-200";
    }
    return "bg-blue-50 text-blue-700 border-blue-200";
  };

  const columns: DataTableColumn<ContainerRequestItem>[] = [
    {
      key: "id",
      header: "Request",
      className: "whitespace-nowrap min-w-[150px]",
      render: (item: ContainerRequestItem) => {
        const date = item.created_at ? new Date(item.created_at) : null;
        const formattedDate =
          date && !isNaN(date.getTime())
            ? date.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
            : "—";
        const timePart =
          date && !isNaN(date.getTime())
            ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "";

        return (
          <div className="flex flex-col space-y-1">
            <span className="font-mono text-xs font-bold text-blue-700">
              #REQ-{item.id}
            </span>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>
                {formattedDate} {timePart && `• ${timePart}`}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "customer_name",
      header: "Customer",
      className: "min-w-[180px]",
      render: (item: ContainerRequestItem) => {
        const name = item.customer_name?.trim() || item.user_name || "Customer";
        const phone = item.mobileNumber || item.user_mobile;
        const countryCode = item.countryCode || "";
        const fullPhone = phone ? `${countryCode} ${phone}`.trim() : null;
        const email = item.email || item.user_email || "";

        return (
          <div className="flex flex-col space-y-0.5">
            <span className="font-bold text-xs text-slate-900 truncate max-w-[180px]" title={name}>
              {name}
            </span>
            {fullPhone ? (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                <span>{fullPhone}</span>
                <a
                  href={`https://wa.me/${countryCode.replace("+", "")}${phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="WhatsApp"
                  className="inline-flex text-emerald-600 hover:text-emerald-700 transition-colors"
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.121 1.532 5.859L.057 23.625a.75.75 0 0 0 .921.898l5.934-1.557A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.695 9.695 0 0 1-4.92-1.336l-.353-.209-3.658.959.976-3.567-.228-.366A9.694 9.694 0 0 1 2.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z" />
                  </svg>
                </a>
              </div>
            ) : (
              <span className="text-[11px] text-slate-500 truncate max-w-[180px]" title={email}>
                {email || "—"}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "shipping_route",
      header: "Route & Transport",
      className: "whitespace-nowrap min-w-[180px]",
      render: (item: ContainerRequestItem) => {
        const mode = String(item.transport_type || "").toLowerCase();
        const fromCity = item.departure_city || "China-Guangzhou";
        const toCountry = item.destination_country_name || "Senegal";

        return (
          <div className="flex flex-col space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
              {mode.includes("air") ? (
                <Plane className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
              ) : (
                <Ship className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
              )}
              <span className="capitalize">{mode || "Sea"} Freight</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-medium">
              <span className="truncate max-w-[120px]" title={fromCity}>
                {fromCity}
              </span>
              <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <span className="truncate max-w-[90px] font-semibold text-slate-900" title={toCountry}>
                {toCountry}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "product_type",
      header: "Cargo & Categories",
      className: "min-w-[200px]",
      render: (item: ContainerRequestItem) => {
        const categories = item.product_type || [];
        const hasCategories = Array.isArray(categories) && categories.length > 0;

        return (
          <div className="flex flex-col space-y-1.5">
            {hasCategories ? (
              <div className="flex items-center gap-1.5 flex-wrap">
                {categories.slice(0, 2).map((cat: any, idx: number) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200"
                    title={cat.category || cat.category_french}
                  >
                    <Package className="w-3 h-3 text-slate-400" />
                    <span className="truncate max-w-[120px]">
                      {cat.category_french || cat.category || "Item"}
                    </span>
                  </span>
                ))}
                {categories.length > 2 && (
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                    +{categories.length - 2}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-xs text-slate-400 italic">No categories specified</span>
            )}

            {/* Special Cargo Tags */}
            <div className="flex items-center gap-1 flex-wrap">
              {item.is_fragile && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  Fragile
                </span>
              )}
              {item.is_battery && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-yellow-50 text-yellow-800 border border-yellow-200">
                  <Zap className="w-2.5 h-2.5" />
                  Battery
                </span>
              )}
              {item.is_flammable && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                  <Flame className="w-2.5 h-2.5" />
                  Flammable
                </span>
              )}
              {item.is_liquid && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  <Droplets className="w-2.5 h-2.5" />
                  Liquid
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: "quantity_cbm",
      header: "Volume & Weight",
      className: "whitespace-nowrap min-w-[150px]",
      render: (item: ContainerRequestItem) => {
        const cbm = item.quantity_cbm ?? "-";
        const kg = item.weight_kg ?? "-";
        const mark = item.customer_shipping_mark;

        return (
          <div className="flex flex-col space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <span>{cbm} CBM</span>
              <span className="text-slate-300">•</span>
              <span>{kg} KG</span>
            </div>
            {mark && (
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Mark:</span>
                <span className="font-mono text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded">
                  {mark}
                </span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      align: "center",
      className: "whitespace-nowrap min-w-[140px]",
      headerClassName: "text-center",
      render: (item: ContainerRequestItem) => {
        const rawStatus = item.status || item.container_status || "Pending";
        const normalized =
          rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase();

        return (
          <div onClick={(e) => e.stopPropagation()} className="flex justify-center">
            <Select
              value={normalized}
              onValueChange={(val) => updateContainerStatus(item.id, val)}
            >
              <SelectTrigger
                className={`h-7 px-2.5 text-xs font-semibold rounded-full border shadow-2xs ${getStatusColor(
                  normalized
                )}`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Accepted">Accepted</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <DataTable
        data={requests}
        columns={columns}
        title="Container Requests"
        subtitle="Manage shipping container allocations and client freight requests"
        searchPlaceholder="Search customer, mark, departure, destination..."
        searchFields={[
          "customer_name",
          "email",
          "mobileNumber",
          "customer_shipping_mark",
          "departure_city",
          "destination_country_name",
        ]}
        filters={[]}
        onRefresh={() => fetchContainerRequests()}
        onDataLoad={handleDataLoad}
        loading={loading}
        isLoadApi={true}
        totalRecords={totalCount}
        emptyMessage="No container requests found"
      />
    </div>
  );
};

export default ContainerRequestTable;
