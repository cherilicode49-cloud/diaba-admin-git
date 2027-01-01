import React from "react";
import { Store, Calendar, Phone, HelpCircle, Download, Globe } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DetailProfileHeader } from "@/components/common";
import { CustomerAnalytics, formatAmount } from "./types";

interface CustomerHeaderProps {
  customer: any;
  analytics: CustomerAnalytics | null;
  onOpenCalculations: () => void;
  onExportExcel: () => void;
}

export const CustomerHeader: React.FC<CustomerHeaderProps> = ({
  customer,
  analytics,
  onOpenCalculations,
  onExportExcel,
}) => {
  const navigate = useNavigate();

  return (
    <DetailProfileHeader
      backLabel="Back to Customers"
      onBack={() => navigate("/dashboard/admin/user")}
      avatar={{
        initial: customer?.name?.charAt(0)?.toUpperCase() || "C",
        bgColor: "bg-teal-700",
        badgeIcon: Store,
        badgeColor: "bg-emerald-500",
      }}
      title={customer?.name || "Customer Profile"}
      subtitle={customer?.email || "No email"}
      badges={[
        {
          label: customer?.status || "Active",
          color: customer?.status === "Active" ? "emerald" : "red",
        },
        {
          label: analytics?.isVolumeCustomer
            ? "Volume Customer"
            : "Regular Customer",
          color: analytics?.isVolumeCustomer ? "blue" : "slate",
        },
      ]}
      meta={[
        {
          icon: Calendar,
          text: `Joined ${
            customer?.created_at
              ? new Date(customer.created_at).toLocaleDateString()
              : "Recent"
          }`,
        },
        ...(customer?.mobileNumber
          ? [
              {
                icon: Phone,
                text: `${customer?.countryCode || ""} ${customer.mobileNumber}`,
              },
            ]
          : []),
      ]}
      actions={
        <>
          <button
            onClick={onOpenCalculations}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition-colors shadow-xs"
          >
            <HelpCircle className="w-4 h-4" /> B2B Parameters
          </button>
          <button
            onClick={onExportExcel}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition-colors shadow-xs"
          >
            <Download className="w-4 h-4" /> Export Excel
          </button>
        </>
      }
      bottomContent={
        analytics && Object.keys(analytics.currencyTotals).length > 0 ? (
          <div className="flex flex-wrap gap-2.5">
            {Object.entries(analytics.currencyTotals).map(
              ([currency, data]: any) => (
                <div
                  key={currency}
                  className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-1.5 text-xs"
                >
                  <Globe className="w-3.5 h-3.5 text-teal-600" />
                  <span className="font-semibold text-slate-900">
                    {currency}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500">
                    {data.orderCount} order
                    {data.orderCount !== 1 ? "s" : ""}
                  </span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {currency} {formatAmount(data.totalAmount)}
                  </span>
                </div>
              ),
            )}
          </div>
        ) : undefined
      }
    />
  );
};
