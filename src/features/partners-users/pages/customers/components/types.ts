import React from "react";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import {
  Clock, Package, Truck, CheckCircle, XCircle, AlertCircle,
} from "lucide-react";

export type ShippingBreakdown = { ship: number; air: number; express: number };

export interface CurrencyTotal {
  totalAmount: number;
  totalShipShipping: number;
  totalAirShipping: number;
  totalExpressShipping: number;
  totalShipping: number;
  orderCount: number;
  symbol: string;
}

export interface CustomerAnalytics {
  totalOrders: number;
  totalSpentCFA: number;
  avgOrderValue: number;
  totalItems: number;
  cartValue: number;
  cartItemsCount: number;
  wishlistCount: number;
  statusCounts: Record<string, number>;
  topProducts: [string, number][];
  customerLifetimeValue: number;
  loyaltyScore: number;
  segment: string;
  riskLevel: string;
  avgBulkSize: number;
  isVolumeCustomer: boolean;
  currencyTotals: Record<string, CurrencyTotal>;
  calculations: {
    segment: {
      formula: string;
      criteria: Record<string, string>;
      currentValue: number;
      result: string;
    };
    loyaltyScore: {
      formula: string;
      calculation: string;
      breakdown: Record<string, number>;
      maxValue: number;
      result: number;
      note: string;
    };
    riskLevel: {
      formula: string;
      criteria: Record<string, string>;
      result: string;
    };
    customerLifetimeValue: {
      formula: string;
      calculation: string;
      result: number;
      note: string;
    };
    volumeAnalysis: {
      avgBulkSize: number;
      isVolumeCustomer: boolean;
      criteria: string;
    };
  };
}

export interface CustomerPayload {
  customer: any;
  address: any[];
  orderdata: any[];
  cartdata: any[];
  wishlistdata: any[];
}

/** Format a number with space every 3 digits: 4 102 565 */
export const formatAmount = (amount: number | string): string => {
  const num = Math.round(Number(amount) || 0);
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

/**
 * Display price with currency_name.
 */
export const displayCurrencyLabel = (currencyName: string): string => {
  if (!currencyName) return "CFA";
  return currencyName.toUpperCase();
};

export const formatPrice = (
  orderCurrencyAmount: number | string,
  cfaAmount: number | string | null | undefined,
  currencyName: string,
  symbol?: string
): string => {
  const label = displayCurrencyLabel(currencyName);
  const isCFA = label === "XOF";
  const main = `${label} ${formatAmount(orderCurrencyAmount)}`;
  if (!isCFA && cfaAmount !== null && cfaAmount !== undefined && Number(cfaAmount) > 0) {
    return `${main} (CFA ${formatAmount(cfaAmount)})`;
  }
  return main;
};

export const formatOrderTotal = (amount: number | string, currencyName: string): string => {
  return `${displayCurrencyLabel(currencyName)} ${formatAmount(amount)}`;
};

export const getShippingBreakdown = (order: any): ShippingBreakdown => {
  const result: ShippingBreakdown = { ship: 0, air: 0, express: 0 };
  if (!order.product_data) return result;
  order.product_data.forEach((p: any) => {
    const via = (p.shipping_via || "").toLowerCase();
    const charge = parseFloat(p.product_shipping_price || 0);
    if (via.includes("ship")) result.ship += charge;
    else if (via.includes("air")) result.air += charge;
    else if (via.includes("express")) result.express += charge;
  });
  return result;
};

export const getCurrencyTotals = (orders: any[]): Record<string, CurrencyTotal> => {
  const map: Record<string, CurrencyTotal> = {};
  orders.forEach((order: any) => {
    const label = displayCurrencyLabel(order.currency_name || "CFA");
    if (!map[label]) {
      map[label] = {
        totalAmount: 0,
        totalShipShipping: 0,
        totalAirShipping: 0,
        totalExpressShipping: 0,
        totalShipping: 0,
        orderCount: 0,
        symbol: order.currency || "",
      };
    }
    map[label].totalAmount += parseFloat(order.total_price || 0);
    map[label].orderCount += 1;
    const breakdown = getShippingBreakdown(order);
    map[label].totalShipShipping += breakdown.ship;
    map[label].totalAirShipping += breakdown.air;
    map[label].totalExpressShipping += breakdown.express;
    map[label].totalShipping += parseFloat(order.ship_shipping_price || 0)
      + parseFloat(order.air_shipping_price || 0)
      + parseFloat(order.express_shipping_price || 0);
  });
  return map;
};

export const getStatusBadge = (status: string) => {
  const s = (status || "").toLowerCase();
  const map: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    processing: "bg-blue-100 text-blue-800",
    shipping: "bg-purple-100 text-purple-800",
    delivered: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
  };
  return map[s] || "bg-gray-100 text-gray-700";
};

