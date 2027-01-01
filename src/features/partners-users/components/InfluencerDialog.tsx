import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, TextInput } from "@/components/form";
import CustomPhoneInput from "@/components/ui/PhoneInput";
import { InfluencerFormData } from "../types/partners.types";
import { Sparkles, Loader2, Percent } from "lucide-react";

const initialInfluencerState: InfluencerFormData = {
  name: "",
  mobileNumber: "",
  email: "",
  commission: "",
};

interface InfluencerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  initialData?: InfluencerFormData | null;
  onSubmit: (data: InfluencerFormData) => Promise<void> | void;
  isSubmitting: boolean;
}

export const InfluencerDialog: React.FC<InfluencerDialogProps> = ({
  open,
  onOpenChange,
  isEditMode,
  initialData,
  onSubmit,
  isSubmitting,
}) => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<InfluencerFormData>({
    defaultValues: initialInfluencerState,
  });

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          id: initialData.id,
          name: initialData.name || "",
          mobileNumber: initialData.mobileNumber || "",
          email: initialData.email || "",
          commission: initialData.commission ?? "",
        });
      } else {
        reset(initialInfluencerState);
      }
    }
  }, [open, initialData, reset]);

  const onFormSubmit = async (data: InfluencerFormData) => {
    await onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl shadow-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">
                {isEditMode ? "Edit Influencer" : "Add New Influencer"}
              </DialogTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Register affiliate partner and configure commission revenue split
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 pt-3">
          <FormField label="Full Name" required error={errors.name?.message}>
            <TextInput
              {...register("name", { required: "Full name is required" })}
              placeholder="e.g. Sarah K."
              error={Boolean(errors.name)}
            />
          </FormField>

          <FormField label="Email Address" required error={errors.email?.message}>
            <TextInput
              type="email"
              {...register("email", { required: "Email is required" })}
              placeholder="influencer@example.com"
              error={Boolean(errors.email)}
            />
          </FormField>

          <FormField
            label="Mobile Number"
            required
            error={errors.mobileNumber?.message}
          >
            <Controller
              name="mobileNumber"
              control={control}
              rules={{ required: "Mobile number is required" }}
              render={({ field }) => (
                <CustomPhoneInput
                  value={field.value}
                  onChange={(val) => field.onChange(val)}
                />
              )}
            />
          </FormField>

          <FormField
            label="Commission Percentage (%)"
            required
            error={errors.commission?.message}
          >
            <TextInput
              type="number"
              step="0.01"
              min="0"
              max="100"
              {...register("commission", {
                required: "Commission percentage is required",
              })}
              placeholder="e.g. 5.0"
              rightElement={<Percent className="w-4 h-4 text-slate-400" />}
              error={Boolean(errors.commission)}
            />
          </FormField>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-10 px-5 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 px-6 bg-orange-600 hover:bg-orange-700 text-white font-medium rounded-xl shadow-xs transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : isEditMode ? (
                "Update Influencer"
              ) : (
                "Create Influencer"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
