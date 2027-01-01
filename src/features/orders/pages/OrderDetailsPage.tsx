import React, { useEffect, useState } from "react";
import {
  User,
  Package,
  CreditCard,
  Wallet,
  MapPin,
  Calendar,
  Phone,
  Mail,
  Hash,
  ShoppingCart,
  DollarSign,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  FileText,
  Check,
  ArrowRight,
  Lock,
  Edit3,
  AlertTriangle,
  X,
  TrendingDown,
  Tag,
  Plane,
  Ship,
  ArrowLeft,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Plus,
  Printer,
  Copy,
} from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import logo from "@/asset/image/logo.png";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import * as Action from "@/store/action/order";
import * as WarAction from "@/store/action/warehouse";
import { bindActionCreators } from "redux";
import { IMAGE } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import SelectInput from "@/components/form/SelectInput";
// Types
interface Customer {
  name: string;
  email: string;
  mobile: string;
}

interface ProductStatusDates {
  pending_date?: string;
  processing_date?: string;
  shipping_date?: string;
  delivered_date?: string;
  cancelled_date?: string;
}

interface Product {
  id: string;
  name: string;
  image: string;
  code: string;
  quantity: number;
  pricePerUnit: number;
  vendor: string;
  status: "pending" | "Processing" | "Shipping" | "Delivered" | "Cancelled";
  statusDates: ProductStatusDates;
  vendorConfirmed: boolean;
  statusProgression: string[];
}

interface Order {
  orderId: string;
  paymentId: string;
  totalQuantity: number;
  totalPayment: number;
  status: "pending" | "In Progress" | "Completed" | "inquiry";
  date: string;
  orderStatusDate: string;
}

