import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { FormField, TextInput, SelectInput } from "@/components/form";
import { Anchor, Loader2 } from "lucide-react";
import {
  CountryItem,
  CountryPortFormData,
  CountryPortItem,
} from "../types/logistics.types";

interface CountryPortDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  initialData: CountryPortItem | null;
  countries: CountryItem[];
  onSubmit: (data: CountryPortFormData) => Promise<void>;
  isSubmitting: boolean;
}

export const CountryPortDialog: React.FC<CountryPortDialogProps> = ({
  open,
  onOpenChange,
  isEditMode,
  initialData,
  countries,
  onSubmit,
  isSubmitting,
}) => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CountryPortFormData>({
    defaultValues: {
      country: "",
      port_name: "",
      port_name_french: "",
      port_code: "",
      city: "",
      is_default: false,
      status: "Active",
    },
  });

  useEffect(() => {
    if (open) {
      if (isEditMode && initialData) {
        reset({
          id: initialData.id,
          port_id: initialData.id,
          country: String(initialData.country_id ?? initialData.country ?? ""),
          port_name: initialData.port_name || "",
          port_name_french: initialData.port_name_french || "",
          port_code: initialData.port_code || "",
          city: initialData.city || "",
          is_default: Boolean(initialData.is_default),
          status: initialData.status || "Active",
        });
      } else {
        reset({
          country: "",
          port_name: "",
          port_name_french: "",
          port_code: "",
          city: "",
          is_default: false,
          status: "Active",
        });
      }
    }
  }, [open, isEditMode, initialData, reset]);

  const countryOptions = (countries || []).map((c) => ({
    label: c.country_name,
    value: String(c.id),
  }));

  const statusOptions = [
    { label: "Active", value: "Active" },
    { label: "Inactive", value: "Inactive" },
  ];

  const onFormSubmit = async (data: CountryPortFormData) => {
    await onSubmit(data);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-lg rounded-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <DialogTitle className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Anchor className="w-5 h-5" />
            </div>
            <span>{isEditMode ? "Edit Country Port" : "Add Country Port"}</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 pt-2">
          <FormField
            label="Country"
            required
            error={errors.country?.message}
          >
            <Controller
              name="country"
              control={control}
              rules={{ required: "Please select a country" }}
              render={({ field }) => (
                <SelectInput
                  value={String(field.value || "")}
                  onChange={field.onChange}
                  options={countryOptions}
                  searchable
                  searchPlaceholder="Search country..."
                  placeholder="Select country"
                  error={Boolean(errors.country)}
                />
              )}
            />
          </FormField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Port Name (English)"
              required
              error={errors.port_name?.message}
            >
              <TextInput
                {...register("port_name", {
                  required: "Port name is required",
                })}
                placeholder="e.g. Port of Abidjan"
                error={Boolean(errors.port_name)}
              />
            </FormField>

            <FormField
              label="Port Name (French)"
              error={errors.port_name_french?.message}
            >
              <TextInput
                {...register("port_name_french")}
                placeholder="e.g. Port d'Abidjan"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Port Code" error={errors.port_code?.message}>
              <TextInput
                {...register("port_code")}
                placeholder="e.g. CIABJ"
                className="uppercase font-mono"
              />
            </FormField>

            <FormField label="City" error={errors.city?.message}>
              <TextInput
                {...register("city")}
                placeholder="e.g. Abidjan"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <FormField label="Status">
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <SelectInput
                    value={field.value}
                    onChange={field.onChange}
                    options={statusOptions}
                    placeholder="Select status"
                  />
                )}
              />
            </FormField>

            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/70 mt-4 sm:mt-5">
              <div>
                <p className="text-xs font-semibold text-slate-800">
                  Default Port
                </p>
                <p className="text-[11px] text-slate-500">
                  Use as primary port for country
                </p>
              </div>
              <Controller
                name="is_default"
                control={control}
                render={({ field }) => (
                  <Switch
                    checked={Boolean(field.value)}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              className="h-10 px-5 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 px-6 bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : isEditMode ? (
                "Update Port"
              ) : (
                "Add Port"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CountryPortDialog;