export const getStatusIcon = (status: string): React.ReactElement => {
  const s = (status || "").toLowerCase();
  if (s === "pending") return React.createElement(Clock, { className: "w-3.5 h-3.5" });
  if (s === "processing") return React.createElement(Package, { className: "w-3.5 h-3.5" });
  if (s === "shipping") return React.createElement(Truck, { className: "w-3.5 h-3.5" });
  if (s === "delivered") return React.createElement(CheckCircle, { className: "w-3.5 h-3.5" });
  if (s === "cancelled") return React.createElement(XCircle, { className: "w-3.5 h-3.5" });
  return React.createElement(AlertCircle, { className: "w-3.5 h-3.5" });
};

export const getCustomerPayload = (data: any): CustomerPayload => {
  if (!data) return { customer: {} as any, address: [], orderdata: [], cartdata: [], wishlistdata: [] };
  const customer = (data.data?.name || data.data?.email || data.data?.id)
    ? data.data
    : (data.name || data.id)
    ? data
    : (data.data || {});
  const address = data.address || [];
  const orderdata = data.order_data || [];
  const cartdata = data.cart_data || [];
  const wishlistdata = data.wishlist_data || [];
  return { customer, address, orderdata, cartdata, wishlistdata };
};

export const calculateCustomerAnalytics = (customerData: any): CustomerAnalytics | null => {
  if (!customerData) return null;
  const { customer, address, orderdata, cartdata, wishlistdata } = getCustomerPayload(customerData);

  const totalOrders = orderdata.length;
  const totalSpentCFA = (orderdata || []).reduce((sum: number, order: any) =>
    sum + (order?.product_data || []).reduce((s: number, p: any) =>
      s + parseFloat(p.product_cfa_price || 0) * parseInt(p.quantity || 0), 0), 0);

  const avgOrderValue = totalOrders > 0 ? totalSpentCFA / totalOrders : 0;
  const totalItems = (orderdata || []).reduce((sum: number, order: any) =>
    sum + (order?.product_data || []).reduce((s: number, p: any) => s + parseInt(p.quantity || 0), 0), 0);
  const cartValue = (cartdata || []).reduce((sum: number, item: any) =>
    sum + parseFloat(item.price || 0) * parseInt(item.quantity || 0), 0);

  const statusCounts = (orderdata || []).reduce((acc: any, order: any) => {
    (order?.product_data || []).forEach((product: any) => {
      acc[product.status] = (acc[product.status] || 0) + 1;
    });
    return acc;
  }, {});

  const productFrequency = (orderdata || []).reduce((acc: any, order: any) => {
    (order?.product_data || []).forEach((product: any) => {
      acc[product.product_name] = (acc[product.product_name] || 0) + parseInt(product.quantity || 0);
    });
    return acc;
  }, {});

  const topProducts = Object.entries<number>(productFrequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const currencyTotals = getCurrencyTotals(orderdata);

  const getSegment = (spent: number) => {
    if (spent >= 10000000) return "Enterprise (10M+ XOF)";
    if (spent >= 5000000) return "Premium (5M–10M XOF)";
    if (spent >= 2000000) return "Professional (2M–5M XOF)";
    if (spent >= 500000) return "Standard (500K–2M XOF)";
    return "Starter (<500K XOF)";
  };

  const getRiskLevel = () => {
    const daysSinceLastLogin = customer?.lastLoginDate
      ? Math.ceil((new Date().getTime() - new Date(customer.lastLoginDate).getTime()) / (1000 * 60 * 60 * 24))
      : 999;
    const avgOrderFrequency = totalOrders > 0
      ? Math.ceil((new Date().getTime() - new Date(customer?.created_at).getTime()) / (1000 * 60 * 60 * 24) / totalOrders)
      : 999;
    if (cartdata.length > 0 && daysSinceLastLogin <= 14 && avgOrderFrequency <= 60) return "Low";
    if (daysSinceLastLogin <= 45 && avgOrderFrequency <= 90) return "Medium";
    return "High";
  };

  const loyaltyScore = Math.min(100, totalOrders * 15 + Math.floor(totalItems / 10) + wishlistdata.length * 3 + (cartdata.length > 0 ? 5 : 0));
  const customerLifetimeValue = totalSpentCFA * 2.5;
  const avgBulkSize = totalOrders > 0 ? totalItems / totalOrders : 0;
  const isVolumeCustomer = avgBulkSize >= 50;

  return {
    totalOrders,
    totalSpentCFA,
    avgOrderValue,
    totalItems,
    cartValue,
    cartItemsCount: cartdata.length,
    wishlistCount: wishlistdata.length,
    statusCounts,
    topProducts,
    customerLifetimeValue,
    loyaltyScore,
    segment: getSegment(totalSpentCFA),
    riskLevel: getRiskLevel(),
    avgBulkSize,
    isVolumeCustomer,
    currencyTotals,
    calculations: {
      segment: {
        formula: "Based on Total Spend (XOF equivalent)",
        criteria: {
          Enterprise: "≥ 10,000,000 XOF",
          Premium: "5,000,000–9,999,999 XOF",
          Professional: "2,000,000–4,999,999 XOF",
          Standard: "500,000–1,999,999 XOF",
          Starter: "< 500,000 XOF",
        },
        currentValue: totalSpentCFA,
        result: getSegment(totalSpentCFA),
      },
      loyaltyScore: {
        formula: "Orders×15 + Total Items÷10 + Wishlist×3 + Active Cart×5",
        calculation: `${totalOrders}×15 + ${Math.floor(totalItems / 10)} + ${wishlistdata.length}×3 + ${cartdata.length > 0 ? 5 : 0}`,
        breakdown: {
          "Orders Contribution (15pts each)": totalOrders * 15,
          "Volume Contribution (1pt per 10 items)": Math.floor(totalItems / 10),
          "Wishlist Contribution (3pts each)": wishlistdata.length * 3,
          "Active Cart Bonus": cartdata.length > 0 ? 5 : 0,
        },
        maxValue: 100,
        result: loyaltyScore,
        note: "B2B scoring emphasises order frequency and volume over individual engagement",
      },
      riskLevel: {
        formula: "Based on Login Activity & Order Frequency",
        criteria: {
          Low: "Active cart + Login ≤14 days + Orders every ≤60 days",
          Medium: "Login ≤45 days + Orders every ≤90 days",
          High: "Login >45 days OR irregular ordering pattern",
        },
        result: getRiskLevel(),
      },
      customerLifetimeValue: {
        formula: "Total Spent (XOF) × 2.5 (B2B Wholesale Multiplier)",
        calculation: `XOF ${formatAmount(totalSpentCFA)} × 2.5`,
        result: customerLifetimeValue,
        note: "B2B relationships typically last longer and involve repeat bulk purchases",
      },
      volumeAnalysis: {
        avgBulkSize,
        isVolumeCustomer,
        criteria: "Volume Customer = avg ≥50 items per order",
      },
    },
  };
};

export const exportCustomerToExcel = async (customerData: any, analytics: CustomerAnalytics | null) => {
  if (!customerData) return;
  const { customer, address, orderdata, cartdata, wishlistdata } = getCustomerPayload(customerData);
  const workbook = new ExcelJS.Workbook();

  // Summary Sheet
  const summarySheet = workbook.addWorksheet("B2B Customer Summary");
  summarySheet.mergeCells("A1:E1");
  summarySheet.getCell("A1").value = "B2B Wholesale Customer Report";
  summarySheet.getCell("A1").font = { bold: true, size: 16, color: { argb: "FFFFFFFF" } };
  summarySheet.getCell("A1").alignment = { horizontal: "center" };
  summarySheet.getCell("A1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF01696F" } };

  summarySheet.addRow([]);
  summarySheet.addRow(["BUSINESS INFORMATION"]).getCell(1).font = { bold: true };
  summarySheet.addRow(["Name", customer?.name || "N/A"]);
  summarySheet.addRow(["Email", customer?.email || "N/A"]);
  summarySheet.addRow(["Phone", customer?.mobileNumber ? `${customer?.countryCode || ""} ${customer.mobileNumber}` : "N/A"]);
  summarySheet.addRow(["Account Status", customer?.status || "N/A"]);
  summarySheet.addRow(["Registered", customer?.created_at || "N/A"]);

  summarySheet.addRow([]);
  summarySheet.addRow(["B2B WHOLESALE METRICS"]).getCell(1).font = { bold: true };
  summarySheet.addRow(["Total Orders", analytics?.totalOrders]);
  summarySheet.addRow(["Total Spent (XOF equivalent)", `XOF ${formatAmount(analytics?.totalSpentCFA || 0)}`]);
  summarySheet.addRow(["Avg Order Value (XOF)", `XOF ${formatAmount(analytics?.avgOrderValue || 0)}`]);
  summarySheet.addRow(["Total Items Purchased", analytics?.totalItems]);
  summarySheet.addRow(["Average Bulk Size", `${analytics?.avgBulkSize.toFixed(1)} items/order`]);
  summarySheet.addRow(["Volume Customer", analytics?.isVolumeCustomer ? "Yes" : "No"]);
  summarySheet.addRow(["Business Segment", analytics?.segment]);
  summarySheet.addRow(["Loyalty Score", `${analytics?.loyaltyScore}/100`]);
  summarySheet.addRow(["Risk Level", analytics?.riskLevel]);
  summarySheet.addRow(["Projected CLV (XOF)", `XOF ${formatAmount(analytics?.customerLifetimeValue || 0)}`]);

  summarySheet.addRow([]);
  summarySheet.addRow(["REVENUE BY CURRENCY"]).getCell(1).font = { bold: true };
  summarySheet.addRow(["Currency", "Total Paid", "Orders", "Ship Shipping", "Air Shipping", "Express Shipping"]);
  Object.entries(analytics?.currencyTotals || {}).forEach(([currency, data]: any) => {
    summarySheet.addRow([
      currency,
      `${currency} ${formatAmount(data.totalAmount)}`,
      data.orderCount,
      `${currency} ${formatAmount(data.totalShipShipping)}`,
      `${currency} ${formatAmount(data.totalAirShipping)}`,
      `${currency} ${formatAmount(data.totalExpressShipping)}`,
    ]);
  });

  summarySheet.columns.forEach((col) => { col.width = 28; });

  // Orders Sheet
  const ordersSheet = workbook.addWorksheet("Orders");
  ordersSheet.addRow([
    "Order ID", "Date", "Currency", "Payment", "Status",
    "Product", "Variant", "Qty", "Unit Price", "Unit Price XOF", "Shipping Via", "Shipping Charge", "Line Total",
  ]);
  ordersSheet.getRow(1).font = { bold: true };
  ordersSheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF01696F" } };
  ordersSheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };

  orderdata.forEach((order: any) => {
    const currLabel = displayCurrencyLabel(order.currency_name);
    order.product_data?.forEach((product: any) => {
      ordersSheet.addRow([
        order.order_id,
        order.created_at,
        currLabel,
        order.payment_type,
        order.order_status,
        product.product_name,
        product.variant_name,
        parseInt(product.quantity),
        `${currLabel} ${formatAmount(product.price)}`,
        product.product_cfa_price ? `XOF ${formatAmount(product.product_cfa_price)}` : "N/A",
        product.shipping_via,
        `${currLabel} ${formatAmount(product.product_shipping_price)}`,
        `${currLabel} ${formatAmount(product.total_price)}`,
      ]);
    });
  });
  ordersSheet.columns.forEach((col) => { col.width = 22; });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  saveAs(blob, `B2BCustomer_${customer?.name?.replace(/\s/g, "_") || "Unknown"}_${new Date().toISOString().split("T")[0]}.xlsx`);
};
