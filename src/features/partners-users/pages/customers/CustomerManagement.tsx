import React, { useMemo } from "react";
import { Users, Eye, Mail, Phone, Smartphone, Monitor, MapPin, Calendar, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DataTable, { DataTableColumn } from "@/components/table";
import { Badge } from "@/components/ui/badge";
import { useCustomers } from "../../hooks/useCustomers";

const stringToColor = (str: string) => {
  if (!str) return "#64748b";
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const c = (hash & 0x00ffffff).toString(16).toUpperCase();
  return "#" + "00000".substring(0, 6 - c.length) + c;
};

interface CustomerManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const CustomerManagement: React.FC<CustomerManagementProps> = ({
  permissions,
  userRole,
  loadingPermissions,
}) => {
  const navigate = useNavigate();
  const {
    customers,
    totalRecords,
    isLoading,
    countries,
    loadCustomersData,
  } = useCustomers();

  const formatDate = (raw?: string | null) => {
    if (!raw) return "-";
    const normalized = raw.includes(",") ? raw.replace(", ", "T") : raw;
    const d = new Date(normalized);
    if (isNaN(d.getTime())) return raw;
    return d.toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const columns: DataTableColumn[] = [
    {
      header: "Customer",
      key: "name",
      align: "left",
      className: "min-w-[180px]",
      render: (item: any) => (
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-2xs"
            style={{ backgroundColor: stringToColor(item?.name || "Customer") }}
          >
            {item.name
              ?.trim()
              ?.split(/\s+/)
              .slice(0, 2)
              .map((w: string) => w[0])
              .join("")
              .toUpperCase() || "CU"}
          </div>
          <div className="min-w-0">
            <span
              onClick={() => navigate(`${item?.id}`)}
              className="font-semibold text-xs text-slate-900 hover:text-orange-600 cursor-pointer transition-colors block truncate max-w-[160px]"
              title={item.name || "-"}
            >
              {item.name?.trim() || "-"}
            </span>
            <span className="text-[11px] text-slate-400 font-mono">ID: #{item.id}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Contact",
      key: "contact",
      align: "left",
      className: "min-w-[180px]",
      render: (item: any) => {
        const dialCode = item.countryCode
          ? `+${String(item.countryCode).replace(/^\+/, "")}`
          : "";
        return (
          <div className="space-y-1 text-xs">
            {item.email && (
              <div className="flex items-center gap-1.5 text-slate-700">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate max-w-[180px]" title={item.email}>
                  {item.email}
                </span>
              </div>
            )}
            {item.mobileNumber && (
              <div className="flex items-center gap-1.5 text-slate-600 font-mono">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {dialCode ? `${dialCode} ` : ""}
                  {item.mobileNumber}
                </span>
              </div>
            )}
            {!item.email && !item.mobileNumber && (
              <span className="text-slate-400">-</span>
            )}
          </div>
        );
      },
    },
    {
      header: "Location",
      key: "location",
      align: "left",
      className: "min-w-[140px]",
      render: (item: any) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-700">
          <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
          <span>{[item.city, item.country].filter(Boolean).join(", ") || "-"}</span>
        </div>
      ),
    },
    {
      header: "Device",
      key: "deviceType",
      align: "center",
      className: "min-w-[130px]",
      render: (item: any) => {
        const rawDevice = (item.deviceType || item.device_type || item.platform || "").toLowerCase();
        const isIos = rawDevice === "ios";
        const isAndroid = rawDevice === "android";
        const isMobile = isIos || isAndroid || rawDevice === "mobile";

        const label = isIos
          ? "iOS"
          : isAndroid
            ? "Android"
            : isMobile
              ? "Mobile"
              : "Desktop";

        return (
          <div className="flex flex-col items-center justify-center gap-0.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold border ${
                isIos
                  ? "bg-slate-900 text-white border-slate-800"
                  : isAndroid
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                    : isMobile
                      ? "bg-blue-50 text-blue-700 border-blue-200/60"
                      : "bg-slate-50 text-slate-700 border-slate-200/60"
              }`}
            >
              {isMobile ? (
                <Smartphone className="w-3 h-3" />
              ) : (
                <Monitor className="w-3 h-3" />
              )}
              <span>{label}</span>
            </span>
            {item.deviceId && (
              <span className="text-[10px] text-slate-400 font-mono truncate max-w-[110px]">
                {item.deviceId}
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: "Status",
      key: "status",
      align: "center",
      className: "whitespace-nowrap min-w-[110px]",
      render: (item: any) => {
        const isActive = item.status?.toLowerCase() === "active" && !item.is_deleted;
        return (
          <div className="flex flex-col items-center justify-center gap-1">
            <Badge
              variant="outline"
              className={`font-medium px-2.5 py-0.5 rounded-lg text-[11px] uppercase ${
                isActive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                  : "bg-rose-50 text-rose-700 border-rose-200/60"
              }`}
            >
              {item.is_deleted ? "Deleted" : item.status || "Active"}
            </Badge>
          </div>
        );
      },
    },
    {
      header: "Joined & Last Login",
      key: "created_at",
      align: "left",
      className: "min-w-[160px]",
      render: (item: any) => (
        <div className="space-y-0.5 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 font-medium">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{formatDate(item.created_at_datetime || item.created_at)}</span>
          </div>
          {item.lastLoginDate && (
            <p className="text-[11px] text-slate-400 pl-5">
              Last: {formatDate(item.lastLoginDate)}
            </p>
          )}
        </div>
      ),
    },
  ];

  const actions = [
    {
      icon: Eye,
      label: "View Customer Details",
      onClick: (item: any) => navigate(`${item?.id}`),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
  ];

  const filters = useMemo(() => {
    return [
      {
        key: "country",
        label: "Country",
        placeholder: "All Countries",
        options: countries.map((c) => ({ label: c, value: c })),
      },
    ];
  }, [countries]);

  if (loadingPermissions) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
        <p className="text-sm font-semibold text-slate-600">Loading customer permissions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Single Clean Upper Heading ── */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Customers</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Browse registered buyers, application access points, and activity profiles
          </p>
        </div>
      </div>

      {/* ── Common Paginated DataTable ── */}
      <DataTable
        data={customers}
        columns={columns}
        searchPlaceholder="Search customer by name, email, phone..."
        searchFields={["name", "email", "mobileNumber"]}
        actions={actions}
        filters={filters}
        loading={isLoading}
        isLoadApi={true}
        onDataLoad={loadCustomersData}
        totalRecords={totalRecords}
        searchDebounceTime={500}
        itemsPerPage={10}
      />
    </div>
  );
};

export default CustomerManagement;
