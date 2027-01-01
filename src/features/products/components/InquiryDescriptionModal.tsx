// src/features/products/components/InquiryDescriptionModal.tsx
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
import { MessageSquareText } from "lucide-react";

interface InquiryDescriptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description: string;
  customerName?: string;
  productName?: string;
}

export const InquiryDescriptionModal: React.FC<InquiryDescriptionModalProps> = ({
  open,
  onOpenChange,
  title = "Inquiry Message",
  description,
  customerName,
  productName,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <DialogHeader className="flex flex-row items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/80 text-orange-600 flex items-center justify-center shrink-0">
            <MessageSquareText className="w-5 h-5" />
          </div>
          <div>
            <DialogTitle className="text-base font-bold text-slate-900">
              {title}
            </DialogTitle>
            {(customerName || productName) && (
              <DialogDescription className="text-xs text-slate-500">
                From {customerName || "Customer"}{productName ? ` for ${productName}` : ""}
              </DialogDescription>
            )}
          </div>
        </DialogHeader>

        <div className="py-3">
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar">
            {description || "No message provided."}
          </div>
        </div>

        <DialogFooter className="flex justify-end pt-2 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="rounded-xl"
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default InquiryDescriptionModal;
