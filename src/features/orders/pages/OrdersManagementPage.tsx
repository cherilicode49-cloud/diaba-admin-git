import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate, useSearchParams, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { bindActionCreators } from "redux";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import {
  Eye,
  Trash2,
  Download,
  Plane,
  Ship,
  Truck,
  Loader2,
  CheckCircle,
  Clock,
  Package,
  XCircle,
  AlertTriangle,
} from "lucide-react";

import { DataTable, DataTableColumn, DataTableAction, DataTableFilter } from "@/components/table";
import { OrderTabsNav } from "../components/OrderTabsNav";
import { ContainerRequestTable } from "../components/ContainerRequestTable";
import { OrderItem, OrderStatusKey } from "../types";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import * as Action from "@/store/action/order";
import * as BiaAction from "@/store/action/transaction";
import { API_PATH } from "@/store/api";

const resolveTabKey = (val?: string | null): OrderStatusKey => {
  if (!val) return "Confirm";
  const lower = val.toLowerCase().replace(/[-_\s]/g, "");
  if (lower === "confirm") return "Confirm";
  if (lower === "pending") return "pending";
  if (lower === "inprogress") return "In Progress";
  if (lower === "completed") return "Completed";
  if (lower === "failed") return "failed";
  if (lower === "inquiry") return "inquiry";
  if (lower === "containerrequest") return "container_request";
  return "Confirm";
};

const getStatusSlug = (status: OrderStatusKey): string => {
  switch (status) {
    case "Confirm":
      return "confirm";
    case "pending":
      return "pending";
    case "In Progress":
      return "in-progress";
    case "Completed":
      return "completed";
    case "failed":
      return "failed";
    case "inquiry":
      return "inquiry";
    case "container_request":
      return "container_request";
    default:
      return "confirm";
  }
};

const formatPrice = (price: any): string => {
  if (!price && price !== 0) return "0";
  const num = parseFloat(String(price).replace(/[\s\u00A0]/g, "")) || 0;
  return num.toLocaleString("en-US");
};

interface OrdersManagementPageProps {
  permissions?: any;
  userRole?: string;
  initialStatus?: string;
}

