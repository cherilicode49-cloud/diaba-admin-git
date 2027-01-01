import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, TextInput } from "@/components/form";
import { Package, Loader2 } from "lucide-react";

export interface PackagingFormData {
  product_packaging: string;
  id?: any;
}

const defaultPackagingData: PackagingFormData = {
  product_packaging: "",
};

interface PackagingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  initialData?: PackagingFormData | null;
  onSubmit: (data: PackagingFormData) => Promise<void> | void;
  isSubmitting: boolean;
  trigger?: React.ReactNode;
}

export const PackagingDialog: React.FC<PackagingDialogProps> = ({
  open,
  onOpenChange,
  isEditMode,
  initialData,
  onSubmit,
  isSubmitting,
  trigger,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PackagingFormData>({
    defaultValues: defaultPackagingData,
  });

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          product_packaging: initialData.product_packaging || "",
          id: initialData.id,
        });
      } else {
        reset(defaultPackagingData);
      }
    }
  }, [open, initialData, reset]);

  const onFormSubmit = async (data: PackagingFormData) => {
    await onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-md rounded-2xl shadow-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">
                {isEditMode ? "Edit Packaging Unit" : "Add Packaging Unit"}
              </DialogTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Define packaging specifications for items and shipping cartons
              </p>
            </div>
          </div>
        </DialogHeader>

        <form className="space-y-4 pt-3" onSubmit={handleSubmit(onFormSubmit)}>
          <FormField
            label="Packaging Type"
            required
            error={errors.product_packaging?.message}
          >
            <TextInput
              {...register("product_packaging", {
                required: "Packaging type is required",
              })}
              placeholder="e.g. Box, Carton, Polybag, Pallet"
              error={Boolean(errors.product_packaging)}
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
                "Update Packaging"
              ) : (
                "Add Packaging"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PackagingDialog;
