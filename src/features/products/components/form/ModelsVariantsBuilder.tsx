// src/features/products/components/form/ModelsVariantsBuilder.tsx
import React, { useRef } from "react";
import { UseFormReturn } from "react-hook-form";
import { ProductFormData, ModelFormItem, VariantFormItem } from "../../types";
import { Button } from "@/components/ui/button";
import { SelectInput } from "@/components/form";
import {
  Boxes,
  Plus,
  Trash2,
  Image as ImageIcon,
  Layers,
  Sparkles,
  UploadCloud,
  X,
  Box,
  Truck,
} from "lucide-react";

interface ModelsVariantsBuilderProps {
  form: UseFormReturn<ProductFormData>;
  vendors: any[];
}

export const ModelsVariantsBuilder: React.FC<ModelsVariantsBuilderProps> = ({
  form,
  vendors,
}) => {
  const { watch, setValue } = form;
  const models = watch("models") || [];

  // File input refs for model and variant uploads
  const modelFileInputs = useRef<{ [key: number]: HTMLInputElement | null }>({});
  const variantFileInputs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  // Quantity-wise price tier helpers
  const addPriceTier = (modelIdx: number, variantIdx: number) => {
    const updated = [...models];
    const currentTiers = updated[modelIdx].variants[variantIdx].price_tiers || [];
    const lastTier = currentTiers[currentTiers.length - 1];
    let nextMinQty: string | number = 1;
    if (lastTier) {
      const lastMax = Number(lastTier.max_qty);
      if (!isNaN(lastMax) && lastMax > 0) {
        nextMinQty = lastMax + 1;
      } else if (lastTier.min_qty !== "" && !isNaN(Number(lastTier.min_qty))) {
        nextMinQty = Number(lastTier.min_qty) + 1;
      }
    }
    updated[modelIdx].variants[variantIdx].price_tiers = [
      ...currentTiers,
      { min_qty: nextMinQty, max_qty: "", price: "" },
    ];
    setValue("models", updated, { shouldDirty: true });
  };

  const updatePriceTier = (
    modelIdx: number,
    variantIdx: number,
    tierIdx: number,
    field: "min_qty" | "max_qty" | "price",
    val: string
  ) => {
    const updated = [...models];
    const currentTiers = [...(updated[modelIdx].variants[variantIdx].price_tiers || [])];
    currentTiers[tierIdx] = { ...currentTiers[tierIdx], [field]: val };

    // Keep subsequent slab's min_qty = previous max_qty + 1
    if (field === "max_qty" && tierIdx + 1 < currentTiers.length) {
      const maxNum = Number(val);
      if (val !== "" && !isNaN(maxNum) && maxNum > 0) {
        currentTiers[tierIdx + 1] = {
          ...currentTiers[tierIdx + 1],
          min_qty: maxNum + 1,
        };
      }
    }

    updated[modelIdx].variants[variantIdx].price_tiers = currentTiers;
    setValue("models", updated, { shouldDirty: true });
  };

  const removePriceTier = (modelIdx: number, variantIdx: number, tierIdx: number) => {
    const updated = [...models];
    const currentTiers = (updated[modelIdx].variants[variantIdx].price_tiers || []).filter(
      (_, idx) => idx !== tierIdx
    );
    // Re-sync min_qty of the slab that shifted into tierIdx
    if (tierIdx > 0 && tierIdx < currentTiers.length) {
      const prevMax = Number(currentTiers[tierIdx - 1].max_qty);
      if (!isNaN(prevMax) && prevMax > 0) {
        currentTiers[tierIdx] = { ...currentTiers[tierIdx], min_qty: prevMax + 1 };
      }
    }
    updated[modelIdx].variants[variantIdx].price_tiers = currentTiers;
    setValue("models", updated, { shouldDirty: true });
  };

  // 1. Add Model
  const addModel = () => {
    const newModel: ModelFormItem = {
      name: `Model ${models.length + 1}`,
      model_name_french: `Modèle ${models.length + 1}`,
      image: null,
      variants: [
        {
          name: "Standard",
          variant_name_french: "Standard",
          price: watch("price") || 0,
          vendor: watch("vendor") || null,
          vendor_price: 0,
          length: "",
          width: "",
          height: "",
          weight: "",
          carton_length: "",
          carton_width: "",
          carton_height: "",
          carton_weight: "",
        },
      ],
    };
    setValue("models", [...models, newModel]);
  };

  // 2. Remove Model
  const removeModel = (modelIndex: number) => {
    const updated = models.filter((_, idx) => idx !== modelIndex);
    setValue("models", updated);
  };

  // 3. Update Model
  const updateModelField = (modelIndex: number, field: keyof ModelFormItem, val: any) => {
    const updated = [...models];
    updated[modelIndex] = { ...updated[modelIndex], [field]: val };
    setValue("models", updated);
  };

  // 4. Add Variant under Model
  const addVariant = (modelIndex: number) => {
    const currentVariants = models[modelIndex].variants || [];
    const newVariant: VariantFormItem = {
      name: `Variant ${currentVariants.length + 1}`,
      variant_name_french: `Variante ${currentVariants.length + 1}`,
      price: watch("price") || 0,
      vendor: watch("vendor") || null,
      vendor_price: 0,
      length: "",
      width: "",
      height: "",
      weight: "",
      carton_length: "",
      carton_width: "",
      carton_height: "",
      carton_weight: "",
    };
    const updated = [...models];
    updated[modelIndex] = {
      ...updated[modelIndex],
      variants: [...currentVariants, newVariant],
    };
    setValue("models", updated);
  };

  // 5. Remove Variant under Model
  const removeVariant = (modelIndex: number, variantIndex: number) => {
    const updated = [...models];
    updated[modelIndex] = {
      ...updated[modelIndex],
      variants: updated[modelIndex].variants.filter((_, idx) => idx !== variantIndex),
    };
    setValue("models", updated);
  };

  // 6. Update Variant under Model
  const updateVariantField = (
    modelIndex: number,
    variantIndex: number,
    field: keyof VariantFormItem,
    val: any
  ) => {
    const updated = [...models];
    const variants = [...updated[modelIndex].variants];
    variants[variantIndex] = { ...variants[variantIndex], [field]: val };
    updated[modelIndex] = { ...updated[modelIndex], variants };
    setValue("models", updated);
  };

  // 7. Auto-calculate lowest variant price and sync to base price
  const syncLowestPrice = () => {
    let minPrice = Infinity;
    models.forEach((m) => {
      m.variants.forEach((v) => {
        const p = Number(v.price);
        if (!isNaN(p) && p > 0 && p < minPrice) {
          minPrice = p;
        }
      });
    });
    if (minPrice !== Infinity) {
      setValue("price", minPrice.toFixed(2));
    }
  };

  const vendorOptions = vendors.map((v: any) => ({
    id: v.id,
    name: v.vendor_name || v.company_name || `Vendor #${v.id}`,
  }));

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-7 space-y-6">
      {/* ── Card Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <Boxes className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Models & Variants Builder</h2>
            <p className="text-xs text-slate-500">
              Configure product models, sub-variants, images, prices, item dimensions & carton logistics
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {models.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={syncLowestPrice}
              className="text-xs font-semibold rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5"
              title="Automatically set product base price to the lowest variant price"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Sync Lowest Price</span>
            </Button>
          )}

          <Button
            type="button"
            size="sm"
            onClick={addModel}
            className="text-xs font-bold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-2xs gap-1.5 px-3.5 py-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Model</span>
          </Button>
        </div>
      </div>

      {models.length === 0 ? (
        <div className="p-10 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-3 bg-slate-50/50">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Layers className="w-7 h-7" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">No Models Defined</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-0.5">
              Every product requires at least one model with one or more sub-variants.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={addModel}
            className="bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-bold rounded-xl px-4 py-2"
          >
            Create Default Model
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {models.map((model, modelIdx) => {
            const modelImgPreview =
              model.imageFile instanceof File
                ? URL.createObjectURL(model.imageFile)
                : typeof model.image === "string"
                ? model.image
                : null;

            return (
              <div
                key={modelIdx}
                className="rounded-2xl border-2 border-slate-200/90 bg-slate-50/40 p-5 sm:p-6 space-y-5"
              >
                {/* ── Model Header & Details ── */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
                  <div className="flex items-center gap-4 flex-1 min-w-[300px]">
                    {/* Model Image Upload - Noticeably Bigger (w-18 h-18) */}
                    <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl border-2 border-slate-200 bg-white overflow-hidden shrink-0 flex items-center justify-center shadow-xs group">
                      <input
                        type="file"
                        accept="image/*"
                        ref={(el) => (modelFileInputs.current[modelIdx] = el)}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          updateModelField(modelIdx, "imageFile", file);
                        }}
                      />
                      {modelImgPreview ? (
                        <>
                          <img
                            src={modelImgPreview}
                            alt={model.name}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => modelFileInputs.current[modelIdx]?.click()}
                            className="absolute inset-0 bg-slate-900/60 text-white text-[11px] font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                          >
                            Change
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => modelFileInputs.current[modelIdx]?.click()}
                          className="w-full h-full flex flex-col items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-slate-50 transition-colors p-1 text-center cursor-pointer"
                          title="Upload Model Image"
                        >
                          <UploadCloud className="w-6 h-6 mb-0.5" />
                          <span className="text-[10px] font-semibold">Photo</span>
                        </button>
                      )}
                    </div>

                    {/* Model Names (EN & FR) - Spacious inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                          Model Name (English) *
                        </label>
                        <input
                          type="text"
                          value={model.name}
                          onChange={(e) => updateModelField(modelIdx, "name", e.target.value)}
                          placeholder="e.g. Standard Model, Pro Edition"
                          className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-2xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                          Model Name (French)
                        </label>
                        <input
                          type="text"
                          value={model.model_name_french || ""}
                          onChange={(e) =>
                            updateModelField(modelIdx, "model_name_french", e.target.value)
                          }
                          placeholder="e.g. Modèle standard"
                          className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-2xs"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => addVariant(modelIdx)}
                      className="text-xs h-9 px-3.5 border-indigo-200 text-indigo-700 hover:bg-indigo-50 gap-1.5 rounded-xl font-bold shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Variant</span>
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => removeModel(modelIdx)}
                      className="h-9 w-9 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl"
                      title="Delete Model"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* ── Variants List under Model ── */}
                <div className="space-y-4 pt-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1 flex items-center justify-between">
                    <span>Sub-Variants ({model.variants?.length || 0})</span>
                  </div>

                  {model.variants?.map((variant, variantIdx) => {
                    const variantKey = `${modelIdx}-${variantIdx}`;
                    const variantImgPreview =
                      variant.imageFile instanceof File
                        ? URL.createObjectURL(variant.imageFile)
                        : typeof variant.image === "string"
                        ? variant.image
                        : null;

                    return (
                      <div
                        key={variantIdx}
                        className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-4 hover:border-slate-300 transition-all"
                      >
                        {/* ── Row 1: Image, Names & Delete ── */}
                        <div className="flex flex-wrap items-center gap-3.5">
                          {/* Variant Image - Noticeably Bigger (w-16 h-16) */}
                          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl border-2 border-slate-200 bg-slate-50 overflow-hidden shrink-0 flex items-center justify-center group shadow-2xs">
                            <input
                              type="file"
                              accept="image/*"
                              ref={(el) => (variantFileInputs.current[variantKey] = el)}
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0] || null;
                                updateVariantField(modelIdx, variantIdx, "imageFile", file);
                              }}
                            />
                            {variantImgPreview ? (
                              <>
                                <img
                                  src={variantImgPreview}
                                  alt={variant.name}
                                  className="w-full h-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => variantFileInputs.current[variantKey]?.click()}
                                  className="absolute inset-0 bg-slate-900/60 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                                >
                                  Change
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => variantFileInputs.current[variantKey]?.click()}
                                className="w-full h-full flex flex-col items-center justify-center text-slate-400 hover:text-indigo-600 transition-colors p-1 text-center cursor-pointer"
                                title="Upload Variant Image"
                              >
                                <ImageIcon className="w-5 h-5 mb-0.5" />
                                <span className="text-[9px] font-semibold">Image</span>
                              </button>
                            )}
                          </div>

                          {/* Variant Name (EN) */}
                          <div className="flex-1 min-w-[160px]">
                            <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                              Variant Name (English) *
                            </label>
                            <input
                              type="text"
                              value={variant.name}
                              onChange={(e) =>
                                updateVariantField(modelIdx, variantIdx, "name", e.target.value)
                              }
                              placeholder="e.g. Midnight Black / 64GB"
                              className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs font-semibold bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 shadow-2xs"
                            />
                          </div>

                          {/* Variant Name (FR) */}
                          <div className="flex-1 min-w-[160px]">
                            <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                              Variant Name (French)
                            </label>
                            <input
                              type="text"
                              value={variant.variant_name_french || ""}
                              onChange={(e) =>
                                updateVariantField(
                                  modelIdx,
                                  variantIdx,
                                  "variant_name_french",
                                  e.target.value
                                )
                              }
                              placeholder="e.g. Noir Minuit / 64Go"
                              className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 shadow-2xs"
                            />
                          </div>

                          {/* Remove Variant */}
                          {model.variants.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeVariant(modelIdx, variantIdx)}
                              className="h-9 w-9 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer shrink-0 mt-3"
                              title="Delete Variant"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {/* ── Row 2: Pricing & Supplier Commercials Bar ── */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50/70 border border-slate-100">
                          <div>
                            <label className="text-[10px] font-bold text-slate-600 block mb-1">
                              Selling Price ($) *
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={variant.price || ""}
                              onChange={(e) =>
                                updateVariantField(modelIdx, variantIdx, "price", e.target.value)
                              }
                              placeholder="0.00"
                              className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs font-bold text-emerald-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-2xs"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-semibold text-slate-600 block mb-1">
                              Supplying Vendor
                            </label>
                            <SelectInput
                              value={variant.vendor ? String(variant.vendor) : ""}
                              onChange={(val) =>
                                updateVariantField(modelIdx, variantIdx, "vendor", val)
                              }
                              options={[
                                { label: "No vendor (Admin)", value: "" },
                                ...vendorOptions.map((v) => ({
                                  label: v.name,
                                  value: String(v.id),
                                })),
                              ]}
                              searchable={true}
                              searchPlaceholder="Search vendor..."
                              placeholder="No vendor (Admin)"
                              triggerClassName="h-9 px-3 rounded-xl text-xs"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] font-semibold text-slate-600 block mb-1">
                              Vendor Cost Price ($)
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={variant.vendor_price || ""}
                              onChange={(e) =>
                                updateVariantField(
                                  modelIdx,
                                  variantIdx,
                                  "vendor_price",
                                  e.target.value
                                )
                              }
                              placeholder="0.00"
                              className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 shadow-2xs"
                            />
                          </div>
                        </div>

                        {/* ── Row 3: Quantity-Wise Pricing (Optional) ── */}
                        <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-100 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-slate-700">
                              Quantity-Wise Pricing (Optional)
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => addPriceTier(modelIdx, variantIdx)}
                              className="h-7 px-2.5 text-[11px] font-semibold rounded-lg border-slate-200 text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700 gap-1"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Add Price Tier</span>
                            </Button>
                          </div>

                          {(variant.price_tiers || []).length > 0 && (
                            <div className="space-y-2">
                              {(variant.price_tiers || []).map((tier, tierIdx) => (
                                <div
                                  key={tierIdx}
                                  className="grid grid-cols-12 gap-2 items-end"
                                >
                                  <div className="col-span-4">
                                    {tierIdx === 0 && (
                                      <label className="text-[10px] font-medium text-slate-500 block mb-1">
                                        Min Qty
                                      </label>
                                    )}
                                    <input
                                      type="number"
                                      min={
                                        tierIdx > 0 &&
                                        (variant.price_tiers || [])[tierIdx - 1]?.max_qty
                                          ? Number((variant.price_tiers || [])[tierIdx - 1].max_qty) + 1
                                          : 1
                                      }
                                      readOnly={
                                        tierIdx > 0 &&
                                        Boolean((variant.price_tiers || [])[tierIdx - 1]?.max_qty)
                                      }
                                      value={tier.min_qty}
                                      onChange={(e) =>
                                        updatePriceTier(
                                          modelIdx,
                                          variantIdx,
                                          tierIdx,
                                          "min_qty",
                                          e.target.value
                                        )
                                      }
                                      placeholder="1"
                                      className={`w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 ${
                                        tierIdx > 0 &&
                                        Boolean((variant.price_tiers || [])[tierIdx - 1]?.max_qty)
                                          ? "bg-slate-100 text-slate-600 cursor-not-allowed"
                                          : "bg-white text-slate-800"
                                      }`}
                                    />
                                  </div>

                                  <div className="col-span-4">
                                    {tierIdx === 0 && (
                                      <label className="text-[10px] font-medium text-slate-500 block mb-1">
                                        Max Qty (blank = +)
                                      </label>
                                    )}
                                    <input
                                      type="number"
                                      min="1"
                                      value={tier.max_qty}
                                      onChange={(e) =>
                                        updatePriceTier(
                                          modelIdx,
                                          variantIdx,
                                          tierIdx,
                                          "max_qty",
                                          e.target.value
                                        )
                                      }
                                      placeholder="100 or blank"
                                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500"
                                    />
                                  </div>

                                  <div className="col-span-3">
                                    {tierIdx === 0 && (
                                      <label className="text-[10px] font-medium text-slate-500 block mb-1">
                                        Price ($)
                                      </label>
                                    )}
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={tier.price}
                                      onChange={(e) =>
                                        updatePriceTier(
                                          modelIdx,
                                          variantIdx,
                                          tierIdx,
                                          "price",
                                          e.target.value
                                        )
                                      }
                                      placeholder="10.00"
                                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold text-emerald-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                    />
                                  </div>

                                  <div className="col-span-1 flex justify-end">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removePriceTier(modelIdx, variantIdx, tierIdx)
                                      }
                                      className="h-8 w-8 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                                      title="Remove Price Tier"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* ── Row 4: Dimensions & Carton Logistics (Spacious & Clean) ── */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                          {/* Item Dimensions */}
                          <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80 space-y-2.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                              <Box className="w-3.5 h-3.5 text-indigo-600" />
                              <span>Item Dimensions (cm / kg)</span>
                            </div>

                            <div className="grid grid-cols-4 gap-2">
                              <div>
                                <label className="text-[10px] font-medium text-slate-500 block mb-1">
                                  L (cm)
                                </label>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={variant.length ?? ""}
                                  onChange={(e) =>
                                    updateVariantField(modelIdx, variantIdx, "length", e.target.value)
                                  }
                                  placeholder="0"
                                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono shadow-2xs"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-medium text-slate-500 block mb-1">
                                  W (cm)
                                </label>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={variant.width ?? ""}
                                  onChange={(e) =>
                                    updateVariantField(modelIdx, variantIdx, "width", e.target.value)
                                  }
                                  placeholder="0"
                                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono shadow-2xs"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-medium text-slate-500 block mb-1">
                                  H (cm)
                                </label>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={variant.height ?? ""}
                                  onChange={(e) =>
                                    updateVariantField(modelIdx, variantIdx, "height", e.target.value)
                                  }
                                  placeholder="0"
                                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono shadow-2xs"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-medium text-slate-500 block mb-1">
                                  Weight (kg)
                                </label>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={variant.weight ?? ""}
                                  onChange={(e) =>
                                    updateVariantField(modelIdx, variantIdx, "weight", e.target.value)
                                  }
                                  placeholder="0"
                                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono shadow-2xs"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Carton Dimensions */}
                          <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80 space-y-2.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                              <Truck className="w-3.5 h-3.5 text-amber-600" />
                              <span>Carton Dimensions (cm / kg)</span>
                            </div>

                            <div className="grid grid-cols-4 gap-2">
                              <div>
                                <label className="text-[10px] font-medium text-slate-500 block mb-1">
                                  Carton L
                                </label>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={variant.carton_length ?? ""}
                                  onChange={(e) =>
                                    updateVariantField(
                                      modelIdx,
                                      variantIdx,
                                      "carton_length",
                                      e.target.value
                                    )
                                  }
                                  placeholder="0"
                                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono shadow-2xs"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-medium text-slate-500 block mb-1">
                                  Carton W
                                </label>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={variant.carton_width ?? ""}
                                  onChange={(e) =>
                                    updateVariantField(
                                      modelIdx,
                                      variantIdx,
                                      "carton_width",
                                      e.target.value
                                    )
                                  }
                                  placeholder="0"
                                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono shadow-2xs"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-medium text-slate-500 block mb-1">
                                  Carton H
                                </label>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={variant.carton_height ?? ""}
                                  onChange={(e) =>
                                    updateVariantField(
                                      modelIdx,
                                      variantIdx,
                                      "carton_height",
                                      e.target.value
                                    )
                                  }
                                  placeholder="0"
                                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono shadow-2xs"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-medium text-slate-500 block mb-1">
                                  Gross Wt (kg)
                                </label>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={variant.carton_weight ?? ""}
                                  onChange={(e) =>
                                    updateVariantField(
                                      modelIdx,
                                      variantIdx,
                                      "carton_weight",
                                      e.target.value
                                    )
                                  }
                                  placeholder="0"
                                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono shadow-2xs"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
