// src/features/products/components/form/TaxonomyCard.tsx
import React, { useMemo } from "react";
import { UseFormReturn, Controller } from "react-hook-form";
import { ProductFormData } from "../../types";
import { FormField, SelectInput } from "@/components/form";
import { Globe, Check } from "lucide-react";

interface TaxonomyCardProps {
  form: UseFormReturn<ProductFormData>;
  vendors: any[];
  countries: any[];
}

export const TaxonomyCard: React.FC<TaxonomyCardProps> = ({
  form,
  vendors,
  countries,
}) => {
  const { control, watch, setValue } = form;

  const selectedAvailableCountries = watch("available_country") || [];

  // Determine if all countries are selected
  const isAllSelected = useMemo(() => {
    if (!Array.isArray(selectedAvailableCountries)) {
      return String(selectedAvailableCountries).trim().toLowerCase() === "all";
    }
    if (
      selectedAvailableCountries.some(
        (c) => String(c).trim().toLowerCase() === "all"
      )
    ) {
      return true;
    }
    if (
      countries.length > 0 &&
      selectedAvailableCountries.length >= countries.length &&
      countries.every((c: any) =>
        selectedAvailableCountries.some(
          (id) => Number(id) === Number(c.id) || String(id) === String(c.id)
        )
      )
    ) {
      return true;
    }
    return false;
  }, [selectedAvailableCountries, countries]);

  // Handler for "All Countries" toggle
  const toggleAll = () => {
    if (isAllSelected) {
      // Deselect all
      setValue("available_country", []);
    } else {
      // Select all (stores ["all"] so payload sends "all")
      setValue("available_country", ["all"]);
    }
  };

  // Handler for individual country toggle
  const toggleCountry = (countryId: number) => {
    if (isAllSelected) {
      // Uncheck this single country from all
      const remaining = countries
        .filter((c: any) => Number(c.id) !== Number(countryId))
        .map((c: any) => c.id);
      setValue("available_country", remaining);
      return;
    }

    const exists = selectedAvailableCountries.some(
      (c) => Number(c) === Number(countryId) || String(c) === String(countryId)
    );

    if (exists) {
      setValue(
        "available_country",
        selectedAvailableCountries.filter(
          (c) =>
            Number(c) !== Number(countryId) && String(c) !== String(countryId)
        )
      );
    } else {
      const next = [...selectedAvailableCountries, countryId];
      if (countries.length > 0 && next.length >= countries.length) {
        setValue("available_country", ["all"]);
      } else {
        setValue("available_country", next);
      }
    }
  };

  const vendorOptions = [
    { label: "Admin Owned (No Vendor)", value: "" },
    ...vendors.map((v: any) => ({
      label: v.vendor_name || v.company_name || `Vendor #${v.id}`,
      value: String(v.id),
    })),
  ];

  const countryOptions = [
    { label: "Select Country of Origin", value: "" },
    ...countries.map((c: any) => ({
      label: `${c.country_name} (${c.currency_code})`,
      value: String(c.id),
    })),
  ];

  const selectedCount = isAllSelected
    ? countries.length
    : selectedAvailableCountries.length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
        <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
          <Globe className="w-3.5 h-3.5" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900">Taxonomy & Regional Target</h2>
          <p className="text-[11px] text-slate-500">Ownership, country of origin, and destination markets</p>
        </div>
      </div>

      <div className="space-y-3.5">
        {/* Vendor Owner */}
        <FormField label="Product Owner / Merchant">
          <Controller
            name="vendor"
            control={control}
            render={({ field }) => (
              <SelectInput
                value={field.value ? String(field.value) : ""}
                onChange={field.onChange}
                options={vendorOptions}
                searchable={true}
                searchPlaceholder="Search vendor..."
                placeholder="Admin Owned"
              />
            )}
          />
        </FormField>

        {/* Country of Origin */}
        <FormField label="Country of Manufacture">
          <Controller
            name="country_of_origin"
            control={control}
            render={({ field }) => (
              <SelectInput
                value={field.value ? String(field.value) : ""}
                onChange={field.onChange}
                options={countryOptions}
                searchable={true}
                searchPlaceholder="Search country..."
                placeholder="Country of Origin"
              />
            )}
          />
        </FormField>

        {/* Target Available Countries */}
        <div className="pt-2 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Target Sales Countries{" "}
              <span className="text-slate-500 font-normal">
                {isAllSelected
                  ? `(All - ${countries.length})`
                  : `(${selectedCount}/${countries.length})`}
              </span>
            </label>
            {isAllSelected && (
              <span className="text-[11px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200/60">
                All Selected
              </span>
            )}
          </div>

          {/* Option on Top: "All Countries" card */}
          <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/80">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  isAllSelected
                    ? "bg-orange-100 text-orange-600"
                    : "bg-slate-200/80 text-slate-500"
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">All Countries</p>
                <p className="text-[11px] text-slate-500">
                  Make product available across all destination markets
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleAll}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                isAllSelected
                  ? "bg-orange-600 text-white shadow-2xs hover:bg-orange-700"
                  : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/90 shadow-2xs"
              }`}
            >
              <Check
                className={`w-3.5 h-3.5 ${
                  isAllSelected ? "text-white" : "text-slate-400"
                }`}
              />
              <span>{isAllSelected ? "All Selected" : "Select All"}</span>
            </button>
          </div>

          {/* Individual Country Pills */}
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto custom-scrollbar p-1.5 bg-slate-50/60 rounded-xl border border-slate-200/70">
            {countries.map((c: any) => {
              const isSelected =
                isAllSelected ||
                selectedAvailableCountries.some(
                  (id) =>
                    Number(id) === Number(c.id) || String(id) === String(c.id)
                );
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCountry(c.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                    isSelected
                      ? "bg-orange-600 text-white shadow-2xs"
                      : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80"
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 text-white" />}
                  <span>{c.country_name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
