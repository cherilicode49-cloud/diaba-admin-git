import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, TextInput, TextareaInput, SelectInput } from "@/components/form";
import CustomPhoneInput from "@/components/ui/PhoneInput";
import { CargoFormData } from "../types/logistics.types";
import { Plane, Ship, Route, Loader2 } from "lucide-react";

const initialCargoState: CargoFormData = {
  country: "",
  cargo_name: "",
  email: "",
  air_express_address: "",
  air_express_number: "",
  air_express_postal_code: "",
  ship_address: "",
  ship_number: "",
  ship_postal_code: "",
};

interface CargoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  initialData?: CargoFormData | null;
  countries: any[];
  onSubmit: (data: CargoFormData) => Promise<void> | void;
  isSubmitting: boolean;
}

export const CargoDialog: React.FC<CargoDialogProps> = ({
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
  } = useForm<CargoFormData>({
    defaultValues: initialCargoState,
  });

  // Helper to map country (which may be numeric ID, ID string, country object or country name) to numeric ID string
  const getCountryId = (val: any) => {
    if (!val) return "";
    if (typeof val === "object" && val.id) return String(val.id);
    const strVal = String(val).trim();
    const found = countries.find(
      (c: any) =>
        String(c.id) === strVal ||
        (c.country_name && c.country_name.toLowerCase() === strVal.toLowerCase())
    );
    return found ? String(found.id) : strVal;
  };

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          id: initialData.id,
          country: getCountryId(initialData.country),
          cargo_name: initialData.cargo_name || "",
          email: initialData.email || "",
          air_express_address: initialData.air_express_address || "",
          air_express_number: initialData.air_express_number || "",
          air_express_postal_code: initialData.air_express_postal_code || "",
          ship_address: initialData.ship_address || "",
          ship_number: initialData.ship_number || "",
          ship_postal_code: initialData.ship_postal_code || "",
        });
      } else {
        reset(initialCargoState);
      }
    }
  }, [open, initialData, countries, reset]);

  const onFormSubmit = async (data: CargoFormData) => {
    const payload = {
      ...data,
      country: Number(data.country) || data.country,
    };
    await onSubmit(payload as any);
  };

  const countryOptions = countries.map((c: any) => ({
    label: `${c.country_name} (${c.currency_code})`,
    value: String(c.id),
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Route className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">
                {isEditMode ? "Edit Cargo Route" : "Add New Cargo Route"}
              </DialogTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure carrier routing, air freight and sea freight collection addresses
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5 pt-3">
          {/* General Information */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/70 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              General Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FormField
                  label="Destination Country"
                  required
                  error={errors.country?.message}
                >
                  <Controller
                    name="country"
                    control={control}
                    rules={{ required: "Please select a destination country" }}
                    render={({ field }) => (
                      <SelectInput
                        value={field.value !== undefined && field.value !== null ? String(field.value) : ""}
                        onChange={field.onChange}
                        options={countryOptions}
                        placeholder="Select Country"
                        error={Boolean(errors.country)}
                      />
                    )}
                  />
                </FormField>
              </div>

              <div>
                <FormField
                  label="Cargo Route Name"
                  required
                  error={errors.cargo_name?.message}
                >
                  <TextInput
                    {...register("cargo_name", {
                      required: "Cargo route name is required",
                    })}
                    placeholder="e.g. Diaba Air & Sea Hub"
                    error={Boolean(errors.cargo_name)}
                  />
                </FormField>
              </div>

              <div className="sm:col-span-2">
                <FormField
                  label="Support / Contact Email"
                  error={errors.email?.message}
                >
                  <TextInput
                    type="email"
                    {...register("email")}
                    placeholder="cargo@diaba.com"
                    error={Boolean(errors.email)}
                  />
                </FormField>
              </div>
            </div>
          </div>

          {/* Air Express Details */}
          <div className="bg-blue-50/40 p-4 rounded-xl border border-blue-100 space-y-4">
            <div className="flex items-center gap-2">
              <Plane className="w-4 h-4 text-blue-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
                Air Express Freight Hub
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <FormField
                  label="Air Express Address"
                  error={errors.air_express_address?.message}
                >
                  <TextareaInput
                    rows={2}
                    {...register("air_express_address")}
                    placeholder="Enter full address for air freight deliveries"
                    error={Boolean(errors.air_express_address)}
                  />
                </FormField>
              </div>

              <div>
                <FormField label="Air Hub Phone Number">
                  <Controller
                    name="air_express_number"
                    control={control}
                    render={({ field }) => (
                      <CustomPhoneInput
                        value={field.value || ""}
                        onChange={(val) => field.onChange(val)}
                      />
                    )}
                  />
                </FormField>
              </div>

              <div>
                <FormField
                  label="Air Hub Postal Code"
                  error={errors.air_express_postal_code?.message}
                >
                  <TextInput
                    {...register("air_express_postal_code")}
                    placeholder="e.g. 310000"
                    error={Boolean(errors.air_express_postal_code)}
                  />
                </FormField>
              </div>
            </div>
          </div>

          {/* Sea Shipping Details */}
          <div className="bg-teal-50/40 p-4 rounded-xl border border-teal-100 space-y-4">
            <div className="flex items-center gap-2">
              <Ship className="w-4 h-4 text-teal-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-900">
                Sea Cargo Freight Hub
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <FormField
                  label="Sea Freight Address"
                  error={errors.ship_address?.message}
                >
                  <TextareaInput
                    rows={2}
                    {...register("ship_address")}
                    placeholder="Enter full address for sea cargo collection"
                    error={Boolean(errors.ship_address)}
                  />
                </FormField>
              </div>

              <div>
                <FormField label="Sea Hub Phone Number">
                  <Controller
                    name="ship_number"
                    control={control}
                    render={({ field }) => (
                      <CustomPhoneInput
                        value={field.value || ""}
                        onChange={(val) => field.onChange(val)}
                      />
                    )}
                  />
                </FormField>
              </div>

              <div>
                <FormField
                  label="Sea Hub Postal Code"
                  error={errors.ship_postal_code?.message}
                >
                  <TextInput
                    {...register("ship_postal_code")}
                    placeholder="e.g. 310000"
                    error={Boolean(errors.ship_postal_code)}
                  />
                </FormField>
              </div>
            </div>
          </div>

          {/* Actions */}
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
                "Update Route"
              ) : (
                "Create Route"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
