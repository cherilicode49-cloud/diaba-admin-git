// src/features/products/components/form/SpecificationsBuilder.tsx
import React from "react";
import { UseFormReturn } from "react-hook-form";
import { ProductFormData, ProductSpecification } from "../../types";
import { Button } from "@/components/ui/button";
import { Sliders, Plus, Trash2 } from "lucide-react";

interface SpecificationsBuilderProps {
  form: UseFormReturn<ProductFormData>;
}

export const SpecificationsBuilder: React.FC<SpecificationsBuilderProps> = ({ form }) => {
  const { watch, setValue } = form;
  const specifications = watch("specifications") || [];

  const addSpecification = () => {
    const newSpec: ProductSpecification = {
      key: "",
      key_french: "",
      value: "",
      value_french: "",
    };
    setValue("specifications", [...specifications, newSpec]);
  };

  const removeSpecification = (index: number) => {
    setValue(
      "specifications",
      specifications.filter((_, idx) => idx !== index)
    );
  };

  const updateSpecification = (
    index: number,
    field: keyof ProductSpecification,
    val: string
  ) => {
    const updated = [...specifications];
    updated[index] = { ...updated[index], [field]: val };
    setValue("specifications", updated);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Dynamic Specifications</h2>
            <p className="text-xs text-slate-500">
              Technical attributes and features (e.g. Battery Life, Bluetooth Version, Power)
            </p>
          </div>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={addSpecification}
          className="text-xs h-8 border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Spec</span>
        </Button>
      </div>

      {specifications.length === 0 ? (
        <div className="p-5 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
          <p className="text-xs text-slate-500 mb-2">
            No custom specifications defined. Add key-value technical parameters to assist customer buying decisions.
          </p>
          <Button
            type="button"
            size="sm"
            onClick={addSpecification}
            className="text-xs h-7 bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 shadow-2xs gap-1"
          >
            <Plus className="w-3 h-3" />
            <span>Add Specification Parameter</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {specifications.map((spec, idx) => (
            <div
              key={idx}
              className="p-3 bg-slate-50/70 rounded-xl border border-slate-200/80 flex flex-wrap items-center gap-2.5"
            >
              <div className="flex-1 min-w-[140px]">
                <input
                  type="text"
                  value={spec.key}
                  onChange={(e) => updateSpecification(idx, "key", e.target.value)}
                  placeholder="Key (EN, e.g. Battery)"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 font-medium"
                />
              </div>

              <div className="flex-1 min-w-[140px]">
                <input
                  type="text"
                  value={spec.key_french || ""}
                  onChange={(e) => updateSpecification(idx, "key_french", e.target.value)}
                  placeholder="Key (FR, e.g. Autonomie)"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500"
                />
              </div>

              <div className="flex-1 min-w-[140px]">
                <input
                  type="text"
                  value={spec.value}
                  onChange={(e) => updateSpecification(idx, "value", e.target.value)}
                  placeholder="Value (EN, e.g. 30 Hours)"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500 font-semibold"
                />
              </div>

              <div className="flex-1 min-w-[140px]">
                <input
                  type="text"
                  value={spec.value_french || ""}
                  onChange={(e) => updateSpecification(idx, "value_french", e.target.value)}
                  placeholder="Value (FR, e.g. 30 Heures)"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500"
                />
              </div>

              <button
                type="button"
                onClick={() => removeSpecification(idx)}
                className="h-8 w-8 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 flex items-center justify-center transition-colors shrink-0"
                title="Remove Specification"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
