// src/features/vendor/components/VendorSupportTicketModal.tsx
import React from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, TextInput, SelectInput, TextareaInput } from "@/components/form";
import { SupportTicketFormData } from "../types";
import { useVendorProfile } from "../hooks";
import { Loader2, Ticket, MessageSquare } from "lucide-react";

interface VendorSupportTicketModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vendorId?: string | number;
}

export const VendorSupportTicketModal: React.FC<VendorSupportTicketModalProps> = ({
  open,
  onOpenChange,
  vendorId,
}) => {
  const { submitTicket, isSubmittingTicket } = useVendorProfile(vendorId);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<SupportTicketFormData>({
    defaultValues: {
      subject: "",
      priority: "Medium",
      description: "",
    },
  });

  const onSubmit = async (data: SupportTicketFormData) => {
    try {
      await submitTicket(data);
      reset();
      onOpenChange(false);
    } catch {
      // Feedback handled by hook
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900">
                Submit Support Ticket
              </DialogTitle>
              <p className="text-xs text-slate-500">
                Send an inquiry or report an issue directly to the Diaba Merchant Operations team
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-3">
          <FormField label="Subject" required error={errors.subject?.message}>
            <TextInput
              placeholder="e.g. Inquiry regarding order payout settlement"
              error={Boolean(errors.subject)}
              {...register("subject", { required: "Subject is required" })}
            />
          </FormField>

          <FormField label="Priority Level">
            <SelectInput
              options={[
                { label: "Low Priority", value: "Low" },
                { label: "Medium Priority", value: "Medium" },
                { label: "High Priority", value: "High" },
              ]}
              defaultValue="Medium"
              onChange={(val) => setValue("priority", val as any)}
            />
          </FormField>

          <FormField
            label="Message / Description"
            required
            error={errors.description?.message}
          >
            <TextareaInput
              placeholder="Describe your inquiry, order number, or question in detail..."
              rows={4}
              error={Boolean(errors.description)}
              {...register("description", { required: "Description is required" })}
            />
          </FormField>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmittingTicket}
              className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
            >
              {isSubmittingTicket ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Ticket</span>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default VendorSupportTicketModal;
