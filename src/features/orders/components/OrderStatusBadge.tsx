import React from "react";
import { CheckCircle, Clock, Package, XCircle, AlertTriangle } from "lucide-react";

interface OrderStatusBadgeProps {
  status?: string;
}

export const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({ status = "Pending" }) => {
  const s = String(status).toLowerCase();

  if (s.includes("complete") || s === "delivered") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
        <span>Completed</span>
      </span>
    );
  }

  if (s.includes("progress") || s === "processing") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
        <span>In Progress</span>
      </span>
    );
  }

  if (s.includes("fail") || s === "cancelled") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
        <span>Failed</span>
      </span>
    );
  }

  if (s.includes("confirm")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/80">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
        <span>Confirmed</span>
      </span>
    );
  }

  if (s.includes("inquiry")) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-yellow-50 text-yellow-700 border border-yellow-200/80">
        <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 shrink-0" />
        <span>Inquiry</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200/80">
      <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
      <span>Pending</span>
    </span>
  );
};
