// src/features/vendor/components/VendorOrderStatusDialog.tsx
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, CheckCircle2, AlertTriangle } from "lucide-react";
import { VendorOrderItem, VendorOrderStatus } from "../types";

interface VendorOrderStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderItem: VendorOrderItem | null;
  nextStatus: VendorOrderStatus | null;
  onConfirm: () => Promise<void>;
  isLoading: boolean;
}

export const VendorOrderStatusDialog: React.FC<VendorOrderStatusDialogProps> = ({
  open,
  onOpenChange,
  orderItem,
  nextStatus,
  onConfirm,
  isLoading,
}) => {
  if (!orderItem || !nextStatus) return null;

  const currentStatus =
    orderItem.variant.vendor_status || orderItem.vendor_status || "pending";
  const isCancellation = nextStatus === "Cancelled";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isCancellation
                  ? "bg-red-100 text-red-600"
                  : "bg-orange-100 text-orange-600"
              }`}
            >
              {isCancellation ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-slate-900">
                {isCancellation ? "Cancel Order Item" : "Update Delivery Stage"}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Order #{orderItem.order?.order_id}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="py-4 space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 flex items-center justify-between text-xs font-semibold">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                Current Status
              </span>
              <span className="text-slate-700 capitalize mt-0.5">
                {currentStatus}
              </span>
            </div>

            <ArrowRight className="w-4 h-4 text-slate-400" />

            <div className="flex flex-col text-right">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                Target Status
              </span>
              <span
                className={`capitalize mt-0.5 font-bold ${
                  isCancellation ? "text-red-600" : "text-orange-600"
                }`}
              >
                {nextStatus}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {isCancellation
              ? "Are you sure you want to cancel this order item? This action will alert the customer and logistics fulfillment."
              : `Are you sure you want to transition this item to "${nextStatus}"? This update will be recorded in customer tracking.`}
          </p>
        </div>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl"
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`rounded-xl shadow-xs text-white ${
              isCancellation
                ? "bg-red-600 hover:bg-red-700"
                : "bg-orange-600 hover:bg-orange-700"
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                <span>Updating...</span>
              </>
            ) : (
              <span>Confirm Status</span>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VendorOrderStatusDialog;
