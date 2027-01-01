// src/features/products/components/form/LogisticsDimensionsCard.tsx
import React from "react";
import { UseFormReturn, Controller } from "react-hook-form";
import { ProductFormData } from "../../types";
import { FormField, SelectInput, TextInput } from "@/components/form";
import { Truck, PackageCheck, Layers } from "lucide-react";

interface LogisticsDimensionsCardProps {
  form: UseFormReturn<ProductFormData>;
  productTypes?: any[];
  packagingList?: any[];
}

export const LogisticsDimensionsCard: React.FC<LogisticsDimensionsCardProps> = ({
  form,
  productTypes = [],
  packagingList = [],
}) => {
  const { control, register } = form;

  const typeOptions = [
    { label: "Standard Classification", value: "" },
    ...productTypes.map((pt: any) => ({
      label: pt.product_type || pt.name || `Type #${pt.id}`,
      value: String(pt.id),
    })),
  ];

  const packagingOptions = [
    { label: "Standard Packaging", value: "" },
    ...packagingList.map((pkg: any) => ({
      label: pkg.packaging_by || pkg.name || `Packaging #${pkg.id}`,
      value: String(pkg.id),
    })),
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
        <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
          <Truck className="w-3.5 h-3.5" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900">Logistics & Packaging Standards</h2>
          <p className="text-[11px] text-slate-500">Shipping method, unit of measure, and packaging types</p>
        </div>
      </div>

      <div className="space-y-3">
        {/* Shipping Mode & Unit of Measure */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Shipping Method" required>
            <Controller
              name="shipping_via"
              control={control}
              render={({ field }) => (
                <SelectInput
                  value={field.value || "By Ship"}
                  onChange={field.onChange}
                  options={[
                    { label: "By Ship (Maritime)", value: "By Ship" },
                    { label: "By Air (Express Aérien)", value: "By Air" },
                    { label: "By Express (Courier)", value: "By Express" },
                  ]}
                />
              )}
            />
          </FormField>

          <FormField label="Unit of Measure" required>
            <Controller
              name="unit_of_measure"
              control={control}
              render={({ field }) => (
                <SelectInput
                  value={field.value || "carton"}
                  onChange={field.onChange}
                  options={[
                    { label: "Carton (Carton)", value: "carton" },
                    { label: "Piece (Pièce)", value: "piece" },
                    { label: "Set (Ensemble)", value: "set" },
                    { label: "Box (Boîte)", value: "box" },
                    { label: "Pair (Paire)", value: "pair" },
                    { label: "Kilogram (kg)", value: "kg" },
                  ]}
                />
              )}
            />
          </FormField>
        </div>

        {/* Product Classification / Type & Packaging Standard */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <FormField label="Product Classification Type">
            <Controller
              name="product_type"
              control={control}
              render={({ field }) => (
                <SelectInput
                  value={field.value ? String(field.value) : ""}
                  onChange={field.onChange}
                  options={typeOptions}
                />
              )}
            />
          </FormField>

          <FormField label="Packaging Standard / Style">
            <Controller
              name="product_packaging"
              control={control}
              render={({ field }) => (
                <SelectInput
                  value={field.value ? String(field.value) : ""}
                  onChange={field.onChange}
                  options={packagingOptions}
                />
              )}
            />
          </FormField>
        </div>

        {/* Packaging Specification / Detail */}
        <div>
          <FormField label="Packaging Specification / Detail">
            <TextInput
              {...register("product_packaging_value")}
              placeholder="e.g. Retail Color Box, Protective Blister"
            />
          </FormField>
        </div>
      </div>
    </div>
  );
};