interface Address {
  country: string;
  deliveryby: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

interface CompanyInfo {
  name: string;
  logo: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  website: string;
}

// Utility function to get current date
const getCurrentDate = () => new Date().toISOString().split("T")[0];

// Company information
const companyData: CompanyInfo = {
  name: "Touba Solution Informatique",
  logo: logo,
  address: "Soprim extension villa N3",
  city: "Dakar",
  state: "Senegal",
  pincode: "94102",
  phone: "+221 78 246 46 46",
  email: "Info@tsis.sn",
  website: "https://tsis.sn/",
};

// Status progression mapping
const statusProgression = {
  pending: "Processing",
  Processing: "Shipping",
  Shipping: "Delivered",
  Delivered: null,
  Cancelled: null,
};

const formatPrice = (price) => {
  if (!price) return "0";
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

// Dummy data
const customerData: Customer = {
  name: "John Doe",
  email: "john.doe@example.com",
  mobile: "+1 (555) 123-4567",
  // gender: "Male"
};

const addressData: Address = {
  country: "United States",
  deliveryby: "By Ship",
  addressLine: "123 Main Street, Apt 4B",
  city: "New York",
  state: "New York",
  pincode: "10001",
};

const orderData: Order = {
  orderId: "ORD-2025-001234",
  paymentId: "PAY-789456123",
  totalQuantity: 5,
  totalPayment: 299.97,
  status: "In Progress",
  date: "2025-07-31",
  orderStatusDate: "2025-07-31",
};

const initialProducts: Product[] = [];

const orderStatuses = ["pending", "In Progress", "Completed"] as const;

// Cancel Confirmation Modal Component
const CancelConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  productName: string;
  productCode: string;
}> = ({ isOpen, onClose, onConfirm, productName, productCode }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full mx-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="p-5 sm:p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
                <AlertTriangle size={20} />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">Cancel Product</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Content */}
          <div className="space-y-3.5 mb-5">
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to cancel this product? This action cannot be undone.
            </p>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-xs">
              <h4 className="font-semibold text-slate-800 mb-1.5">
                Product Details
              </h4>
              <div className="space-y-1 text-slate-600">
                <p>
                  <span className="font-medium text-slate-500">Name:</span>{" "}
                  <span className="font-medium text-slate-900">{productName}</span>
                </p>
                <p>
                  <span className="font-medium text-slate-500">Code:</span>{" "}
                  <span className="font-mono text-slate-900">{productCode}</span>
                </p>
              </div>
            </div>

            <div className="p-3 bg-amber-50/80 border border-amber-200/80 rounded-xl">
              <div className="flex items-start gap-2">
                <AlertTriangle
                  size={15}
                  className="text-amber-600 mt-0.5 flex-shrink-0"
                />
                <div className="text-[11px] text-amber-800 leading-relaxed">
                  <p className="font-semibold mb-0.5">Important Notice:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    <li>This will mark the product as cancelled</li>
                    <li>Refund process (if applicable) will be initiated</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-9 px-4 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg text-xs font-semibold transition-colors shadow-2xs"
            >
              Keep Order
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className="flex-1 h-9 px-4 bg-rose-600 text-white hover:bg-rose-700 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
            >
              <XCircle size={14} />
              Confirm Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Invoice Generation Function (same as before)
const generateInvoiceHTML = (
  order: any,
  customer: Customer,
  address: Address,
  products: any,
  company: CompanyInfo,
) => {
  const safeNum = (val: any): number => {
    if (val === null || val === undefined || val === "") return 0;
    const clean = String(val).replace(/[\s\u00A0]/g, "");
    const parsed = parseFloat(clean);
    return isNaN(parsed) ? 0 : parsed;
  };

  const currency = order?.currency_name || "XOF";
  const formatAmt = (num: number) =>
    num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // Calculate items subtotal
  const subtotal = (products || []).reduce(
    (sum: number, product: any) =>
      sum + (safeNum(product?.quantity) || 1) * safeNum(product?.price),
    0,
  );

  // Each product can have its own shipping cost
  const totalProductShipping = (products || []).reduce(
    (sum: number, product: any) =>
      sum + safeNum(product?.product_shipping_price ?? product?.shipping_price ?? 0),
    0,
  );

  // Order level shipping fallback
  const orderShippingFromTypes =
    safeNum(order?.air_shipping_price) +
    safeNum(order?.ship_shipping_price) +
    safeNum(order?.express_shipping_price);

  const deliverycharges = totalProductShipping > 0
    ? totalProductShipping
    : orderShippingFromTypes > 0
      ? orderShippingFromTypes
      : safeNum(order?.shipping_price);

  const taxPrice = safeNum(order?.tax_price);

  const discount = safeNum(
    order?.original_total_amount && order?.original_amount_paid
      ? safeNum(order?.original_total_amount) - safeNum(order?.original_amount_paid)
      : order?.discount_amount || 0,
  );

  const computedTotal = subtotal + deliverycharges + taxPrice - discount;
  const orderTotalPrice = safeNum(order?.total_price);
  const finalTotal = orderTotalPrice > 0 ? orderTotalPrice : computedTotal;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice - ${order.order_id}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background: #f9f9f9; }
        .invoice-container { max-width: 800px; margin: 20px auto; background: white; padding: 40px; box-shadow: 0 0 20px rgba(0,0,0,0.1); }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; border-bottom: 3px solid #3b82f6; padding-bottom: 20px; }
        .company-info { flex: 1; }
        .company-logo { width: 250px; height: 70px; border-radius: 12px; object-fit: contain; margin-bottom: 10px; }
        .company-name { font-size: 24px; font-weight: bold; color: #1f2937; margin-bottom: 5px; }
        .company-details { color: #6b7280; font-size: 14px; }
        .invoice-title { flex: 1; text-align: right; }
        .invoice-title h1 { font-size: 36px; color: #3b82f6; margin-bottom: 10px; }
        .invoice-number { font-size: 16px; color: #6b7280; }
        .billing-section { display: flex; justify-content: space-between; margin-bottom: 40px; }
        .billing-info, .shipping-info { flex: 1; background: #f8fafc; padding: 20px; border-radius: 8px; }
        .billing-info { margin-right: 20px; }
        .section-title { font-size: 18px; font-weight: bold; color: #1f2937; margin-bottom: 15px; border-bottom: 2px solid #e5e7eb; padding-bottom: 5px; }
        .info-item { margin-bottom: 8px; font-size: 14px; }
        .label { font-weight: 600; color: #374151; }
        .order-details { background: #f0f9ff; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
        .order-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; }
        .order-item { display: flex; justify-content: space-between; padding: 5px 0; }
        .products-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        .products-table th { background: #3b82f6; color: white; padding: 12px; text-align: left; font-weight: 600; }
        .products-table td { padding: 12px; border-bottom: 1px solid #e5e7eb; }
        .products-table tr:nth-child(even) { background: #f8fafc; }
        .product-code { font-family: monospace; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
        .totals-section { background: #f8fafc; padding: 20px; border-radius: 8px; margin-top: 20px; }
        .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 15px; }
        .total-row.final { border-top: 2px solid #3b82f6; font-weight: bold; font-size: 18px; color: #1f2937; margin-top: 10px; padding-top: 15px; }
        .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; }
        .download-btn { background: #3b82f6; color: white; padding: 12px 24px; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; margin: 20px auto; display: block; }
        .download-btn:hover { background: #2563eb; }
        @media print { .download-btn { display: none; } body { background: white; } .invoice-container { box-shadow: none; margin: 0; } }
    </style>
</head>
<body>
    <div class="invoice-container">
        <div class="header">
            <div class="company-info">
                <img src="${company.logo}" alt="${company.name
    }" class="company-logo">
                <div class="company-name">${company.name}</div>
                <div class="company-details">
                    ${company.address}<br>
                    ${company.city}, ${company.state} ${company.pincode}<br>
                    Phone: ${company.phone}<br>
                    Email: ${company.email}<br>
                    Website: ${company.website}<br>
                </div>
            </div>
            <div class="invoice-title">
                <h1>INVOICE</h1>
                <div class="invoice-number">Invoice #: ${order.order_id}</div>
                <div class="invoice-number">Date: ${order.created_at}</div>
            </div>
        </div>

        <div class="billing-section">
            <div class="billing-info">
                <div class="section-title">Bill To</div>
                <div class="info-item"><span class="label">Name:</span> ${customer.name
    }</div>
                <div class="info-item"><span class="label">Email:</span> ${customer.email
    }</div>
                <div class="info-item"><span class="label">Phone:</span> ${customer.mobile
    }</div>
            </div>
            <div class="shipping-info">
                <div class="section-title">Ship To</div>
                <div class="info-item"><span class="label">Address:</span> ${address.addressLine
    }</div>
                <div class="info-item"><span class="label">City:</span> ${address.city
    }</div>
                <div class="info-item"><span class="label">State:</span> ${address.state
    }</div>
                <div class="info-item"><span class="label">Country:</span> ${address.country
    }</div>
                <div class="info-item"><span class="label">Postal Code:</span> ${address.pincode
    }</div>
                <div class="info-item"><span class="label">Delivery By:</span> ${address.deliveryby
    }</div>
            </div>
        </div>

        <div class="order-details">
            <div class="section-title">Order Information</div>
            <div class="order-grid">
                <div class="order-item">
                    <span class="label">Order ID:</span>
                    <span>${order.order_id}</span>
                </div>
                <div class="order-item">
                    <span class="label">Payment ID:</span>
                    <span>${order.payment_id || "-"}</span>
                </div>
                <div class="order-item">
                    <span class="label">Order Date:</span>
                    <span>${order.created_at}</span>
                </div>
                <div class="order-item">
                    <span class="label">Order Status:</span>
                    <span>${order?.order_status}</span>
                </div>
            </div>
        </div>

        <table class="products-table">
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Code</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Shipping</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${(products || [])
      .map(
        (product: any) => {
          const qty = safeNum(product.quantity) || 1;
          const price = safeNum(product.price);
          const itemSubtotal = qty * price;
          const itemShipping = safeNum(product.product_shipping_price ?? product.shipping_price ?? 0);
          const itemTotal = itemSubtotal + itemShipping;
          const shippingVia = product.shipping_via || "Standard";

          return `
                    <tr>
                        <td>
                          <div style="font-weight: 600; color: #1e293b;">${product.variant_name || product.name || "Product"}</div>
                          <div style="font-size: 11px; color: #64748b; margin-top: 2px;">Shipping: ${shippingVia}</div>
                        </td>
                        <td><span class="product-code">${product.product_code || "-"}</span></td>
                        <td>${qty}</td>
                        <td>${currency} ${formatAmt(price)}</td>
                        <td>${itemShipping > 0 ? `${currency} ${formatAmt(itemShipping)}` : `<span style="color: #059669; font-weight: 600;">Free</span>`}</td>
                        <td style="font-weight: 600;">${currency} ${formatAmt(itemTotal)}</td>
                    </tr>
                `;
        },
      )
      .join("")}
            </tbody>
        </table>

        <div class="totals-section">
            <div class="total-row">
                <span>Items Subtotal:</span>
                <span>${currency} ${formatAmt(subtotal)}</span>
            </div>
            <div class="total-row">
                <span>Delivery Charges (Total Shipping):</span>
                <span>${deliverycharges > 0 ? `${currency} ${formatAmt(deliverycharges)}` : `<span style="color: #059669; font-weight: 600;">Free</span>`}</span>
            </div>
            ${taxPrice > 0 ? `
            <div class="total-row">
                <span>Tax / Gateway Fee:</span>
                <span>${currency} ${formatAmt(taxPrice)}</span>
            </div>` : ""}
            ${discount > 0 ? `
            <div class="total-row" style="color: #059669;">
                <span>Discount / Promo:</span>
                <span>-${currency} ${formatAmt(discount)}</span>
            </div>` : ""}
            <div class="total-row final">
                <span>Total Amount:</span>
                <span>${currency} ${formatAmt(finalTotal)}</span>
            </div>
        </div>

        <button class="download-btn" onclick="window.print()">Download PDF</button>

        <div class="footer">
            <p>Thank you for your business!</p>
            <p>For any queries, please contact us at ${company.email} or ${company.phone
    }</p>
        </div>
    </div>
</body>
</html>`;
};

// Components - Modern clean design tokens
const InfoCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}> = ({ title, icon, children, className = "", action }) => (
  <div
    className={`bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 transition-all ${className}`}
  >
    <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
      <div className="flex items-center gap-2.5">
        <div className="p-2 bg-slate-100 text-slate-700 rounded-xl flex items-center justify-center">
          {icon}
        </div>
        <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
          {title}
        </h2>
      </div>
      {action && <div>{action}</div>}
    </div>
    {children}
  </div>
);

const InfoItem: React.FC<{
  label: React.ReactNode;
  value: React.ReactNode;
  icon?: React.ReactNode;
  labelClassName?: string;
  valueClassName?: string;
}> = ({ label, value, icon, labelClassName = "", valueClassName = "" }) => (
  <div className="flex items-center justify-between py-2 px-2.5 rounded-lg hover:bg-slate-50/80 transition-colors">
    <div className="flex items-center gap-2 text-slate-500">
      {icon && <span className="text-slate-400 flex-shrink-0">{icon}</span>}
      <span className={`text-xs font-medium text-slate-600 ${labelClassName}`}>{label}</span>
    </div>
    <span
      className={`text-xs sm:text-sm font-semibold text-slate-900 text-right max-w-[65%] truncate ${valueClassName}`}
    >
      {value || <span className="text-slate-400 font-normal">N/A</span>}
    </span>
  </div>
);

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const norm = String(status || "").toLowerCase().replace(/[-_\s]/g, "");
  let dotColor = "bg-slate-400";
  let badgeColor = "bg-slate-50 text-slate-700 border-slate-200";

  if (norm.includes("completed") || norm.includes("delivered")) {
    dotColor = "bg-emerald-500";
    badgeColor = "bg-emerald-50 text-emerald-700 border-emerald-200";
  } else if (norm.includes("progress") || norm.includes("processing")) {
    dotColor = "bg-blue-500";
    badgeColor = "bg-blue-50 text-blue-700 border-blue-200";
  } else if (norm.includes("pending")) {
    dotColor = "bg-amber-500";
    badgeColor = "bg-amber-50 text-amber-700 border-amber-200";
  } else if (norm.includes("shipping")) {
    dotColor = "bg-purple-500";
    badgeColor = "bg-purple-50 text-purple-700 border-purple-200";
  } else if (norm.includes("failed") || norm.includes("cancelled")) {
    dotColor = "bg-rose-500";
    badgeColor = "bg-rose-50 text-rose-700 border-rose-200";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-semibold rounded-full border shadow-2xs whitespace-nowrap ${badgeColor}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      <span className="capitalize">{status || "Pending"}</span>
    </span>
  );
};

// const StatusTimeline: React.FC<{
//   statusDates: ProductStatusDates;
//   currentStatus: string;
// }> = ({ statusDates, currentStatus }) => {
//   const timelineSteps = [
//     { key: "pending_date", label: "Pending", status: "Pending" },
//     { key: "processing_date", label: "Processing", status: "Processing" },
//     { key: "shipping_date", label: "Shipping", status: "Shipping" },
//     { key: "delivered_date", label: "Delivered", status: "Delivered" },
//   ];

//   return (
//     <div className="mt-4 p-4 bg-gray-50 rounded-xl">
//       <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
//         <Calendar size={16} />
//         Status Timeline
//       </h4>
//       <div className="space-y-2">
//         {timelineSteps.map((step, index) => {
//           const date = statusDates[step.key as keyof ProductStatusDates];
//           const isActive = date !== undefined;
//           const isCurrent = step.status === currentStatus;

//           return (
//             <div
//               key={step.key}
//               className={`flex items-center gap-3 p-2 rounded-lg transition-all ${
//                 isActive ? "bg-white shadow-sm" : "opacity-50"
//               } ${isCurrent ? "ring-2 ring-blue-400" : ""}`}
//             >
//               <div
//                 className={`w-3 h-3 rounded-full ${
//                   isActive ? "bg-green-500" : "bg-gray-300"
//                 }`}
//               />
//               <span
//                 className={`text-sm font-medium flex-1 ${
//                   isActive ? "text-gray-800" : "text-gray-500"
//                 }`}
//               >
//                 {step.label}
//               </span>
//               {date && (
//                 <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
//                   {date}
//                 </span>
//               )}
//             </div>
//           );
//         })}
//       </div>
//     </div>
//   );
// };

const StatusTimeline: React.FC<{
  statusDates: Record<string, string | undefined>;
  currentStatus: string;
  isVendor: Boolean;
}> = ({ statusDates, currentStatus, isVendor }) => {
  const timelineSteps = [
    { label: "Pending", status: "pending" },
    { label: "Processing", status: "Processing" },
    { label: "Shipping", status: "Shipping" },
    { label: "Delivered", status: "Delivered" },
  ];

  return (
    <div className="mt-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
        <Calendar size={14} className="text-slate-500" />
        {isVendor ? "Vendor Status Timeline" : "Product Status Timeline"}
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {timelineSteps.map((step) => {
          const date = statusDates[step.status];
          const isActive = !!date;
          const isCurrent = step.status === currentStatus;

          return (
            <div
              key={step.status}
              className={`flex flex-col p-2.5 rounded-lg border transition-all ${isActive
                ? "bg-white border-slate-200 shadow-2xs"
                : "bg-slate-100/50 border-slate-100 opacity-60"
                } ${isCurrent ? "ring-2 ring-blue-500/30 border-blue-400" : ""}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`w-2 h-2 rounded-full ${isActive ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                />
                <span
                  className={`text-xs font-semibold ${isActive ? "text-slate-900" : "text-slate-500"
                    }`}
                >
                  {step.label}
                </span>
              </div>
              <span className="text-[11px] text-slate-500 truncate">
                {date ? new Date(date).toLocaleDateString() : "Pending"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const WarehouseSelection: React.FC<{
  product: any;
  onWarehouseChange: (productId: string, warehouse: string) => void;
  onWarehouseConfirm: (productId: string, vendor: any, warehouse: any) => void;
  warehouseOptions: any;
  isVendorConfirmed: boolean;
}> = ({
  product,
  onWarehouseChange,
  onWarehouseConfirm,
  warehouseOptions,
  isVendorConfirmed,
}) => {
    const [selectedWarehouse, setSelectedWarehouse] = useState(
      product?.warehouse || "",
    );

    const handleWarehouseChange = (warehouse: any) => {
      const cleanWarehouse = typeof warehouse === "object" && warehouse !== null
        ? (warehouse.target?.value ?? warehouse.value ?? "")
        : (warehouse ?? "");
      setSelectedWarehouse(cleanWarehouse);
      onWarehouseChange(product.id, cleanWarehouse);
    };

    const warehouseSelectOptions = React.useMemo(() => {
      if (product?.warehouseConfirmed) {
        return [
          {
            value: String(product?.warehouse_data?.warehouse?.id || ""),
            label: product?.warehouse_data?.warehouse?.name || "Confirmed Warehouse",
          },
        ];
      }
      const list = [
        { value: "", label: !isVendorConfirmed ? "Assign Vendor First" : "Select Warehouse" },
      ];
      if (isVendorConfirmed && warehouseOptions) {
        warehouseOptions.forEach((warehouse: any) => {
          list.push({
            value: String(warehouse?.id),
            label: warehouse?.name,
          });
        });
      }
      return list;
    }, [product?.warehouseConfirmed, product?.warehouse_data, isVendorConfirmed, warehouseOptions]);

    return (
      <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 flex flex-col justify-between h-full">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold flex items-center justify-center">2</span>
              <span>Warehouse Assignment</span>
            </label>
            {product.warehouseConfirmed && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Check size={11} className="mr-1" />
                Confirmed
              </span>
            )}
          </div>

          <SelectInput
            value={selectedWarehouse}
            onChange={(val) => handleWarehouseChange(String(val ?? ""))}
            disabled={!isVendorConfirmed || product.warehouseConfirmed}
            options={warehouseSelectOptions}
            placeholder={!isVendorConfirmed ? "Assign Vendor First" : "Select Warehouse"}
            triggerClassName="h-9 px-3 rounded-lg text-xs"
          />
        </div>

        <div className="mt-3">
          {!product.warehouseConfirmed && isVendorConfirmed && (
            <button
              type="button"
              onClick={() =>
                onWarehouseConfirm(
                  product.id,
                  product.vendor_data?.vendor?.id,
                  selectedWarehouse,
                )
              }
              disabled={!selectedWarehouse}
              className={`w-full h-8 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-2xs ${!selectedWarehouse
                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
                }`}
            >
              <Check size={14} />
              Confirm Warehouse
            </button>
          )}

          {!isVendorConfirmed && (
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/80 h-8 px-2 rounded-lg">
              <AlertCircle size={13} />
              <span>Please confirm vendor first</span>
            </div>
          )}

          {product.warehouseConfirmed && (
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500 bg-slate-100 h-8 px-2 rounded-lg">
              <Lock size={12} />
              <span>Warehouse locked</span>
            </div>
          )}
        </div>
      </div>
    );
  };

const VendorSelection: React.FC<{
  product: any;
  onVendorChange: (productId: string, vendor: string) => void;
  onVendorConfirm: (productId: string, vendor: any) => void;
  vendorOptions: any;
}> = ({ product, onVendorChange, onVendorConfirm, vendorOptions }) => {
  const [selectedVendor, setSelectedVendor] = useState(
    product?.vendor_data?.vendor?.id || "",
  );

  useEffect(() => {
    if (
      !product?.vendorConfirmed &&
      !selectedVendor &&
      Array.isArray(vendorOptions) &&
      vendorOptions.length === 1 &&
      vendorOptions[0]?.vendor
    ) {
      const firstVendorId = String(vendorOptions[0].vendor);
      setSelectedVendor(firstVendorId);
      onVendorChange(product.id, firstVendorId);
    }
  }, [product?.vendorConfirmed, product?.id, selectedVendor, vendorOptions, onVendorChange]);

  const handleVendorChange = (vendor: any) => {
    const cleanVendor = typeof vendor === "object" && vendor !== null
      ? (vendor.target?.value ?? vendor.value ?? "")
      : (vendor ?? "");
    setSelectedVendor(cleanVendor);
    onVendorChange(product.id, cleanVendor);
  };

  const vendorSelectOptions = React.useMemo(() => {
    if (product?.vendorConfirmed) {
      return [
        {
          value: String(product?.vendor_data?.vendor?.id || ""),
          label: product?.vendor_data?.vendor?.vendor_name || "Confirmed Vendor",
        },
      ];
    }
    const list = [{ value: "", label: "Select Vendor" }];
    if (vendorOptions) {
      vendorOptions.forEach((vendor: any) => {
        list.push({
          value: String(vendor?.vendor),
          label: vendor?.vendor_name,
        });
      });
    }
    return list;
  }, [product?.vendorConfirmed, product?.vendor_data, vendorOptions]);

  return (
    <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center">1</span>
            <span>Vendor Assignment</span>
          </label>
          {product.vendorConfirmed && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Check size={11} className="mr-1" />
              Confirmed
            </span>
          )}
        </div>

        <SelectInput
          value={selectedVendor}
          onChange={(val) => handleVendorChange(String(val ?? ""))}
          disabled={product.vendorConfirmed && orderData.status !== "inquiry"}
          options={vendorSelectOptions}
          placeholder="Select Vendor"
          triggerClassName="h-9 px-3 rounded-lg text-xs"
        />
      </div>

      <div className="mt-3">
        {!product.vendorConfirmed && (
          <div className="space-y-1.5">
            {selectedVendor && (
              <div className="flex items-center justify-center gap-1 text-[16px] font-semibold text-emerald-700 animate-pulse">
                <span className="inline-block animate-bounce">👇</span>
                <span>Please confirm vendor</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => onVendorConfirm(product.id, selectedVendor)}
              disabled={!selectedVendor}
              className={`w-full h-8 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-2xs ${!selectedVendor
                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-700 text-white ring-2 ring-emerald-400/60 ring-offset-1 shadow-md shadow-emerald-500/20"
                }`}
            >
              <Check size={14} />
              <span>Confirm Vendor</span>
            </button>
          </div>
        )}

        {product.vendorConfirmed && (
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-500 bg-slate-100 h-8 px-2 rounded-lg">
            <Lock size={12} />
            <span>Vendor confirmed</span>
          </div>
        )}
      </div>
    </div>
  );
};

// Status Progression Component
const StatusProgression: React.FC<{
  product: any;
  onStatusChange: (productId: string, status: Product["status"]) => void;
  onCancelOrder: (productId: string) => void;
}> = ({ product, onStatusChange, onCancelOrder }) => {
  const currentStatus = product?.status;
  const nextStatus =
    statusProgression[currentStatus as keyof typeof statusProgression];
  const canProgress =
    nextStatus && !["Delivered", "Cancelled"].includes(currentStatus);

  const isAssignmentComplete =
    product?.vendorConfirmed && product?.warehouseConfirmed;

  return (
    <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 flex flex-col justify-between h-full">
      <div>
        <label className="block text-xs font-bold text-slate-800 mb-2">
          <span className="w-4 h-4 inline-flex items-center justify-center rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold mr-1.5">3</span>
          Status Progression
        </label>

        <div className="flex items-center justify-between bg-white border border-slate-200 py-1.5 px-3 rounded-lg shadow-2xs">
          <StatusBadge status={currentStatus} />
          {canProgress && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <ArrowRight size={13} className="text-slate-400" />
              <span>{nextStatus}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {canProgress ? (
          <button
            type="button"
            onClick={() =>
              onStatusChange(product.id, nextStatus as Product["status"])
            }
            disabled={!isAssignmentComplete}
            className={`w-full h-8 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-2xs ${!isAssignmentComplete
              ? "bg-slate-200 text-slate-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
          >
            <ArrowRight size={14} />
            Advance to {nextStatus}
          </button>
        ) : (
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-600 bg-slate-100 h-8 px-2 rounded-lg">
            {currentStatus === "Delivered" ? (
              <>
                <CheckCircle size={13} className="text-emerald-600" />
                <span>Order Completed</span>
              </>
            ) : (
              <>
                <XCircle size={13} className="text-rose-600" />
                <span>Final Status ({currentStatus})</span>
              </>
            )}
          </div>
        )}

        {!isAssignmentComplete && canProgress && (
          <p className="text-[10px] text-center text-amber-700 font-medium">
            {!product?.vendorConfirmed && !product?.warehouseConfirmed
              ? "Assign vendor & warehouse first"
              : !product?.vendorConfirmed
                ? "Vendor assignment required"
                : "Warehouse assignment required"}
          </p>
        )}

        {!["Delivered", "Cancelled"].includes(currentStatus) && (
          <button
            type="button"
            onClick={() => onCancelOrder(product.id)}
            className="w-full h-8 px-3 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 transition-all flex items-center justify-center gap-1.5"
          >
            <XCircle size={13} />
            Cancel Product
          </button>
        )}
      </div>
    </div>
  );
};

// Main Component

const ProductCard: React.FC<{
  product: any;
  onVendorChange: (productId: string, vendor: string) => void;
  onVendorConfirm: (productId: string, vendor: any) => void;
  onWarehouseChange: (productId: string, warehouse: string) => void;
  onWarehouseConfirm: (productId: string, vendor: any, warehouse: any) => void;
  onStatusChange: (productId: string, status: Product["status"]) => void;
  onCancelOrder: (productId: string) => void;
  onAddContainer?: (productId: string, containerId: string) => Promise<boolean>;
  onViewStatus?: (containerId: string) => void;
  vendorOptionsMap: any;
  warehouseOptions: any;
  permissions: any;
  orderStatus?: string;
  defaultExpanded?: boolean;
}> = ({
  product,
  onVendorChange,
  onVendorConfirm,
  onWarehouseChange,
  onWarehouseConfirm,
  onStatusChange,
  onCancelOrder,
  onAddContainer,
  onViewStatus,
  vendorOptionsMap,
  warehouseOptions,
  orderStatus = "",
  defaultExpanded = false,
}) => {
    // ✅ NEW: collapsed state (1st product open by default)
    const [isExpanded, setIsExpanded] = React.useState(defaultExpanded);
    const [isContainerDialogOpen, setIsContainerDialogOpen] = React.useState(false);
    const [tempContainerId, setTempContainerId] = React.useState("");

    const statusDates = product?.order_tracking_data?.reduce(
      (acc, item) => {
        acc[item.status] = item.created_at;
        return acc;
      },
      {} as Record<string, string>,
    );
    const statusVendorDates = product?.vendor_order_tracking_data?.reduce(
      (acc, item) => {
        acc[item.status] = item.created_at;
        return acc;
      },
      {} as Record<string, string>,
    );

    return (
      <div className="w-full bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 hover:border-slate-300 transition-all duration-200">
        {/* Header Section: Thumbnail + Title + Code + Container + Total + Toggle */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 flex-1 min-w-0">
            <img
              src={
                product?.variant_image?.startsWith("http")
                  ? product.variant_image.replace(/^http:\/\//i, "https://")
                  : IMAGE + product?.variant_image
              }
              alt={product.variant_name}
              referrerPolicy="no-referrer"
              onClick={() => {
                if (product?.product) {
                  const base = window.location.pathname.includes("/subadmin/")
                    ? "/dashboard/subadmin/product"
                    : "/dashboard/admin/product";
                  window.open(`${base}/${product.product}`, "_blank");
                }
              }}
              className={`w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-xl border border-slate-200 flex-shrink-0 ${product?.product ? "cursor-pointer hover:opacity-85 transition-opacity" : ""
                }`}
            />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3
                  onClick={() => {
                    if (product?.product) {
                      const base = window.location.pathname.includes("/subadmin/")
                        ? "/dashboard/subadmin/product"
                        : "/dashboard/admin/product";
                      window.open(`${base}/${product.product}`, "_blank");
                    }
                  }}
                  title={product?.product ? "View Product Details" : undefined}
                  className={`font-bold text-slate-900 text-base sm:text-lg leading-tight truncate inline-flex items-center gap-1.5 ${product?.product
                    ? "cursor-pointer hover:text-indigo-600 hover:underline transition-colors"
                    : ""
                    }`}
                >
                  <span>{product?.variant_name}</span>
                  {product?.product && (
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </h3>
                <StatusBadge status={product?.status} />
              </div>

              {/* Product Code & Container ID prominently aligned in the header */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-md">
                  <Hash size={12} className="text-slate-400" />
                  <span>{product.product_code}</span>
                </span>

                {product?.container_id ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-md">
                    <Ship size={12} className="text-blue-600" />
                    <span>Container: {product.container_id}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setTempContainerId(product.container_id);
                        setIsContainerDialogOpen(true);
                      }}
                      className="text-slate-400 hover:text-blue-700 transition-colors p-0.5"
                      title="Edit Container ID"
                    >
                      <Edit3 size={11} />
                    </button>
                    {onViewStatus && (
                      <button
                        type="button"
                        onClick={() => onViewStatus(product.container_id)}
                        className="text-slate-400 hover:text-blue-700 transition-colors p-0.5"
                        title="View Status Timeline"
                      >
                        <Clock size={11} />
                      </button>
                    )}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {/* Right side: Quick Total & Toggle Button */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 w-full sm:w-auto flex-shrink-0">
            <div className="text-left sm:text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total</span>
              <span className="font-extrabold text-slate-900 text-base sm:text-lg">
                {product?.currency_name || "XOF"} {formatPrice(product.quantity * product.price)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-150 bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-2xs whitespace-nowrap"
            >
              {isExpanded ? (
                <>
                  <ChevronUp size={14} className="text-slate-500" />
                  <span>Hide Details</span>
                </>
              ) : (
                <>
                  <ChevronDown size={14} className="text-slate-500" />
                  <span>View Details</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* FULL-WIDTH Collapsible Section (Spans under the image across the entire card width!) */}
        {isExpanded && (
          <div className="space-y-4 pt-4 mt-4 border-t border-slate-100">
            {/* Calculation / Pricing Strip */}
            <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
                {/* Quantity */}
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Quantity</span>
                  <span className="font-bold text-slate-900 text-sm">{product.quantity} units</span>
                </div>

                <span className="text-slate-400 font-bold text-base hidden sm:inline">×</span>

                {/* Unit Price */}
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Unit Price</span>
                  {product?.currency_name && product.currency_name !== "XOF" ? (
                    <div>
                      <span className="font-bold text-slate-900 text-sm">
                        {product.currency_name} {formatPrice(product?.price?.toString())}
                      </span>
                      <span className="text-[11px] text-slate-500 ml-1">
                        (XOF {formatPrice(product?.product_cfa_price?.toString())})
                      </span>
                    </div>
                  ) : (
                    <span className="font-bold text-slate-900 text-sm">
                      XOF {formatPrice(product?.price?.toString())}
                    </span>
                  )}
                </div>

                <span className="text-slate-400 font-bold text-base hidden sm:inline">=</span>

                {/* Subtotal */}
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Item Total</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {product?.currency_name || "XOF"} {formatPrice(product.quantity * product.price)}
                  </span>
                </div>

                <span className="text-slate-400 font-bold text-base hidden sm:inline">+</span>

                {/* Shipping Method & Fee */}
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Truck size={11} className="text-slate-400" />
                    <span>Shipping ({product?.shipping_via || "Standard"})</span>
                  </span>
                  <span className="font-bold text-slate-900 text-sm">
                    {product?.product_shipping_price
                      ? `${product.currency_name || "CFA"} ${formatPrice(product.product_shipping_price)}`
                      : <span className="text-emerald-600 font-semibold text-xs">Free</span>}
                  </span>
                </div>
              </div>

              {/* Total highlight */}
              <div className="flex items-center gap-3 sm:pl-5 sm:border-l border-slate-200">
                <div className="text-left sm:text-right">
                  <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">Total Amount</span>
                  <span className="font-black text-blue-900 text-lg sm:text-xl">
                    {product?.currency_name || "XOF"} {formatPrice(product.quantity * product.price)}
                  </span>
                </div>
              </div>
            </div>

            {/* Vendor / Warehouse / Status - Generous space across full width */}
            {orderStatus === "inquiry" || orderStatus === "failed" ? (
              <div className="flex items-center justify-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 py-3 px-4 rounded-xl">
                <AlertCircle size={16} className="text-amber-600" />
                <span>
                  {orderStatus === "inquiry"
                    ? "Order is in inquiry status - Awaiting confirmation before assignment"
                    : "Order is in failed status - Cannot assign vendor and warehouse"}
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <VendorSelection
                  product={product}
                  onVendorChange={onVendorChange}
                  onVendorConfirm={onVendorConfirm}
                  vendorOptions={vendorOptionsMap[product.id] || []}
                />
                <WarehouseSelection
                  product={product}
                  onWarehouseChange={onWarehouseChange}
                  onWarehouseConfirm={onWarehouseConfirm}
                  warehouseOptions={warehouseOptions}
                  isVendorConfirmed={product?.vendorConfirmed || false}
                />
                <StatusProgression
                  product={product}
                  onStatusChange={onStatusChange}
                  onCancelOrder={onCancelOrder}
                />
              </div>
            )}

            {/* Status Timelines across full width */}
            {!product?.vendorConfirmed && (
              <StatusTimeline
                statusDates={statusDates}
                currentStatus={product.status}
                isVendor={false}
              />
            )}
            {product?.vendorConfirmed && (
              <div className="grid grid-cols-1 gap-4">
                {/* <StatusTimeline
                  statusDates={statusVendorDates}
                  currentStatus={product.vendor_status}
                  isVendor={true}
                /> */}
                <StatusTimeline
                  statusDates={statusDates}
                  currentStatus={product.status}
                  isVendor={false}
                />
              </div>
            )}

            {/* Bottom Hide Details button */}
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setIsExpanded(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-all shadow-2xs"
              >
                <ChevronUp size={14} className="text-slate-400" />
                <span>Hide Details</span>
              </button>
            </div>
          </div>
        )}

        {/* Container ID Modal */}
        {isContainerDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-5 w-full max-w-sm animate-in fade-in zoom-in-95 duration-150">
              <h3 className="text-base font-bold text-slate-900 mb-2">Add Container ID</h3>
              <p className="text-xs text-slate-500 mb-3.5">Assign or update the container ID for this product.</p>
              <input
                type="text"
                value={tempContainerId}
                onChange={(e) => setTempContainerId(e.target.value)}
                placeholder="Enter container ID..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary mb-4"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsContainerDialogOpen(false)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!tempContainerId.trim()) return;
                    if (onAddContainer) {
                      const success = await onAddContainer(product.id, tempContainerId);
                      if (success) {
                        setIsContainerDialogOpen(false);
                        setTempContainerId("");
                      }
                    }
                  }}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors shadow-2xs"
                >
                  Save Container
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

const OrderDetailsPage: React.FC<{ orderId?: string; permissions?: any; userRole?: any }> = ({
  orderId: propOrderId,
  permissions,
  userRole,
}) => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(true);
  const [isSameContainer, setIsSameContainer] = useState<boolean | null>(null);
  const [containerId, setContainerId] = useState<string>("");
  const [orderStatusDate, setOrderStatusDate] = useState<string>(
    orderData.orderStatusDate,
  );
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [orderDetail, setOrderDetail] = useState<any>({});
  const [orderPromocode, setOrderPromocode] = useState<any>({});
  const [vendorOptionsMap, setVendorOptionsMap] = useState<
    Record<number, string[]>
  >({});
  const [warehoursOptionsMap, setWarehoursOptionsMap] = useState<
    Record<number, string[]>
  >({});
  const [orderStatus, setOrderStatus] = useState<Order["status"]>(
    orderDetail?.order_status,
  );
  console.log(orderDetail, orderStatus, "orderDetail123");
  const [save, setSave] = useState(false);

  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [timelineData, setTimelineData] = useState<any>(null);
  const [isLoadingTimeline, setIsLoadingTimeline] = useState(false);

  const [productToCancel, setProductToCancel] = useState<Product | null>(null);
  const params = useParams<{ id?: string; subtab?: string }>();
  const activeOrderId = propOrderId || params?.id;
  const { toast } = useToast();
  console.log({ propOrderId, params, activeOrderId }, "activeOrderId");
  const dispatch = useDispatch();

  const handleContainerSubmit = async () => {
    if (!containerId.trim()) {
      toast({
        title: "Error",
        description: "Please enter a container ID",
        variant: "destructive",
      });
      return;
    }
    try {
      const productIds = products.map(p => p.id);
      const resData = await container_added_in_order({
        id: productIds,
        container_id: containerId,
        is_container_same: true
      });

      if (resData?.status === 200) {
        setSave(!save);
        toast({
          title: "Success",
          description: "Container ID saved successfully",
        });
        setContainerId("");
        setIsSameContainer(null);
      } else {
        toast({
          title: "Error",
          description: resData?.message || "Failed to add container",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add container",
        variant: "destructive",
      });
    }
  };

  const handleSingleContainerSubmit = async (productId: string, containerIdStr: string) => {
    try {
      const resData = await container_added_in_order({
        id: productId,
        container_id: containerIdStr,
        is_container_same: false
      });

      if (resData?.status === 200) {
        setSave(!save);
        toast({
          title: "Success",
          description: "Container ID saved successfully",
        });
        return true;
      } else {
        toast({
          title: "Error",
          description: resData?.message || "Failed to add container",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add container",
        variant: "destructive",
      });
      return false;
    }
  };
  const {
    order_detail_admin,
    variant_vendor_list,
    vendor_order_assign,
    variant_order_status_update,
    order_status_update,
    warehouse_order_assign,
    container_added_in_order,
    container_status_view,
  } = bindActionCreators(Action, dispatch);
  const { warehouse_list } = bindActionCreators(WarAction, dispatch);

  const handleViewStatus = async (containerIdStr: string) => {
    setIsLoadingTimeline(true);
    setIsTimelineOpen(true);
    setTimelineData(null);
    try {
      const res = await container_status_view({ container_id: containerIdStr });

      // Determine where the actual payload is (handling Axios wrapping and nested backend { data: {} } structures)
      const apiResponse = res?.data || res;
      const payload = apiResponse?.data?.shipment ? apiResponse.data : apiResponse;

      if (res?.status === 200 || payload?.success) {
        setTimelineData(payload);
      } else {
        toast({
          title: "Error",
          description: payload?.message || "Failed to load container status",
          variant: "destructive",
        });
        setIsTimelineOpen(false);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load container status",
        variant: "destructive",
      });
      setIsTimelineOpen(false);
    } finally {
      setIsLoadingTimeline(false);
    }
  };

  useEffect(() => {
    const wareHouseData = async () => {
      const resData = await warehouse_list();
      if (resData?.status === 200) {
        setWarehoursOptionsMap(resData?.data?.data);
      }
    };
    wareHouseData();
  }, []);
  useEffect(() => {
    if (orderDetail?.order_status) {
      setOrderStatus(orderDetail?.order_status);
    }
  }, [orderDetail]);
  useEffect(() => {
    if (activeOrderId) {
      const orderData = async () => {
        const resData = await order_detail_admin({ order: activeOrderId });
        try {
          if (resData?.status === 200) {
            // console.log(resData)
            setProducts(resData?.data?.product_data);
            setOrderDetail(resData?.data?.data);
            setOrderPromocode(resData?.data?.promocode_data);
            resData?.data?.product_data?.forEach(async (item: any) => {
              if (!item.vendorConfirmed) {
                console.log(!item.vendorConfirmed, "New Vendor Details");
                const vendorRes = await variant_vendor_list({
                  variant: item?.variant,
                });
                if (vendorRes?.status === 200) {
                  setVendorOptionsMap((prev) => ({
                    ...prev,
                    [item.id]: vendorRes?.data?.data, // store vendors for that variant
                  }));
                }
                // console.log(vendorRes , "New Vendor Details")
              }
            });
          }
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      };
      orderData();
    }
  }, [activeOrderId, save]);

  console.log(orderPromocode, "orderPromocode");

  // useEffect(()=>{
  //   if(products?.length > 0){

  //   }
  // },[products])

  const handleVendorChange = (productId: string, vendor: string) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === productId ? { ...product, vendor } : product,
      ),
    );
  };
  const handleWarehouseChange = (productId: string, warehouse: string) => {
    setProducts((prev) =>
      prev.map((product) =>
        product.id === productId ? { ...product, warehouse } : product,
      ),
    );
  };

  const handleVendorConfirm = async (productId: string, vendor: any) => {
    const cleanVendor = typeof vendor === "object" && vendor !== null
      ? (vendor.target?.value ?? vendor.value ?? vendor.id)
      : vendor;
    const resData = await vendor_order_assign({
      variant: productId,
      vendor: cleanVendor,
      order: activeOrderId,
    });

    if (resData?.status == 200) {
      setSave(!save);
      toast({
        title: "Vendor Assign Successfully",
        description: resData?.data?.message,
      });
    } else {
      toast({
        title: "Error",
        description: resData?.data?.message,
        variant: "destructive",
      });
    }

    // console.log(productId, vendor, "New Product Check", "123654");
    // setProducts((prev) =>
    //   prev.map((product) =>
    //     product.id === productId
    //       ? { ...product, vendorConfirmed: true }
    //       : product
    //   )
    // );
  };
  const handleWarehouseConfirm = async (
    productId: string,
    vendor: any,
    warehouse: any,
  ) => {
    const cleanVendor = typeof vendor === "object" && vendor !== null
      ? (vendor.target?.value ?? vendor.value ?? vendor.id)
      : vendor;
    const cleanWarehouse = typeof warehouse === "object" && warehouse !== null
      ? (warehouse.target?.value ?? warehouse.value ?? warehouse.id)
      : warehouse;
    const resData = await warehouse_order_assign({
      variant: productId,
      vendor: cleanVendor,
      warehouse: cleanWarehouse,
      order: activeOrderId,
    });

    if (resData?.status == 200) {
      setSave(!save);
      toast({
        title: "Warehouse Assign Successfully",
        description: resData?.data?.message,
      });
    } else {
      toast({
        title: "Error",
        description: resData?.data?.message,
        variant: "destructive",
      });
    }

    // console.log(productId, vendor, "New Product Check", "123654");
    // setProducts((prev) =>
    //   prev.map((product) =>
    //     product.id === productId
    //       ? { ...product, vendorConfirmed: true }
    //       : product
    //   )
    // );
  };

  const handleProductStatusChange = async (
    productId: string,
    status: Product["status"],
  ) => {
    console.log(productId, status, "Checkkkk");
    try {
      const resData = await variant_order_status_update({
        order: activeOrderId,
        variant: productId,
        status: status,
      });

      if (resData?.status === 200) {
        setSave(!save);
        toast({
          title: "Status Change Successfully",
          description: resData?.data?.message,
        });
      }
    } catch (error) {
      // console.error("Error submitting product:", error);
      toast({
        title: "Error",
        description: "Failed to status change. Please try again.",
        variant: "destructive",
      });

      // setProducts((prev) =>
      //   prev.map((product) => {
      //     if (product.id === productId) {
      //       const newStatusDates = { ...product.statusDates };
      //       const dateKey =
      //         `${status.toLowerCase()}_date` as keyof ProductStatusDates;
      //       newStatusDates[dateKey] = getCurrentDate();

      //       // Update status progression
      //       const newProgression = [...product.statusProgression];
      //       if (!newProgression.includes(status)) {
      //         newProgression.push(status);
      //       }

      //       return {
      //         ...product,
      //         status,
      //         statusDates: newStatusDates,
      //         statusProgression: newProgression,
      //       };
      //     }
      //     return product;
      //   })
      // );
    }
  };
  const handleCancelOrderClick = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      setProductToCancel(product);
      setCancelModalOpen(true);
    }
  };

  const handleCancelOrderConfirm = () => {
    if (productToCancel) {
      handleProductStatusChange(productToCancel.id, "Cancelled");
      setProductToCancel(null);
    }
  };

  const handleOrderStatusChange = async (status: Order["status"]) => {
    const resData = await order_status_update({
      status: status,
      order: activeOrderId,
    });
    try {
      if (resData?.status === 200) {
        setSave(!save);
        toast({
          title: "Status Change Successfully",
          description: resData?.data?.message,
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to status change. Please try again.",
        variant: "destructive",
      });
    }
    // setOrderStatus(status);
    // setOrderStatusDate(getCurrentDate());
  };

  const handleDownloadInvoice = () => {
    const currentOrder = {
      ...orderDetail,
      status: orderDetail?.order_status,
      orderStatusDate: orderStatusDate,
    };

    const invoiceHTML = generateInvoiceHTML(
      currentOrder,
      customerData,
      addressData,
      products,
      companyData,
    );

    const newWindow = window.open("", "_blank");
    if (newWindow) {
      newWindow.document.write(invoiceHTML);
      newWindow.document.close();
    }
  };

  const totalAmount = products.reduce(
    (sum, product) => sum + product.quantity * product.pricePerUnit,
    0,
  );
  const totalQuantity = products.reduce(
    (sum, product) => sum + product.quantity,
    0,
  );
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-6 animate-pulse"
            >
              <div className="h-12 bg-gray-200 rounded-full mb-4"></div>
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  const parsePrice = (value: any): number => {
    if (!value) return 0;
    // Remove ALL whitespace/non-breaking spaces, then parse
    return parseFloat(String(value).replace(/[\s\u00A0]/g, "")) || 0;
  };
  return (
    <div className="min-h-screen py-4 px-3 sm:py-6 sm:px-4">
      <div className="mx-auto">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const isSubAdmin = window.location.pathname.includes("/subadmin");
                navigate(isSubAdmin ? "/dashboard/subadmin/order" : "/dashboard/admin/order");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <ArrowLeft size={14} />
              <span>Back to Orders</span>
            </button>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                Order #{orderDetail?.order_id || activeOrderId || ""}
              </h1>
              {orderDetail?.order_status && (
                <StatusBadge status={orderDetail?.order_status} />
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadInvoice}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <Download size={14} className="text-slate-500" />
              <span>Download Invoice</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 lg:gap-6">
          <div className="xl:col-span-2 space-y-5">
            <InfoCard title="Product Details" icon={<Package size={20} />}>
              {/* Container Question Section (only when order is trackable) */}
              {orderDetail?.is_order_track === true && (
                <div className="mb-5 bg-slate-50/80 p-4 rounded-xl border border-slate-200/80">
                  <label className="block text-xs font-bold text-slate-800 mb-2">
                    Do all the products have the same container?
                  </label>
                  <div className="flex items-center gap-4 mb-3">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                      <input
                        type="radio"
                        name="sameContainer"
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500/20"
                        checked={isSameContainer === true}
                        onChange={() => setIsSameContainer(true)}
                      />
                      <span>Yes</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                      <input
                        type="radio"
                        name="sameContainer"
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500/20"
                        checked={isSameContainer === false}
                        onChange={() => setIsSameContainer(false)}
                      />
                      <span>No</span>
                    </label>
                  </div>

                  {isSameContainer && (
                    <div className="flex items-end gap-2.5 pt-1 animate-in fade-in duration-150">
                      <div className="flex-1 max-w-xs">
                        <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                          Container ID
                        </label>
                        <input
                          type="text"
                          value={containerId}
                          onChange={(e) => setContainerId(e.target.value)}
                          placeholder="Enter container ID..."
                          className="w-full h-8 px-3 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleContainerSubmit}
                        className="h-8 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-2xs"
                      >
                        Submit
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-4 w-full">
                {products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    defaultExpanded={index === 0}
                    onVendorChange={handleVendorChange}
                    onVendorConfirm={handleVendorConfirm}
                    onStatusChange={handleProductStatusChange}
                    onCancelOrder={handleCancelOrderClick}
                    onAddContainer={handleSingleContainerSubmit}
                    onViewStatus={handleViewStatus}
                    vendorOptionsMap={vendorOptionsMap}
                    permissions
                    onWarehouseChange={handleWarehouseChange}
                    onWarehouseConfirm={handleWarehouseConfirm}
                    warehouseOptions={warehoursOptionsMap}
                    orderStatus={orderDetail?.order_status}
                  />
                ))}
              </div>
            </InfoCard>
          </div>

          <div className="space-y-5">
            {/* Card 1: Order Information */}
            <InfoCard title="Order Information" icon={<Package size={20} />}>
              <div className="space-y-2">
                <InfoItem
                  label="Order ID"
                  value={orderDetail?.order_id}
                  valueClassName="font-mono text-blue-600 font-semibold"
                />

                <InfoItem
                  label="Order Date"
                  value={(() => {
                    try {
                      const [datePart, timeWithTz] = orderDetail?.created_at?.split("T") || [];
                      const [year, month, day] = datePart?.split("-") || [];
                      const timeOnly = timeWithTz?.split("+")[0]?.split(".")[0] || "";
                      return `${day}-${month}-${year} at ${timeOnly}`;
                    } catch (e) {
                      return orderDetail?.created_at || "N/A";
                    }
                  })()}
                  icon={<Calendar size={14} />}
                />
                <div className="border-t border-slate-100 pt-2 mt-2"></div>

                <InfoItem
                  label="Total Items"
                  value={products?.length}
                  valueClassName="font-semibold"
                />
                <InfoItem
                  label="Cargo Name"
                  value={orderDetail?.cargo?.cargo_name}
                  valueClassName="font-semibold"
                />
                <InfoItem
                  label="Cargo Email"
                  value={orderDetail?.cargo?.email}
                  valueClassName="font-semibold"
                />
                <InfoItem
                  label="Order Trackable"
                  value={
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-semibold capitalize ${orderDetail?.is_order_track === true
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                    >
                      {orderDetail?.is_order_track ? "Yes" : "No"}
                    </span>
                  }
                  valueClassName="font-semibold"
                />
                <InfoItem
                  label="Payment Type"
                  value={
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-semibold capitalize ${orderDetail?.payment_type === "cash"
                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                        : "bg-blue-50 text-blue-700 border border-blue-200"
                        }`}
                    >
                      {orderDetail?.payment_type}
                    </span>
                  }
                />

                <InfoItem
                  label="Payment ID"
                  value={
                    orderDetail?.payment_type === "cash" ? (
                      <span className="text-slate-400">-</span>
                    ) : (
                      <span className="font-mono text-slate-800">
                        {orderDetail?.payment_id || "-"}
                      </span>
                    )
                  }
                />

                {/* Order Status Management */}
                {orderDetail?.order_status && orderDetail?.order_status !== "inquiry" && orderDetail?.order_status !== "failed" && (
                  <div className="border-t border-slate-100 pt-3 mt-3">
                    <label className="block text-xs font-bold text-slate-800 mb-2">
                      Overall Order Status
                    </label>
                    <SelectInput
                      value={orderStatus}
                      onChange={(val) =>
                        handleOrderStatusChange(String(val) as Order["status"])
                      }
                      options={orderStatuses.map((status) => ({
                        value: status,
                        label: status,
                      }))}
                      placeholder="Select status"
                      triggerClassName="h-9 px-3 rounded-lg text-xs"
                    />
                  </div>
                )}
              </div>
            </InfoCard>

            {/* Card 2: Payment Breakdown */}
            <InfoCard title="Payment Breakdown" icon={<DollarSign size={20} />}>
              <div className="space-y-3">
                {/* Promocode Section - Only if used */}
                {orderPromocode?.promocode && (
                  <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center space-x-1.5">
                        <Tag className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-xs font-semibold text-emerald-800">
                          Promocode Applied
                        </span>
                      </div>
                      <span className="text-[11px] px-2 py-0.5 bg-emerald-600 text-white rounded-full font-bold">
                        -{orderPromocode?.discount}%
                      </span>
                    </div>
                    <div className="space-y-1">
                      <InfoItem
                        label="Code"
                        value={orderPromocode?.promocode?.toUpperCase()}
                        valueClassName="font-mono font-bold text-emerald-800 text-xs"
                      />
                      {orderPromocode?.influencer_name && (
                        <InfoItem
                          label="Influencer"
                          value={orderPromocode?.influencer_name}
                          valueClassName="text-emerald-700 text-xs font-medium"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Price Breakdown */}
                <div className="space-y-2">
                  {/* Original Amount - Only show if promocode is used */}
                  {orderDetail?.promocode &&
                    orderDetail?.original_total_amount ? (
                    <>
                      <InfoItem
                        label="Original Amount"
                        value={`${orderDetail?.currency_name} ${formatPrice(
                          parsePrice(orderDetail?.original_total_amount),
                        )}`}
                        valueClassName="text-slate-400 line-through"
                      />
                      <InfoItem
                        label="Discount Applied"
                        value={`-${formatPrice(
                          parsePrice(orderDetail?.original_total_amount) -
                          parsePrice(orderDetail?.original_amount_paid),
                        )} ${orderDetail?.currency_name}`}
                        valueClassName="text-emerald-600 font-semibold"
                      />
                      <InfoItem
                        label="Subtotal"
                        value={`${orderDetail?.currency_name} ${formatPrice(
                          parsePrice(orderDetail?.original_amount_paid),
                        )}`}
                        valueClassName="font-medium text-slate-900"
                      />
                      <div className="border-t border-slate-100 my-2"></div>
                    </>
                  ) : (
                    <InfoItem
                      label="Items Total"
                      value={`${orderDetail?.currency_name} ${formatPrice(
                        parsePrice(orderDetail?.original_total_amount || 0),
                      )} `}
                      valueClassName="font-medium"
                    />
                  )}

                  {/* Shipping Charges */}
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      Shipping Charges
                    </p>

                    {parsePrice(orderDetail?.air_shipping_price || 0) > 0 && (
                      <InfoItem
                        label={
                          <span className="flex items-center space-x-1.5">
                            <Plane className="w-3.5 h-3.5 text-blue-600" />
                            <span>Air Shipping</span>
                          </span>
                        }
                        value={`${orderDetail?.currency_name} ${formatPrice(
                          parsePrice(orderDetail?.air_shipping_price),
                        )}`}
                        valueClassName="text-blue-600 font-medium"
                      />
                    )}

                    {parsePrice(orderDetail?.ship_shipping_price || 0) > 0 && (
                      <InfoItem
                        label={
                          <span className="flex items-center space-x-1.5">
                            <Ship className="w-3.5 h-3.5 text-blue-600" />
                            <span>Ship Shipping</span>
                          </span>
                        }
                        value={`${orderDetail?.currency_name} ${formatPrice(
                          parsePrice(orderDetail?.ship_shipping_price),
                        )}`}
                        valueClassName="text-blue-600 font-medium"
                      />
                    )}
                    {parsePrice(orderDetail?.express_shipping_price || 0) > 0 && (
                      <InfoItem
                        label={
                          <span className="flex items-center space-x-1.5">
                            <Truck className="w-3.5 h-3.5 text-blue-600" />
                            <span>Express Shipping</span>
                          </span>
                        }
                        value={`${orderDetail?.currency_name} ${formatPrice(
                          parsePrice(orderDetail?.express_shipping_price),
                        )}`}
                        valueClassName="text-blue-600 font-medium"
                      />
                    )}
                    {parsePrice(orderDetail?.tax_price || 0) > 0 && (
                      <InfoItem
                        label={
                          <span className="flex items-center space-x-1.5">
                            <Truck className="w-3.5 h-3.5 text-blue-600" />
                            <span>
                              Payment Gateway Tax
                              {orderDetail?.tax_percentage
                                ? ` (${orderDetail.tax_percentage}%)`
                                : ""}
                            </span>
                          </span>
                        }
                        value={`${orderDetail?.currency_name} ${formatPrice(
                          parsePrice(orderDetail?.tax_price),
                        )}`}
                        valueClassName="text-blue-600 font-medium"
                      />
                    )}

                    {(orderDetail?.is_wallet_used || orderDetail?.wallet_data?.is_wallet_used) && (
                      <InfoItem
                        label={
                          <span className="flex items-center space-x-1.5">
                            <Wallet className="w-3.5 h-3.5 text-amber-600" />
                            <span>
                              Wallet Used
                              {(orderDetail?.wallet_transaction_ref ||
                                orderDetail?.wallet_data?.wallet_transaction_ref) && (
                                  <span className="text-[10px] font-mono text-slate-400 ml-1">
                                    ({orderDetail?.wallet_transaction_ref ||
                                      orderDetail?.wallet_data?.wallet_transaction_ref})
                                  </span>
                                )}
                            </span>
                          </span>
                        }
                        value={`-${orderDetail?.wallet_currency ||
                          orderDetail?.wallet_data?.wallet_currency ||
                          orderDetail?.currency_name
                          } ${formatPrice(
                            parsePrice(
                              orderDetail?.wallet_amount_used ??
                              orderDetail?.wallet_data?.wallet_amount_used ??
                              0
                            )
                          )}`}
                        valueClassName="text-amber-600 font-semibold"
                      />
                    )}

                    {parsePrice(orderDetail?.air_shipping_price || 0) === 0 &&
                      parsePrice(orderDetail?.express_shipping_price || 0) === 0 &&
                      parsePrice(orderDetail?.ship_shipping_price || 0) === 0 && (
                        <InfoItem
                          label="Shipping"
                          value="Free Shipping! 🎉"
                          valueClassName="text-emerald-600 font-semibold"
                        />
                      )}
                  </div>

                  {/* Grand Total */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 mt-3 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">Grand Total</span>
                    <span className="text-xl font-bold text-slate-900">
                      {orderDetail?.currency_name} {formatPrice(parsePrice(orderDetail?.total_price))}
                    </span>
                  </div>

                  {/* Savings Summary */}
                  {orderDetail?.promocode && (
                    <div className="bg-emerald-50 border border-emerald-200/80 rounded-xl p-3 mt-2 flex items-center justify-between">
                      <div className="flex items-center space-x-1.5">
                        <TrendingDown className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-semibold text-emerald-800">
                          Total Savings
                        </span>
                      </div>
                      <span className="text-sm font-bold text-emerald-700">
                        {orderDetail?.currency_name}{" "}
                        {formatPrice(
                          parsePrice(orderDetail?.original_total_amount) -
                          parsePrice(orderDetail?.original_amount_paid),
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </InfoCard>

            {/* Bank Details */}
            {orderDetail?.bank_detail && (
              <InfoCard title="Bank Details" icon={<CreditCard size={20} />}>
                <div className="space-y-2">
                  <InfoItem
                    label="Bank Name"
                    value={orderDetail.bank_detail.bank_name}
                  />
                  <InfoItem
                    label="Holder Name"
                    value={orderDetail.bank_detail.holder_name}
                  />
                  <InfoItem
                    label="Account Number"
                    value={orderDetail.bank_detail.account_number}
                    valueClassName="font-mono text-blue-600 font-semibold"
                  />
                  <InfoItem
                    label="Branch Name"
                    value={orderDetail.bank_detail.branch_name}
                  />
                  <InfoItem
                    label="Branch Code"
                    value={orderDetail.bank_detail.branch_code}
                    valueClassName="font-mono"
                  />
                </div>
              </InfoCard>
            )}

            <InfoCard title="Customer Details" icon={<User size={20} />}>
              <div className="space-y-2">
                <InfoItem
                  label="Full Name"
                  value={orderDetail?.customer?.name || "-"}
                />
                <InfoItem
                  label="Email Address"
                  value={orderDetail?.customer?.email || "-"}
                  icon={<Mail size={14} />}
                />
                <InfoItem
                  label="Phone Number"
                  value={
                    orderDetail?.customer?.mobileNumber
                      ? `${orderDetail?.customer?.countryCode || ""} ${orderDetail?.customer?.mobileNumber}`.trim()
                      : "-"
                  }
                  icon={<Phone size={14} />}
                />
                <InfoItem
                  label="Country"
                  value={orderDetail?.customer?.country || "-"}
                />
                <InfoItem
                  label="Gender"
                  value={orderDetail?.customer?.gender || "-"}
                />
                <InfoItem
                  label="Device"
                  value={
                    orderDetail?.customer?.deviceType
                      ? `${orderDetail.customer.deviceType.toUpperCase()}${orderDetail.customer.deviceId
                        ? ` (${orderDetail.customer.deviceId})`
                        : ""
                      }`
                      : "-"
                  }
                />
                <InfoItem
                  label="Account Status"
                  value={
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-semibold ${orderDetail?.customer?.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                    >
                      {orderDetail?.customer?.status || "-"}
                    </span>
                  }
                />
              </div>
            </InfoCard>

            <InfoCard title="Delivery Address" icon={<MapPin size={20} />}>
              <div className="space-y-2">
                <InfoItem
                  label="Country"
                  value={orderDetail?.customer_address?.country}
                />
                <InfoItem
                  label="Address Line"
                  value={orderDetail?.customer_address?.street_address}
                />
                <InfoItem
                  label="City"
                  value={orderDetail?.customer_address?.city}
                />
                <InfoItem
                  label="State/Province"
                  value={orderDetail?.customer_address?.region}
                />
                <InfoItem
                  label="Postal Code"
                  value={orderDetail?.customer_address?.postal_code}
                />
              </div>
            </InfoCard>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 text-center">
              <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">
                Current Order Status
              </h3>
              <div className="flex justify-center">
                <StatusBadge status={orderDetail?.order_status} />
              </div>
            </div>
          </div>
        </div>

        {/* Cancel Confirmation Modal */}
        <CancelConfirmationModal
          isOpen={cancelModalOpen}
          onClose={() => {
            setCancelModalOpen(false);
            setProductToCancel(null);
          }}
          onConfirm={handleCancelOrderConfirm}
          productName={productToCancel?.name || ""}
          productCode={productToCancel?.code || ""}
        />

        {/* Timeline Dialog */}
        <Dialog open={isTimelineOpen} onOpenChange={setIsTimelineOpen}>
          <DialogContent className="max-w-2xl w-[92vw] sm:w-[60vw] rounded-2xl p-6">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-600" />
                Container Status Timeline
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              {isLoadingTimeline ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : timelineData?.shipment ? (
                <div className="space-y-6">
                  <div className="flex justify-between items-start bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <div>
                      <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Container ID</p>
                      <p className="font-bold text-lg text-gray-900 leading-none">{timelineData.container_number}</p>
                      {timelineData.shipment?.carrier?.name && (
                        <div className="mt-1.5 flex items-center gap-2">
                          <span className="text-xs text-gray-600 bg-white px-2 py-0.5 rounded border shadow-sm flex items-center">
                            <span className="font-semibold mr-1">Carrier:</span> {timelineData.shipment.carrier.name}
                            {timelineData.shipment.carrier.scac && <span className="text-gray-400 ml-1">({timelineData.shipment.carrier.scac})</span>}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="text-right flex flex-col items-end gap-1.5">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 uppercase tracking-wider">
                        {timelineData.status}
                      </span>
                      {timelineData.shipment?.co2_emission && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          CO₂: {timelineData.shipment.co2_emission}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="relative mt-8 mb-6 px-1 md:px-2">
                    {/* The connecting line */}
                    <div className="absolute top-3 left-[16%] right-[16%] h-1 bg-gray-200 rounded-full">
                      <div className="absolute top-0 left-0 h-1 bg-blue-500 rounded-full transition-all duration-1000" style={{ width: `${timelineData.shipment.transit_percentage}%` }}></div>
                    </div>

                    <div className="relative flex justify-between gap-3">
                      {/* Loading Port */}
                      <div className="relative w-1/3 flex flex-col items-center text-center">
                        <div className="w-6 h-6 bg-blue-50 rounded-full border-2 border-blue-500 flex items-center justify-center shadow-sm z-10 mb-3">
                          <MapPin className="w-3 h-3 text-blue-600" />
                        </div>
                        <div className="bg-white p-2.5 border border-gray-100 rounded-xl shadow-sm w-full transition-shadow hover:shadow-md">
                          <p className="text-[9px] font-bold text-blue-600 uppercase tracking-wider mb-1.5">Port of Loading</p>
                          <p className="text-xs font-semibold text-gray-900 line-clamp-2 min-h-[32px] leading-tight" title={timelineData.shipment.port_of_loading?.name}>
                            {timelineData.shipment.port_of_loading?.name}
                            {timelineData.shipment.port_of_loading?.country?.name && <span className="text-gray-500 font-normal">, {timelineData.shipment.port_of_loading.country.name}</span>}
                          </p>
                          <div className="mt-2 text-[10px] text-gray-600 bg-gray-50 p-1.5 rounded-lg border border-gray-100">
                            {timelineData.shipment.port_of_loading?.date_of_loading
                              ? new Date(timelineData.shipment.port_of_loading.date_of_loading).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })
                              : 'Pending'}
                          </div>
                        </div>
                      </div>

                      {/* Transit Info */}
                      <div className="relative w-1/3 flex flex-col items-center text-center pt-6">
                        <div className="bg-blue-50/50 p-2.5 border border-blue-100 rounded-xl shadow-sm w-full">
                          <span className="text-[9px] font-bold text-blue-800 uppercase tracking-wider">In Transit</span>
                          <div className="flex flex-col xl:flex-row justify-between items-center mt-1 gap-0.5 px-0.5">
                            <span className="text-[10px] font-medium text-blue-600 whitespace-nowrap">{timelineData.shipment.transit_time} days</span>
                            <span className="text-xs font-bold text-blue-700">{timelineData.shipment.transit_percentage}%</span>
                          </div>
                        </div>
                      </div>

                      {/* Discharge Port */}
                      <div className="relative w-1/3 flex flex-col items-center text-center">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shadow-sm z-10 mb-3 ${timelineData.status === 'DISCHARGED' ? 'bg-blue-50 border-blue-500' : 'bg-gray-50 border-gray-300'}`}>
                          <MapPin className={`w-3 h-3 ${timelineData.status === 'DISCHARGED' ? 'text-blue-600' : 'text-gray-400'}`} />
                        </div>
                        <div className="bg-white p-2.5 border border-gray-100 rounded-xl shadow-sm w-full transition-shadow hover:shadow-md">
                          <p className={`text-[9px] font-bold uppercase tracking-wider mb-1.5 ${timelineData.status === 'DISCHARGED' ? 'text-blue-600' : 'text-gray-500'}`}>Port of Discharge</p>
                          <p className="text-xs font-semibold text-gray-900 line-clamp-2 min-h-[32px] leading-tight" title={timelineData.shipment.port_of_discharge?.name}>
                            {timelineData.shipment.port_of_discharge?.name}
                            {timelineData.shipment.port_of_discharge?.country?.name && <span className="text-gray-500 font-normal">, {timelineData.shipment.port_of_discharge.country.name}</span>}
                          </p>

                          <div className="mt-2 grid grid-cols-1 gap-1.5 text-left">
                            <div className="text-[9px] text-gray-600 bg-gray-50 p-1.5 rounded-lg border border-gray-100 flex flex-col xl:flex-row xl:justify-between xl:items-center gap-0.5">
                              <span className="text-gray-400 font-medium">Predicted:</span>
                              <span className="text-right">
                                {timelineData.shipment.port_of_discharge?.date_of_discharge_predicted
                                  ? new Date(timelineData.shipment.port_of_discharge.date_of_discharge_predicted).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })
                                  : 'Not predicted'}
                              </span>
                            </div>
                            <div className="text-[9px] text-gray-600 bg-gray-50 p-1.5 rounded-lg border border-gray-100 flex flex-col xl:flex-row xl:justify-between xl:items-center gap-0.5">
                              <span className="text-gray-400 font-medium">Actual:</span>
                              <span className={`text-right ${timelineData.shipment.port_of_discharge?.date_of_discharge ? 'font-medium text-gray-800' : ''}`}>
                                {timelineData.shipment.port_of_discharge?.date_of_discharge
                                  ? new Date(timelineData.shipment.port_of_discharge.date_of_discharge).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })
                                  : 'Pending'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-x-6 gap-y-1 pt-3 border-t border-gray-100 mt-4 text-[10px] text-gray-400">
                    {timelineData.shipment.created_at && (
                      <span className="flex items-center gap-1"><span className="font-medium">Created:</span> {new Date(timelineData.shipment.created_at).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}</span>
                    )}
                    {timelineData.shipment.updated_at && (
                      <span className="flex items-center gap-1"><span className="font-medium">Updated:</span> {new Date(timelineData.shipment.updated_at).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}</span>
                    )}
                    {timelineData.shipment.checked_at && (
                      <span className="flex items-center gap-1"><span className="font-medium">Checked:</span> {new Date(timelineData.shipment.checked_at).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}</span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">No timeline data available.</div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export { OrderDetailsPage };
export default OrderDetailsPage;
