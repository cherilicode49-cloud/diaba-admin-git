import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, TextInput, SelectInput } from "@/components/form";
import {
  DeliveryDayAvailableCountry,
  DeliveryDayDetailFormData,
} from "../types/logistics.types";
import { CalendarClock, Truck, Plane, Ship, Globe, Loader2 } from "lucide-react";

interface DeliveryDaysDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  initialData?: DeliveryDayDetailFormData | null;
  availableCountries: DeliveryDayAvailableCountry[];
  onSubmit: (data: DeliveryDayDetailFormData) => Promise<void> | void;
  isSubmitting: boolean;
}

const defaultValues: DeliveryDayDetailFormData = {
  country: "",
  express_delivery: "",
  air_delivery: "",
  ship_delivery: "",
};

export const DeliveryDaysDialog: React.FC<DeliveryDaysDialogProps> = ({
  open,
  onOpenChange,
  isEditMode,
  initialData,
  availableCountries,
  onSubmit,
  isSubmitting,
}) => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<DeliveryDayDetailFormData>({
    defaultValues,
  });

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          id: initialData.id,
          country: String(initialData.country || ""),
          country_name: initialData.country_name || "",
          express_delivery: initialData.express_delivery ?? "",
          air_delivery: initialData.air_delivery ?? "",
          ship_delivery: initialData.ship_delivery ?? "",
        });
      } else {
        reset(defaultValues);
      }
    }
  }, [open, initialData, reset]);

  const onFormSubmit = async (data: DeliveryDayDetailFormData) => {
    await onSubmit({
      ...data,
      express_delivery: Number(data.express_delivery),
      air_delivery: Number(data.air_delivery),
      ship_delivery: Number(data.ship_delivery),
    });
  };

  const countryOptions = availableCountries.map((c) => ({
    label: `${c.country_name} (${c.country_calling_code} • ${c.currency_code})`,
    value: String(c.id),
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl shadow-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 shadow-xs">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">
                {isEditMode ? "Edit Delivery Schedule" : "Add Country Delivery Schedule"}
              </DialogTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                {isEditMode
                  ? "Update delivery timeframe days for this country"
                  : "Assign delivery transit days to an available country"}
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 pt-3">
          {/* Country Selection */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/70 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span>Target Country</span>
            </h3>

            {isEditMode && initialData?.country_name ? (
              <div className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-900 flex items-center justify-between">
                <span>{initialData.country_name}</span>
                <span className="text-[11px] text-slate-400 font-mono">
                  ID: #{initialData.country}
                </span>
              </div>
            ) : (
              <FormField
                label="Select Available Country"
                required
                error={errors.country?.message}
                hint={
                  countryOptions.length === 0
                    ? "All available countries already have delivery schedules configured."
                    : "Only countries without an existing delivery schedule are listed."
                }
              >
                <Controller
                  name="country"
                  control={control}
                  rules={{ required: "Please select a country" }}
                  render={({ field }) => (
                    <SelectInput
                      value={field.value ? String(field.value) : ""}
                      onChange={field.onChange}
                      options={countryOptions}
                      placeholder={
                        countryOptions.length === 0
                          ? "No available countries"
                          : "Choose a country..."
                      }
                      error={Boolean(errors.country)}
                      disabled={countryOptions.length === 0}
                    />
                  )}
                />
              </FormField>
            )}
          </div>

          {/* Delivery Days Grid */}
          <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-200/70 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Transit Timeframes (in Days)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Road / Express */}
              <div>
                <FormField
                  label="Express"
                  required
                  error={errors.express_delivery?.message}
                >
                  <TextInput
                    type="number"
                    min="1"
                    icon={Truck}
                    placeholder="e.g. 10"
                    error={Boolean(errors.express_delivery)}
                    {...register("express_delivery", {
                      required: "Required",
                      min: { value: 0, message: "Min 0 days" },
                    })}
                  />
                </FormField>
                {/* <span className="text-[10px] text-slate-400 block mt-1">Ground / Express</span> */}
              </div>

              {/* Air Freight */}
              <div>
                <FormField
                  label="Air"
                  required
                  error={errors.air_delivery?.message}
                >
                  <TextInput
                    type="number"
                    min="1"
                    icon={Plane}
                    placeholder="e.g. 25"
                    error={Boolean(errors.air_delivery)}
                    {...register("air_delivery", {
                      required: "Required",
                      min: { value: 0, message: "Min 0 days" },
                    })}
                  />
                </FormField>
                {/* <span className="text-[10px] text-slate-400 block mt-1">Cargo Flight</span> */}
              </div>

              {/* Sea Cargo */}
              <div>
                <FormField
                  label="Cargo"
                  required
                  error={errors.ship_delivery?.message}
                >
                  <TextInput
                    type="number"
                    min="1"
                    icon={Ship}
                    placeholder="e.g. 90"
                    error={Boolean(errors.ship_delivery)}
                    {...register("ship_delivery", {
                      required: "Required",
                      min: { value: 0, message: "Min 0 days" },
                    })}
                  />
                </FormField>
                {/* <span className="text-[10px] text-slate-400 block mt-1">Maritime Port</span> */}
              </div>
            </div>
          </div>

          {/* Dialog Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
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
              type="submit"
              disabled={isSubmitting || (!isEditMode && countryOptions.length === 0)}
              className="h-10 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold shadow-xs"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  Saving...
                </>
              ) : isEditMode ? (
                "Update Schedule"
              ) : (
                "Save Schedule"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default DeliveryDaysDialog;
