import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ShieldAlert, Smartphone, ArrowRight } from "lucide-react";
import { AppVersionFormData } from "../types/administration.types";

interface ForceUpdateWarningDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingData: AppVersionFormData | null;
  onConfirm: () => void;
  isSubmitting: boolean;
}

export const ForceUpdateWarningDialog: React.FC<ForceUpdateWarningDialogProps> = ({
  open,
  onOpenChange,
  pendingData,
  onConfirm,
  isSubmitting,
}) => {
  if (!pendingData) return null;

  const platformName = pendingData.platform === "android" ? "Android" : "iOS";
  const storeName =
    pendingData.platform === "android" ? "Google Play Store" : "Apple App Store";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-6 bg-white border border-rose-200/80 shadow-2xl">
        <DialogHeader className="space-y-3 pb-2">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200/60 text-rose-600 flex items-center justify-center shadow-xs mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="text-center">
            <DialogTitle className="text-lg font-bold text-slate-900">
              Confirm Force Update ({platformName})
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 mt-1">
              You are about to enforce a mandatory update for all active mobile app users.
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="space-y-3 my-2">
          {/* Warning Banner */}
          <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-900 leading-relaxed font-medium">
              Enabling <strong>Force Update</strong> will immediately block users with app version below{" "}
              <span className="font-mono bg-amber-100 text-amber-900 px-1 py-0.5 rounded font-bold">
                v{pendingData.min_supported_version}
              </span>{" "}
              from using the app until they update through the {storeName}.
            </p>
          </div>

          {/* Details Summary Card */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
            <div className="flex items-center justify-between text-slate-600">
              <span className="flex items-center gap-1.5 font-medium">
                <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                Target Platform:
              </span>
              <span className="font-bold text-slate-900 uppercase">
                {pendingData.platform}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>Latest Version:</span>
              <span className="font-mono font-bold text-slate-900">
                v{pendingData.latest_version}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>Minimum Enforced Version:</span>
              <span className="font-mono font-bold text-rose-600">
                v{pendingData.min_supported_version}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span>Update Title:</span>
              <span className="font-semibold text-slate-800 truncate max-w-[200px]">
                "{pendingData.update_title}"
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className="h-10 px-4 rounded-xl border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs gap-1.5"
          >
            <span>Confirm & Push Update</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ForceUpdateWarningDialog;
