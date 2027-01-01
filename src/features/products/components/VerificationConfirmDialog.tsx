// src/features/products/components/VerificationConfirmDialog.tsx
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PendingProductItem } from "../types";
import { CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react";

interface VerificationConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: PendingProductItem | null;
  action: "Approved" | "Rejected" | null;
  onConfirm: () => Promise<void> | void;
  isSubmitting?: boolean;
}

export const VerificationConfirmDialog: React.FC<VerificationConfirmDialogProps> = ({
  open,
  onOpenChange,
  product,
  action,
  onConfirm,
  isSubmitting = false,
}) => {
  if (!product || !action) return null;

  const isApprove = action === "Approved";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <DialogHeader className="space-y-3">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              isApprove
                ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                : "bg-rose-50 text-rose-600 border border-rose-200"
            }`}
          >
            {isApprove ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : (
              <XCircle className="w-6 h-6" />
            )}
          </div>
          <div>
            <DialogTitle className="text-lg font-bold text-slate-900">
              {isApprove ? "Approve Product Listing" : "Reject Product Listing"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 mt-1">
              Are you sure you want to mark this product as{" "}
              <strong className={isApprove ? "text-emerald-700" : "text-rose-700"}>
                {action}
              </strong>
              ? This affects customer visibility on the marketplace.
            </DialogDescription>
          </div>
        </DialogHeader>

        {/* Product & Vendor Summary Card */}
        <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Product:</span>
            <span className="text-slate-900 font-bold truncate max-w-[200px]">
              {product.product_name}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Code:</span>
            <span className="text-slate-700 font-semibold">{product.product_code}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 font-medium">Vendor:</span>
            <span className="text-slate-700 font-semibold">{product.vendor_name || "—"}</span>
          </div>
          {product.category_name && (
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Category:</span>
              <span className="text-slate-700">{product.category_name}</span>
            </div>
          )}
        </div>

        <DialogFooter className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className="rounded-xl"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onConfirm}
            disabled={isSubmitting}
            className={`rounded-xl text-white font-semibold flex items-center gap-1.5 ${
              isApprove
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-rose-600 hover:bg-rose-700"
            }`}
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isApprove ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <XCircle className="w-4 h-4" />
            )}
            <span>{isSubmitting ? "Updating..." : `Confirm ${action}`}</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default VerificationConfirmDialog;