export const OrdersManagementPage: React.FC<OrdersManagementPageProps> = ({
  permissions,
  userRole,
  initialStatus,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { toast } = useToast();
  const params = useParams<{ id?: string; subtab?: string }>();

  const isSubAdmin =
    userRole === "subadmin" || window.location.pathname.includes("/subadmin");
  const baseRoute = isSubAdmin ? "/dashboard/subadmin/order" : "/dashboard/admin/order";

  // Initial tab resolution
  const resolvedInitial = resolveTabKey(initialStatus || params?.id || params?.subtab);
  const [activeTab, setActiveTab] = useState<OrderStatusKey>(resolvedInitial);

  // Sync if initialStatus prop or URL id changes
  useEffect(() => {
    const nextTab = resolveTabKey(initialStatus || params?.id || params?.subtab);
    if (nextTab && nextTab !== activeTab) {
      setActiveTab(nextTab);
    }
  }, [initialStatus, params?.id, params?.subtab, activeTab]);

  // Order actions
  const { all_order_list_admin, order_delete_admin } = useMemo(
    () => bindActionCreators(Action, dispatch),
    [dispatch]
  );
  const { cash_status_update } = useMemo(
    () => bindActionCreators(BiaAction, dispatch),
    [dispatch]
  );

  // State
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [exportLoading, setExportLoading] = useState<boolean>(false);
  const [orderToDelete, setOrderToDelete] = useState<OrderItem | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [tabCounts, setTabCounts] = useState<Partial<Record<OrderStatusKey, number>>>({});

  // Track current filters & request sequence for robust server search
  const currentFiltersRef = useRef<any>({});
  const requestSeqRef = useRef<number>(0);
  const lastRequestKeyRef = useRef<string>("");

  // Fetch orders with sequence checking for responsive search
  const loadOrders = useCallback(
    async (
      opts: {
        page_number?: number;
        row_data?: number;
        search_key?: string;
        shipping_via?: string;
        payment_type?: string;
        sort_order?: string;
        sort_by?: string;
        created_at_from?: string;
        created_at_to?: string;
        [key: string]: any;
      } = {},
      force: boolean = false
    ) => {
      if (activeTab === "container_request") return;

      currentFiltersRef.current = opts;

      const page_number = opts.page_number ?? 1;
      const row_data = opts.row_data ?? 10;
      const search_key = (opts.search_key ?? opts.search ?? "").trim();
      const shipping_via =
        opts.shipping_via && opts.shipping_via !== "all" ? opts.shipping_via : undefined;
      const payment_type =
        opts.payment_type && opts.payment_type !== "all" ? opts.payment_type : undefined;
      const sort_order =
        opts.sort_order && opts.sort_order !== "all" ? opts.sort_order : undefined;
      const sort_by = sort_order ? (opts.sort_by || "total_price") : undefined;
      const created_at_from = opts.created_at_from || undefined;
      const created_at_to = opts.created_at_to || undefined;

      const requestKey = `${activeTab}_${page_number}_${row_data}_${search_key}_${shipping_via || ""}_${payment_type || ""}_${sort_order || ""}_${created_at_from || ""}_${created_at_to || ""}`;

      if (!force && lastRequestKeyRef.current === requestKey) return;
      lastRequestKeyRef.current = requestKey;

      const currentSeq = ++requestSeqRef.current;
      setLoading(true);

      try {
        const payload: any = {
          order_status: activeTab,
          page_number,
          row_data,
          search_key: search_key, // Always explicitly sent as requested
        };
        if (shipping_via) {
          payload.shipping_via = shipping_via;
        }
        if (payment_type) {
          payload.payment_type = payment_type;
        }
        if (sort_order) {
          payload.sort_order = sort_order;
          payload.sort_by = sort_by || "total_price";
        }
        if (created_at_from) {
          payload.created_at_from = created_at_from;
        }
        if (created_at_to) {
          payload.created_at_to = created_at_to;
        }

        const res = await all_order_list_admin(payload);

        // Discard stale responses if a newer search/filter was triggered while in flight
        if (currentSeq !== requestSeqRef.current) return;

        if (res && (res.status === 200 || res.statuscode === 200)) {
          const list = res?.data?.data || res?.data || [];
          const count = res?.data?.order_count ?? res?.data?.total ?? list.length ?? 0;
          setOrders(Array.isArray(list) ? list : []);
          setTotalCount(count);

          setTabCounts((prev) => {
            if (prev[activeTab] === count) return prev;
            return {
              ...prev,
              [activeTab]: count,
            };
          });
        } else {
          setOrders([]);
          setTotalCount(0);
        }
      } catch (err: any) {
        if (currentSeq === requestSeqRef.current) {
          console.error("Failed to load orders:", err);
          setOrders([]);
          setTotalCount(0);
        }
      } finally {
        if (currentSeq === requestSeqRef.current) {
          setLoading(false);
        }
      }
    },
    [activeTab, all_order_list_admin]
  );

  // Data load handler for DataTable
  const handleDataLoad = useCallback(
    (p: any) => {
      loadOrders({
        page_number: p.page_number || p.page || 1,
        row_data: p.row_data || p.limit || 10,
        search_key: p.search_key || p.search || "",
        shipping_via: p.shipping_via,
        payment_type: p.payment_type,
        sort_order: p.sort_order,
        sort_by: p.sort_by,
        created_at_from: p.created_at_from,
        created_at_to: p.created_at_to,
      });
    },
    [loadOrders]
  );

  // Tab switch handler
  const handleTabChange = (tab: OrderStatusKey) => {
    if (tab === activeTab) return;
    lastRequestKeyRef.current = "";
    setActiveTab(tab);
    const slug = getStatusSlug(tab);
    navigate(`${baseRoute}/${slug}`, { replace: true });
  };

  // Toggle cash status for Cash On Delivery orders
  const handleToggleCashStatus = async (item: OrderItem) => {
    const isCollected =
      item.cash_status === true ||
      item.cash_status === "paid" ||
      item.cash_status === "True" ||
      item.cash_status === "PAID";
    const nextStatus = isCollected ? "False" : "True";

    try {
      const res = await cash_status_update({
        transaction: item.transaction_id || item.id,
        order: item.id,
        cash_status: nextStatus,
      });

      if (res && (res.status === 200 || res.statuscode === 200)) {
        toast({
          title: "Status Updated",
          description: "Cash status updated successfully.",
        });
        setOrders((prev) =>
          prev.map((o) =>
            o.id === item.id
              ? { ...o, cash_status: nextStatus === "True" ? "paid" : "unpaid" }
              : o
          )
        );
      } else {
        toast({
          title: "Update Failed",
          description: res?.message || "Failed to update cash status.",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to update cash status.",
        variant: "destructive",
      });
    }
  };

  // Delete Order
  const handleDeleteOrder = async () => {
    if (!orderToDelete) return;
    const orderId = orderToDelete.id;
    setIsDeleting(true);

    try {
      const res = await order_delete_admin({ order: orderId });
      if (res && (res.status === 200 || res.statuscode === 200)) {
        toast({
          title: "Order Deleted",
          description: res?.data?.message || "Order removed successfully.",
        });
        setOrders((prev) => prev.filter((o) => (o.id) !== orderId));
        setTotalCount((prev) => Math.max(0, prev - 1));
        setTabCounts((prev) => ({
          ...prev,
          [activeTab]: Math.max(0, (prev[activeTab] ?? 1) - 1),
        }));
        setOrderToDelete(null);
      } else {
        toast({
          title: "Delete Failed",
          description: res?.data?.message || "Failed to delete order.",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to delete order.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Export orders to Excel
  const handleExport = async () => {
    setExportLoading(true);
    try {
      const response = await apiClient.post(
        ENDPOINTS.ORDERS.EXPORT_LIST,
        { order_status: activeTab },
        { responseType: "blob" }
      );

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", `${activeTab.toLowerCase().replace(/\s+/g, "_")}-orders.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);

      toast({
        title: "Export Successful",
        description: "Orders export file has been downloaded.",
      });
    } catch (error: any) {
      console.error("Export error:", error);
      toast({
        title: "Export Failed",
        description: "Could not export order list. Please try again.",
        variant: "destructive",
      });
    } finally {
      setExportLoading(false);
    }
  };

  // View order handler (opens directly in a new tab)
  const handleViewOrder = (item: OrderItem) => {
    const orderId = item.id;
    const slug = getStatusSlug(activeTab);
    window.open(`${baseRoute}/${slug}/${orderId}`, "_blank");
  };

  // Define Columns
  const columns: DataTableColumn<OrderItem>[] = [
    {
      key: "created_at",
      header: "Order",
      className: "whitespace-nowrap min-w-[200px]",
      render: (item: OrderItem) => {
        const orderIdDisplay = item.order_id || (item.id ? `#${item.id}` : "—");
        const shortId = orderIdDisplay.replace(/^ord-diaba-/, "#");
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
        const firstImg = item.images?.[0];
        const moreImages = (item.images?.length || 0) - 1;

        return (
          <div className="flex items-center gap-3">
            <div
              onClick={() => handleViewOrder(item)}
              className="relative w-11 h-11 rounded-xl overflow-hidden border border-slate-200/90 bg-slate-100 flex-shrink-0 cursor-pointer shadow-2xs hover:opacity-90 transition-opacity"
              title="View Order Details"
            >
              {firstImg ? (
                <img
                  src={firstImg}
                  alt={orderIdDisplay}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <Package className="w-5 h-5" />
                </div>
              )}
              {moreImages > 0 && (
                <span className="absolute bottom-0 right-0 bg-slate-900/80 text-white text-[9px] font-bold px-1 rounded-tl">
                  +{moreImages}
                </span>
              )}
            </div>

            <div className="flex flex-col space-y-0.5 min-w-0">
              <span
                onClick={() => handleViewOrder(item)}
                className="font-mono text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer transition-colors truncate max-w-[150px]"
                title={orderIdDisplay}
              >
                {shortId}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                {formattedDate} {timePart && `• ${timePart}`}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "customer",
      header: "Customer",
      className: "min-w-[170px]",
      render: (item: OrderItem) => {
        const name = item?.customer?.name?.trim() || item?.name || "Guest Customer";
        const phone = item?.customer?.mobileNumber ?? item?.customer?.mobile ?? item?.mobile;
        const countryCode = item?.customer?.countryCode ?? "";
        const fullPhone = phone ? `${countryCode} ${phone}`.trim() : null;
        const email = item?.customer?.email || item?.email || "";

        return (
          <div className="flex flex-col space-y-0.5">
            <span className="font-bold text-xs text-slate-900 truncate max-w-[170px]" title={name}>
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
                  onClick={(e) => e.stopPropagation()}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.121 1.532 5.859L.057 23.625a.75.75 0 0 0 .921.898l5.934-1.557A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.695 9.695 0 0 1-4.92-1.336l-.353-.209-3.658.959.976-3.567-.228-.366A9.694 9.694 0 0 1 2.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z" />
                  </svg>
                </a>
              </div>
            ) : (
              <span className="text-[11px] text-slate-500 truncate max-w-[170px]" title={email}>
                {email || "—"}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "payment_id",
      header: "Payment",
      className: "whitespace-nowrap min-w-[140px]",
      render: (item: OrderItem) => {
        const rawId = item.payment_id || item.transaction_id || "";
        const shortRef =
          rawId.length > 15 ? `${rawId.slice(0, 8)}...${rawId.slice(-4)}` : rawId;
        const method = item.payment_type?.toLowerCase() || "";

        const badgeStyle =
          method === "bictorys"
            ? "bg-blue-50 text-blue-700 border-blue-200"
            : method.includes("carte") || method.includes("card")
              ? "bg-purple-50 text-purple-700 border-purple-200"
              : method === "cash"
                ? "bg-amber-50 text-amber-700 border-amber-200"
                : "bg-slate-50 text-slate-700 border-slate-200";

        return (
          <div className="flex flex-col space-y-1">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border w-fit capitalize ${badgeStyle}`}
            >
              {item.payment_type || "N/A"}
            </span>
            {item.payment_type !== "cash" && rawId ? (
              <span className="font-mono text-[11px] text-slate-400" title={rawId}>
                {shortRef}
              </span>
            ) : (
              <span className="text-[11px] text-slate-400">Cash on Delivery</span>
            )}
          </div>
        );
      },
    },
    {
      key: "shipping_via",
      header: "Shipping & Cargo",
      className: "whitespace-nowrap min-w-[160px]",
      render: (item: OrderItem) => {
        const airPrice = parseFloat(String(item.air_shipping_price || 0)) || 0;
        const shipPrice = parseFloat(String(item.ship_shipping_price || 0)) || 0;
        const expressPrice = parseFloat(String(item.express_shipping_price || 0)) || 0;

        return (
          <div className="flex flex-col space-y-1">
            {airPrice > 0 ? (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                <Plane className="w-3.5 h-3.5 flex-shrink-0" />
                <span>Air • {formatPrice(airPrice)} {item.currency_name || ""}</span>
              </div>
            ) : shipPrice > 0 ? (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                <Ship className="w-3.5 h-3.5 flex-shrink-0" />
                <span>Sea • {formatPrice(shipPrice)} {item.currency_name || ""}</span>
              </div>
            ) : expressPrice > 0 ? (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-700">
                <Truck className="w-3.5 h-3.5 flex-shrink-0" />
                <span>Road • {formatPrice(expressPrice)} {item.currency_name || ""}</span>
              </div>
            ) : (
              <span className="text-xs text-slate-400 font-medium">Standard Delivery</span>
            )}

            <div className="flex items-center gap-1.5">
              <span className="font-medium text-[11px] text-slate-600 truncate max-w-[130px]">
                {item?.cargo?.cargo_name || "Diaba Cargo"}
              </span>
              <span
                className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${item?.is_order_track ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                title={item?.is_order_track ? "Tracking Active" : "No Tracking"}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: "total_price",
      header: "Amount",
      align: "right",
      className: "whitespace-nowrap min-w-[130px]",
      headerClassName: "text-right",
      render: (item: OrderItem) => {
        const totalPrice = item.total_price || item.amount || 0;
        return (
          <div className="flex flex-col items-end">
            <div className="flex items-baseline gap-1 whitespace-nowrap">
              <span className="text-sm font-extrabold text-slate-900 tracking-tight">
                {formatPrice(totalPrice)}
              </span>
              <span className="text-[11px] font-bold text-slate-500">
                {item.currency_name || "XOF"}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: "order_status",
      header: "Status",
      align: "center",
      className: "whitespace-nowrap min-w-[120px]",
      headerClassName: "text-center",
      render: (item: OrderItem) => {
        const status = item.order_status || item.status || "Pending";
        const lower = status.toLowerCase();
        const isCompleted = lower === "completed";
        const isPending = lower === "pending";
        const isInProgress = lower.includes("progress");
        const isFailed = lower === "failed";

        const dotColor = isCompleted
          ? "bg-emerald-500"
          : isPending
            ? "bg-amber-500"
            : isInProgress
              ? "bg-blue-500"
              : isFailed
                ? "bg-rose-500"
                : "bg-slate-400";

        const badgeColor = isCompleted
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : isPending
            ? "bg-amber-50 text-amber-700 border-amber-200"
            : isInProgress
              ? "bg-blue-50 text-blue-700 border-blue-200"
              : isFailed
                ? "bg-rose-50 text-rose-700 border-rose-200"
                : "bg-slate-50 text-slate-700 border-slate-200";

        return (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeColor}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
            <span className="capitalize">{status.replace("_", " ")}</span>
          </span>
        );
      },
    },
    {
      key: "cash_status",
      header: "Cash / COD",
      align: "center",
      className: "whitespace-nowrap min-w-[110px]",
      headerClassName: "text-center",
      render: (item: OrderItem) => {
        const isCash = item.payment_type?.toLowerCase() === "cash";
        if (!isCash) {
          return (
            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200/80">
              Prepaid
            </span>
          );
        }

        const isCollected =
          item.cash_status === true ||
          item.cash_status === "paid" ||
          item.cash_status === "True" ||
          item.cash_status === "PAID";

        return (
          <div
            className="flex items-center justify-center gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <Switch
              checked={isCollected}
              onCheckedChange={() => handleToggleCashStatus(item)}
              aria-label="Toggle cash collection"
            />
            {/* <span
              className={`text-[11px] font-semibold ${isCollected ? "text-emerald-700" : "text-amber-700"
                }`}
            >
              {isCollected ? "Collected" : "Pending"}
            </span> */}
          </div>
        );
      },
    },
  ];

  // Filters matching backend API capabilities
  const filters: DataTableFilter[] = [
    {
      key: "shipping_via",
      label: "Shipping Method",
      type: "select",
      options: [
        { value: "air", label: "By Air" },
        { value: "ship", label: "By Ship" },
        { value: "express", label: "By Express" },
      ],
    },
    {
      key: "payment_type",
      label: "Payment Type",
      type: "select",
      options: [
        { value: "wave", label: "Wave" },
        { value: "orange_money", label: "Orange Money" },
        { value: "cash", label: "Cash" },
        { value: "bank_transfer", label: "Bank transfer" },
      ],
    },
    {
      key: "sort_order",
      label: "Sort by Amount",
      type: "select",
      options: [
        { value: "asc", label: "Ascending" },
        { value: "desc", label: "Descending" },
      ],
    },
    {
      key: "created_at",
      label: "Order Date",
      type: "dateRange",
    },
  ];

  // Actions
  const actions: DataTableAction<OrderItem>[] = [
    {
      label: "View",
      icon: Eye,
      variant: "ghost",
      className:
        "hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-semibold px-2.5 py-1.5 h-auto text-xs rounded-lg border border-slate-200/80 shadow-2xs transition-all",
      onClick: handleViewOrder,
    },
    // ...(permissions?.delete !== false
    //   ? [
    //     {
    //       label: "Delete",
    //       icon: Trash2,
    //       variant: "ghost" as const,
    //       className:
    //         "hover:bg-rose-50 text-rose-600 hover:text-rose-700 font-semibold px-2.5 py-1.5 h-auto text-xs rounded-lg border border-rose-200/80 shadow-2xs transition-all",
    //       onClick: (item: OrderItem) => setOrderToDelete(item),
    //     },
    //   ]
    // : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-xs shrink-0">
          <Package className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight capitalize">
            {activeTab === "container_request" ? "Container Requests" : `${activeTab} Orders`}
          </h1>
          <p className="text-xs text-slate-500">
            {activeTab === "container_request"
              ? "Manage shipping container assignment and allocation requests"
              : `Manage and track orders currently in ${activeTab} stage`}
          </p>
        </div>
      </div>

      {/* Tab Navigation matching user screenshot */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
        {/* <OrderTabsNav
          activeTab={activeTab}
          onTabChange={handleTabChange}
          counts={tabCounts}
        /> */}

        <div className="p-4 sm:p-0">
          {activeTab === "container_request" ? (
            <ContainerRequestTable permissions={permissions} />
          ) : (
            <DataTable
              key={activeTab}
              data={orders}
              columns={columns}
              searchPlaceholder="Search by order ID, customer name or phone..."
              searchFields={["order_id", "name", "email", "mobile", "payment_id"]}
              filters={filters}
              actions={actions}
              loading={loading}
              isLoadApi={true}
              totalRecords={totalCount}
              onDataLoad={handleDataLoad}
              onRefresh={() => loadOrders(currentFiltersRef.current, true)}
              emptyMessage={`No orders found in ${activeTab}`}
            // headerRightContent={
            // <Button
            //   onClick={handleExport}
            //   disabled={exportLoading || orders.length === 0}
            //   variant="outline"
            //   size="sm"
            //   className="flex items-center gap-2 border-slate-200 shadow-2xs text-xs font-semibold text-slate-700 hover:bg-slate-50"
            // >
            //   {exportLoading ? (
            //     <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-600" />
            //   ) : (
            //     <Download className="w-3.5 h-3.5 text-slate-600" />
            //   )}
            //   <span>Export</span>
            // </Button>
            // }
            />
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(orderToDelete)}
        onOpenChange={(open) => !open && setOrderToDelete(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-600">
              <Trash2 className="w-5 h-5" />
              <span>Confirm Delete Order</span>
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete order{" "}
              <strong className="font-mono text-slate-900">
                #{String(orderToDelete?.id || "").replace(/^ord-diaba-/, "")}
              </strong>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 justify-end pt-4">
            <Button
              variant="outline"
              onClick={() => setOrderToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteOrder}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Order"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OrdersManagementPage;
