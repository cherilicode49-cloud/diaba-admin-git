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
import { CountryFormData } from "../types/logistics.types";
import { Globe, Building2, Loader2 } from "lucide-react";
import { Country } from "country-state-city";

const initialCountryState: CountryFormData = {
  country_name: "",
  currency_code: "",
  currency_symbol: "",
  country_calling_code: "",
  country_iso_alphaTwo_key: "",
  cash_limit: "",
  holder_name: "",
  bank_name: "",
  account_number: "",
  branch_name: "",
  branch_code: "",
};

interface CountryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  initialData?: any;
  onSubmit: (data: CountryFormData) => Promise<void> | void;
  isSubmitting: boolean;
}

export const CountryDialog: React.FC<CountryDialogProps> = ({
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
    setValue,
    reset,
    formState: { errors },
  } = useForm<CountryFormData>({
    defaultValues: initialCountryState,
  });

  useEffect(() => {
    try {
      const all = Country.getAllCountries();
      if (all && all.length > 0) {
        setCountryList(all);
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
          country_name: initialData.country_name || "",
          currency_code: initialData.currency_code || "",
          currency_symbol: initialData.currency_symbol || "",
          country_calling_code: initialData.country_calling_code || "",
          country_iso_alphaTwo_key: initialData.country_iso_alphaTwo_key || "",
          cash_limit: initialData.cash_limit ? String(initialData.cash_limit) : "",
          holder_name: initialData.holder_name || "",
          bank_name: initialData.bank_name || "",
          account_number: initialData.account_number || "",
          branch_name: initialData.branch_name || "",
          branch_code: initialData.branch_code || "",
        });
      } else {
        reset(initialCountryState);
      }
    }
  }, [open, initialData, reset]);

  const handleCountrySelect = (isoCode: string) => {
    const selected = countryList.find((c) => c.isoCode === isoCode);
    if (selected) {
      setValue("country_iso_alphaTwo_key", selected.isoCode);
      setValue("country_name", selected.name);
      setValue("currency_code", selected.currency || "");
      setValue("country_calling_code", selected.phonecode ? `+${selected.phonecode}` : "");
    }
  };

  const onFormSubmit = async (data: CountryFormData) => {
    await onSubmit(data);
  };

  const countrySelectOptions = countryList.map((c) => ({
    label: `${c.name} (${c.isoCode})`,
    value: c.isoCode,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">
                {isEditMode ? "Edit Supported Country" : "Add Supported Country"}
              </DialogTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Set currency, dial codes, cash on delivery limits, and local bank settlement info
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-5 pt-3">
          {/* Country & Currency Details */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/70 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Country & Currency
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FormField
                  label="Select Preset Country"
                  error={errors.country_iso_alphaTwo_key?.message}
                >
                  <Controller
                    name="country_iso_alphaTwo_key"
                    control={control}
                    render={({ field }) => (
                      <SelectInput
                        value={field.value}
                        onChange={(val) => {
                          field.onChange(val);
                          handleCountrySelect(val);
                        }}
                        options={countrySelectOptions}
                        placeholder="Choose Country"
                        error={Boolean(errors.country_iso_alphaTwo_key)}
                      />
                    )}
                  />
                </FormField>
              </div>

              <div>
                <FormField
                  label="Country Name"
                  required
                  error={errors.country_name?.message}
                >
                  <TextInput
                    {...register("country_name", { required: "Country name is required" })}
                    placeholder="e.g. Côte d'Ivoire"
                    error={Boolean(errors.country_name)}
                  />
                </FormField>
              </div>

              <div>
                <FormField
                  label="Currency Code"
                  required
                  error={errors.currency_code?.message}
                >
                  <TextInput
                    {...register("currency_code", {
                      required: "Currency code is required",
                    })}
                    placeholder="e.g. XOF, USD, EUR"
                    className="font-mono"
                    error={Boolean(errors.currency_code)}
                  />
                </FormField>
              </div>

              <div>
                <FormField
                  label="Currency Symbol"
                  required
                  error={errors.currency_symbol?.message}
                >
                  <TextInput
                    {...register("currency_symbol", {
                      required: "Currency symbol is required",
                    })}
                    placeholder="e.g. CFA, $, €"
                    error={Boolean(errors.currency_symbol)}
                  />
                </FormField>
              </div>

              <div>
                <FormField
                  label="Phone Calling Code"
                  required
                  error={errors.country_calling_code?.message}
                >
                  <TextInput
                    {...register("country_calling_code", {
                      required: "Calling code is required",
                    })}
                    placeholder="e.g. +225"
                    error={Boolean(errors.country_calling_code)}
                  />
                </FormField>
              </div>

              <div>
                <FormField
                  label="COD Cash Limit"
                  hint="Maximum allowable COD transaction amount"
                  error={errors.cash_limit?.message}
                >
                  <TextInput
                    type="number"
                    {...register("cash_limit")}
                    placeholder="e.g. 500000"
                    error={Boolean(errors.cash_limit)}
                  />
                </FormField>
              </div>
            </div>
          </div>

          {/* Banking / Settlement Account Details */}
          <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200/70 space-y-4">
            <div className="flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-orange-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Settlement Banking Coordinates
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FormField label="Account Holder Name" error={errors.holder_name?.message}>
                  <TextInput
                    {...register("holder_name")}
                    placeholder="e.g. Diaba Logistics SARL"
                    error={Boolean(errors.holder_name)}
                  />
                </FormField>
              </div>

              <div>
                <FormField label="Bank Institution Name" error={errors.bank_name?.message}>
                  <TextInput
                    {...register("bank_name")}
                    placeholder="e.g. Ecobank, BOA, SG"
                    error={Boolean(errors.bank_name)}
                  />
                </FormField>
              </div>

              <div>
                <FormField label="Account / IBAN Number" error={errors.account_number?.message}>
                  <TextInput
                    {...register("account_number")}
                    placeholder="Bank account or IBAN"
                    className="font-mono"
                    error={Boolean(errors.account_number)}
                  />
                </FormField>
              </div>

              <div>
                <FormField label="Branch Location" error={errors.branch_name?.message}>
                  <TextInput
                    {...register("branch_name")}
                    placeholder="e.g. Abidjan Plateau"
                    error={Boolean(errors.branch_name)}
                  />
                </FormField>
              </div>

              <div className="sm:col-span-2">
                <FormField label="Branch Code / SWIFT / BIC" error={errors.branch_code?.message}>
                  <TextInput
                    {...register("branch_code")}
                    placeholder="e.g. ECOBCIB"
                    className="font-mono"
                    error={Boolean(errors.branch_code)}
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
                "Update Country"
              ) : (
                "Save Country"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
