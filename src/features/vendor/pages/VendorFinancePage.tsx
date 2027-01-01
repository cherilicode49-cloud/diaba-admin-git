// src/features/vendor/pages/VendorFinancePage.tsx
import React, { useMemo, useState } from "react";
import { DataTable, DataTableColumn, DataTableFilter } from "@/components/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Clock,
  RefreshCw,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { VendorPaymentTrackItem } from "../types";
import { useVendorFinance } from "../hooks";

interface VendorFinancePageProps {
  vendorId?: string | number;
}

export const VendorFinancePage: React.FC<VendorFinancePageProps> = ({ vendorId }) => {
  const {
    transactions,
    totalRecords,
    isLoading,
    analytics,
    loadTransactions,
  } = useVendorFinance(vendorId);

  const [refreshKey, setRefreshKey] = useState(0);

  const formatMoney = (amount: number | string, curr = "CFA") => {
    const val = parseFloat(String(amount || 0));
    return `${curr} ${val.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
  };

  const columns: DataTableColumn<VendorPaymentTrackItem>[] = [
    {
      key: "payment_type",
      header: "Payment Type",
      className: "min-w-[140px]",
      render: (item) => {
        const isPaid = item.payment_type === "Paid";
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
              isPaid
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            {isPaid ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <Clock className="w-3.5 h-3.5" />
            )}
            <span>{isPaid ? "Settled (Paid)" : "Payable (To Receive)"}</span>
          </span>
        );
      },
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      className: "min-w-[140px]",
      render: (item) => (
        <span className="font-bold text-xs text-slate-900 tabular-nums">
          {formatMoney(item.amount, item.currency || "CFA")}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "Transaction Date",
      className: "min-w-[160px]",
      render: (item) => {
        const dateStr = item.created_at || item.date;
        return (
          <span className="text-xs text-slate-500 font-mono">
            {dateStr
              ? new Date(dateStr).toLocaleDateString("en-US", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "-"}
          </span>
        );
      },
    },
    {
      key: "order",
      header: "Associated Order",
      className: "min-w-[130px]",
      render: (item) => (
        <span className="text-xs font-mono font-medium text-slate-700">
          {item.order ? `#${item.order}` : "Platform Settlement"}
        </span>
      ),
    },
    {
      key: "remark",
      header: "Remarks / Memo",
      className: "min-w-[200px]",
      render: (item) => (
        <span className="text-xs text-slate-600 line-clamp-1">
          {item.remark || item.note || item.description || "-"}
        </span>
      ),
    },
  ];

  const filters: DataTableFilter[] = useMemo(
    () => [
      {
        key: "payment_type",
        label: "Type",
        type: "select",
        options: [
          { label: "Pay (Payable)", value: "Pay" },
          { label: "Paid (Settled)", value: "Paid" },
        ],
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      {/* Upper Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-xs">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Finance & Settlements
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Review payment tracking, administrative settlements, and outstanding balance
            </p>
          </div>
        </div>

        <Button
          onClick={() => setRefreshKey((k) => k + 1)}
          variant="outline"
          size="sm"
          className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </Button>
      </div>

      {/* Financial Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Payable */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:shadow-xs transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">
                Total Payable (Gross)
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight tabular-nums">
                {formatMoney(analytics.totalPayable, analytics.currency)}
              </h3>
              <p className="text-[11px] text-slate-400">
                Accumulated merchant receivables
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Total Settled */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:shadow-xs transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">
                Total Settled / Received
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight tabular-nums">
                {formatMoney(analytics.totalReceived, analytics.currency)}
              </h3>
              <p className="text-[11px] text-emerald-600 font-medium">
                Transferred to merchant bank/wallet
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Outstanding Balance */}
        <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:shadow-xs transition-shadow">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-500">
                Outstanding Balance
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-orange-600 tracking-tight tabular-nums">
                {formatMoney(analytics.totalPending, analytics.currency)}
              </h3>
              <p className="text-[11px] text-slate-400">
                Awaiting administrative payout
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <CreditCard className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transactions DataTable */}
      <DataTable
        data={transactions}
        columns={columns}
        filters={filters}
        searchPlaceholder="Search remarks, order reference, or amount..."
        searchFields={["remark", "note", "description", "order"]}
        loading={isLoading}
        isLoadApi={true}
        syncWithUrl={true}
        onDataLoad={loadTransactions}
        refreshTrigger={refreshKey}
        onRefresh={() => setRefreshKey((k) => k + 1)}
        totalRecords={totalRecords}
        searchDebounceTime={400}
        itemsPerPage={10}
        emptyMessage="No payment transactions recorded"
      />
    </div>
  );
};

export default VendorFinancePage;
