import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

interface VendorApprovalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vendor: any;
  actionType: "approved" | "rejected" | null;
  onConfirm: (reason?: string) => Promise<void> | void;
  isProcessing: boolean;
}

export const VendorApprovalModal: React.FC<VendorApprovalModalProps> = ({
  open,
  onOpenChange,
  vendor,
  actionType,
  onConfirm,
  isProcessing,
}) => {
  const [reason, setReason] = useState("");

  const handleConfirm = async () => {
    await onConfirm(reason);
    setReason("");
  };

  const isApprove = actionType === "approved";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl shadow-2xl p-6">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                isApprove ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
              }`}
            >
              {isApprove ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <XCircle className="w-5 h-5" />
              )}
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">
                {isApprove ? "Approve Seller Registration" : "Reject Seller Application"}
              </DialogTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                {vendor?.company_name || vendor?.vendor_name || "Vendor"}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="py-3 space-y-4">
          <p className="text-sm text-slate-600">
            {isApprove
              ? "Are you sure you want to approve this vendor? They will be granted full access to sell on Diaba."
              : "Are you sure you want to reject this vendor application? You can provide a reason below for documentation."}
          </p>

          {!isApprove && (
            <div>
              <Label className="text-xs font-semibold text-slate-700">Rejection Reason</Label>
              <Textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Specify missing documents, policy issues, or other reasons..."
                className="mt-1 rounded-xl bg-slate-50 border-slate-200 text-sm focus:bg-white"
              />
            </div>
          )}
        </div>

        <DialogFooter className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl border-slate-200"
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isProcessing}
            className={`rounded-xl shadow-xs text-white ${
              isApprove
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-rose-600 hover:bg-rose-700"
            }`}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                Processing...
              </>
            ) : isApprove ? (
              "Confirm Approval"
            ) : (
              "Confirm Rejection"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
