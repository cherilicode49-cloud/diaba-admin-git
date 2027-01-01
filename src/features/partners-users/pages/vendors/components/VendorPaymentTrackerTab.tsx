import React, { useMemo } from "react";
import {
  Receipt,
  Wallet,
  Clock,
  CheckCircle,
  TrendingUp,
  AlertCircle,
  Plus,
  Download,
  CalendarDays,
} from "lucide-react";
import DataTable, { DataTableColumn, TablePagination } from "@/components/table";
import { StatCard, StatGrid } from "@/components/common";
import { PaymentEntry, NewPaymentForm, formatCFA, exportToExcel } from "./types";
import { AddPaymentModal } from "./AddPaymentModal";

interface VendorPaymentTrackerTabProps {
  totalNetRevenue: number;
  totalNetProfit: number;
  totalPayout: number;
  pendingPayment: number;
  paymentEntries: PaymentEntry[];
  paymentTotalCount: number;
  paymentPage: number;
  paymentPageSize: number;
  paymentLoading: boolean;
  onPageChange: (page: number) => void;
  onAddPayment: (e: React.FormEvent) => void;
  showPaymentForm: boolean;
  setShowPaymentForm: (show: boolean) => void;
  formSubmitting: boolean;
  newPayment: NewPaymentForm;
  setNewPayment: React.Dispatch<React.SetStateAction<NewPaymentForm>>;
}

export const VendorPaymentTrackerTab: React.FC<VendorPaymentTrackerTabProps> = ({
  totalNetRevenue,
  totalNetProfit,
  totalPayout,
  pendingPayment,
  paymentEntries,
  paymentTotalCount,
  paymentPage,
  paymentPageSize,
  paymentLoading,
  onPageChange,
  onAddPayment,
  showPaymentForm,
  setShowPaymentForm,
  formSubmitting,
  newPayment,
  setNewPayment,
}) => {
  const totalPaymentPages = Math.ceil(paymentTotalCount / paymentPageSize);

  const columns: DataTableColumn[] = useMemo(
    () => [
      {
        header: "Date",
        key: "created_at",
        align: "left",
        width: "140px",
        render: (item: any) => (
          <div className="flex items-center space-x-1.5 text-slate-900 font-semibold text-sm">
            <CalendarDays className="w-4 h-4 text-slate-400" />
            <span>{new Date(item.created_at).toLocaleDateString()}</span>
          </div>
        ),
      },
      {
        header: "Status",
        key: "payment_type",
        align: "center",
        width: "170px",
        render: (item: any) => (
          <span
            className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-semibold border ${
              item.payment_type === "Paid"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                : "bg-amber-50 text-amber-700 border-amber-200/60"
            }`}
          >
            {item.payment_type === "Paid" ? (
              <>
                <CheckCircle className="w-3.5 h-3.5 mr-1" />
                <span>Paid to Vendor</span>
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5 mr-1" />
                <span>To Be Paid</span>
              </>
            )}
          </span>
        ),
      },
      {
        header: "Currency",
        key: "currency",
        align: "center",
        width: "90px",
        render: (item: any) => (
          <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-md text-xs font-bold">
            {item.currency || "XOF"}
          </span>
        ),
      },
      {
        header: "Amount",
        key: "amount",
        align: "right",
        render: (item: any) => (
          <span
            className={`font-bold text-sm tabular-nums ${
              item.payment_type === "Paid"
                ? "text-emerald-600"
                : "text-amber-600"
            }`}
          >
            {formatCFA(item.amount)}
          </span>
        ),
      },
      {
        header: "Remaining",
        key: "remaining_amount",
        align: "right",
        render: (item: any) => (
          <span className="text-slate-600 font-medium text-sm tabular-nums">
            {formatCFA(item.remaining_amount)}
          </span>
        ),
      },
      {
        header: "Description",
        key: "description",
        align: "left",
        render: (item: any) => (
          <span
            className="text-slate-700 text-sm font-medium line-clamp-2"
            title={item.description}
          >
            {item.description || "-"}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      {/* Financial Summary Cards */}
      <StatGrid columns={3}>
        <StatCard
          title="Total Vendor Revenue"
          value={formatCFA(totalNetRevenue - totalNetProfit)}
          subtext="Total pay to vendor"
          icon={Receipt}
          color="emerald"
        />

        <StatCard
          title="Total Payout to Vendor"
          value={formatCFA(totalPayout)}
          subtext="Paid to vendor so far"
          icon={Wallet}
          color="blue"
        />

        <StatCard
          title="Pending Payment"
          value={formatCFA(pendingPayment)}
          subtext="Yet to be paid to vendor"
          icon={Clock}
          color="amber"
        />
      </StatGrid>

      {/* Payment Tracker Table */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center">
              <Receipt className="w-4 h-4 mr-2 text-slate-700" />
              Payment Tracker
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {paymentTotalCount} total payment disbursement records
            </p>
          </div>
        </div>

        {/* Add Payment Modal */}
        <AddPaymentModal
          isOpen={showPaymentForm}
          onClose={() => setShowPaymentForm(false)}
          onSubmit={onAddPayment}
          submitting={formSubmitting}
          newPayment={newPayment}
          setNewPayment={setNewPayment}
        />

        <DataTable
          data={paymentEntries}
          columns={columns}
          loading={paymentLoading}
          itemsPerPage={paymentPageSize}
          searchPlaceholder="Search payment description or type..."
          searchFields={["description", "payment_type", "amount"]}
          headerRightContent={
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowPaymentForm(true)}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-colors flex items-center space-x-1.5 text-xs font-semibold shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Entry</span>
              </button>
              <button
                disabled={paymentEntries.length === 0}
                onClick={() =>
                  exportToExcel(
                    paymentEntries.map((e) => ({
                      Date: new Date(e.created_at).toLocaleDateString(),
                      "Payment Type":
                        e.payment_type === "Pay" ? "To Be Paid" : "Paid",
                      Currency: e.currency,
                      "Amount (XOF)": e.amount,
                      "Remaining (XOF)": e.remaining_amount,
                      Description: e.description,
                    })),
                    "payment_tracker",
                  )
                }
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded-xl transition-colors flex items-center space-x-1.5 text-xs font-semibold shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>
          }
          emptyMessage="No payment entries found"
        />

        {/* Server-side Pagination Controls */}
        {totalPaymentPages > 1 && (
          <div className="pt-2 border-t border-slate-100">
            <TablePagination
              currentPage={paymentPage}
              totalPages={totalPaymentPages}
              totalRecords={paymentTotalCount}
              pageSize={paymentPageSize}
              pageSizeOptions={[10, 20, 50]}
              onPageChange={(p) => onPageChange(p)}
              onPageSizeChange={() => {}}
            />
          </div>
        )}
      </div>
    </div>
  );
};
