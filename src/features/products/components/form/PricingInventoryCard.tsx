// src/features/products/components/form/PricingInventoryCard.tsx
import React, { useEffect } from "react";
import { UseFormReturn, Controller } from "react-hook-form";
import { ProductFormData } from "../../types";
import { FormField, TextInput, SelectInput } from "@/components/form";
import { DollarSign, Layers } from "lucide-react";

interface PricingInventoryCardProps {
  form: UseFormReturn<ProductFormData>;
}

export const PricingInventoryCard: React.FC<PricingInventoryCardProps> = ({ form }) => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const basePrice = watch("price");
  const discount = watch("discount");

  // Automatically compute final_price when price or discount changes
  useEffect(() => {
    const numPrice = Number(basePrice) || 0;
    const numDiscount = Number(discount) || 0;

    if (numPrice > 0) {
      if (numDiscount > 0) {
        // If discount looks like percentage (e.g. <= 100), or fixed amount:
        const calculated =
          numDiscount <= 100
            ? numPrice - (numPrice * numDiscount) / 100
            : Math.max(0, numPrice - numDiscount);
        setValue("final_price", calculated.toFixed(2));
      } else {
        setValue("final_price", numPrice.toFixed(2));
      }
    }
  }, [basePrice, discount, setValue]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
          <DollarSign className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">Pricing & Inventory</h2>
          <p className="text-xs text-slate-500">Base pricing, discounts, and inventory control</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Currency & Base Price */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Currency">
            <Controller
              name="price_currency"
              control={control}
              render={({ field }) => (
                <SelectInput
                  value={field.value || "USD"}
                  onChange={field.onChange}
                  options={[
                    { label: "USD ($)", value: "USD" },
                    { label: "XOF (CFA)", value: "XOF" },
                  ]}
                />
              )}
            />
          </FormField>

          <FormField
            label="Base Price"
            required
            hint="Overwritten by lowest variant"
            error={errors.price?.message}
          >
            <TextInput
              type="number"
              step="0.01"
              {...register("price", {
                required: "Price is required",
                min: { value: 0.01, message: "Must be > 0" },
              })}
              placeholder="0.00"
              error={Boolean(errors.price)}
            />
          </FormField>
        </div>

        {/* Discount & Final Price */}
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Discount (%)" hint="Optional percentage">
            <TextInput
              type="number"
              step="0.1"
              {...register("discount")}
              placeholder="e.g. 10"
            />
          </FormField>

          <FormField label="Final Price" hint="Calculated customer price">
            <TextInput
              type="number"
              step="0.01"
              {...register("final_price")}
              placeholder="0.00"
              className="bg-slate-50 font-semibold"
            />
          </FormField>
        </div>

        {/* Stock & Quantities */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2 mb-3">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Stock & Purchase Limits
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Total Stock" hint="Physical quantity">
              <TextInput
                type="number"
                {...register("quantity")}
                placeholder="e.g. 100"
              />
            </FormField>

            <FormField label="Available Qty" hint="For sale">
              <TextInput
                type="number"
                {...register("available_quantity")}
                placeholder="e.g. 100"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3">
            <FormField label="Min Order (MOQ)">
              <TextInput
                type="number"
                {...register("min_order_quantity")}
                placeholder="e.g. 1"
              />
            </FormField>

            <FormField label="Max Order Qty">
              <TextInput
                type="number"
                {...register("max_order_quantity")}
                placeholder="No limit"
              />
            </FormField>
          </div>
        </div>
      </div>
    </div>
  );
};
