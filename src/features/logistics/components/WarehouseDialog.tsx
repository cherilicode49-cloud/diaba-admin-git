import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, TextInput, SelectInput } from "@/components/form";
import CustomPhoneInput from "@/components/ui/PhoneInput";
import { WarehouseFormData } from "../types/logistics.types";
import { Warehouse, MapPin, Loader2 } from "lucide-react";
import { Country } from "country-state-city";

const initialWarehouseState: WarehouseFormData = {
  name: "",
  contact_person: "",
  phone: "",
  country: "",
  province: "",
  city: "",
  district: "",
  street: "",
  building: "",
  unit: "",
  room: "",
  postal_code: "",
  alternate_phone: "",
  location_link: "",
};

interface WarehouseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  initialData?: WarehouseFormData | null;
  onSubmit: (data: WarehouseFormData) => Promise<void> | void;
  isSubmitting: boolean;
}

export const WarehouseDialog: React.FC<WarehouseDialogProps> = ({
  open,
  onOpenChange,
  isEditMode,
  initialData,
  onSubmit,
  isSubmitting,
}) => {
  const [countryList, setCountryList] = useState<any[]>([]);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<WarehouseFormData>({
    defaultValues: initialWarehouseState,
  });

  useEffect(() => {
    try {
      const countries = Country.getAllCountries();
      if (countries && countries.length > 0) {
        setCountryList(countries);
      }
    } catch {
      // fallback
    }
  }, []);

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          id: initialData.id,
          name: initialData.name || "",
          contact_person: initialData.contact_person || "",
          phone: initialData.phone || "",
          country: initialData.country || "",
          province: initialData.province || "",
          city: initialData.city || "",
          district: initialData.district || "",
          street: initialData.street || "",
          building: initialData.building || "",
          unit: initialData.unit || "",
          room: initialData.room || "",
          postal_code: initialData.postal_code || "",
          alternate_phone: initialData.alternate_phone || "",
          location_link: initialData.location_link || "",
        });
      } else {
        reset(initialWarehouseState);
      }
    }
  }, [open, initialData, reset]);

  const onFormSubmit = async (data: WarehouseFormData) => {
    await onSubmit(data);
  };

  const countryOptions = countryList.map((c: any) => ({
    label: c.name,
    value: c.name,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Warehouse className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">
                {isEditMode ? "Edit Warehouse" : "Add New Warehouse"}
              </DialogTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Register storage facilities, manager contacts, and address coordinates
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5 pt-3">
          {/* Basic Details */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/70 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Facility & Contact
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FormField
                  label="Warehouse Name"
                  required
                  error={errors.name?.message}
                >
                  <TextInput
                    {...register("name", { required: "Warehouse name is required" })}
                    placeholder="e.g. Yiwu Central Depot"
                    error={Boolean(errors.name)}
                  />
                </FormField>
              </div>

              <div>
                <FormField
                  label="Contact Person"
                  required
                  error={errors.contact_person?.message}
                >
                  <TextInput
                    {...register("contact_person", {
                      required: "Contact person is required",
                    })}
                    placeholder="e.g. Jean Dupont"
                    error={Boolean(errors.contact_person)}
                  />
                </FormField>
              </div>

              <div>
                <FormField
                  label="Primary Phone Number"
                  required
                  error={errors.phone?.message}
                >
                  <Controller
                    name="phone"
                    control={control}
                    rules={{ required: "Primary phone is required" }}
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
                <FormField label="Alternate Phone Number">
                  <Controller
                    name="alternate_phone"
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
            </div>
          </div>

          {/* Location & Address */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/70 space-y-4">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-orange-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Physical Address
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <FormField label="Country" required error={errors.country?.message}>
                  <Controller
                    name="country"
                    control={control}
                    rules={{ required: "Country is required" }}
                    render={({ field }) => (
                      <SelectInput
                        value={field.value}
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
                <FormField label="State / Province" error={errors.province?.message}>
                  <TextInput
                    {...register("province")}
                    placeholder="Province"
                    error={Boolean(errors.province)}
                  />
                </FormField>
              </div>

              <div>
                <FormField label="City" error={errors.city?.message}>
                  <TextInput
                    {...register("city")}
                    placeholder="City"
                    error={Boolean(errors.city)}
                  />
                </FormField>
              </div>

              <div>
                <FormField label="District" error={errors.district?.message}>
                  <TextInput
                    {...register("district")}
                    placeholder="District"
                    error={Boolean(errors.district)}
                  />
                </FormField>
              </div>

              <div>
                <FormField label="Street" error={errors.street?.message}>
                  <TextInput
                    {...register("street")}
                    placeholder="Street name"
                    error={Boolean(errors.street)}
                  />
                </FormField>
              </div>

              <div>
                <FormField label="Building / Suite" error={errors.building?.message}>
                  <TextInput
                    {...register("building")}
                    placeholder="Building/Unit"
                    error={Boolean(errors.building)}
                  />
                </FormField>
              </div>

              <div>
                <FormField label="Postal Code" error={errors.postal_code?.message}>
                  <TextInput
                    {...register("postal_code")}
                    placeholder="Postal Code"
                    error={Boolean(errors.postal_code)}
                  />
                </FormField>
              </div>

              <div className="sm:col-span-2">
                <FormField label="Map / Location URL" error={errors.location_link?.message}>
                  <TextInput
                    {...register("location_link")}
                    placeholder="https://maps.google.com/..."
                    error={Boolean(errors.location_link)}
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
                "Update Warehouse"
              ) : (
                "Create Warehouse"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
