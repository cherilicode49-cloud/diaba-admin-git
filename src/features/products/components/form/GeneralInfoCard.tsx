// src/features/products/components/form/GeneralInfoCard.tsx
import React, { useMemo } from "react";
import { UseFormReturn, Controller } from "react-hook-form";
import { ProductFormData } from "../../types";
import { FormField, TextInput, SelectInput } from "@/components/form";
import JoditTextEditor from "@/components/ui/JoditTextEditor";
import { Info } from "lucide-react";

interface GeneralInfoCardProps {
  form: UseFormReturn<ProductFormData>;
  categories: any[];
  subcategories: any[];
}

export const GeneralInfoCard: React.FC<GeneralInfoCardProps> = ({
  form,
  categories,
  subcategories,
}) => {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const selectedCategory = watch("category");

  // Category options
  const categoryOptions = useMemo(() => {
    return categories.map((cat: any) => ({
      label: cat.category || cat.category_name || cat.name || `Category #${cat.id}`,
      value: String(cat.id),
    }));
  }, [categories]);

  // Filter subcategories by selected category if relation exists
  const subcategoryOptions = useMemo(() => {
    let filtered = subcategories;
    if (selectedCategory) {
      filtered = subcategories.filter(
        (sub: any) =>
          String(sub.category) === String(selectedCategory) ||
          String(sub.category_id) === String(selectedCategory)
      );
    }
    return filtered.map((sub: any) => ({
      label: sub.subcategory || sub.subcategory_name || sub.name || `Sub #${sub.id}`,
      value: String(sub.id),
    }));
  }, [subcategories, selectedCategory]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
          <Info className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">General Information</h2>
          <p className="text-xs text-slate-500">
            Configure primary taxonomy, bilingual product naming, and detailed descriptions
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Category & Subcategory Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Category"
            required
            error={errors.category?.message}
          >
            <Controller
              name="category"
              control={control}
              rules={{ required: "Category is required" }}
              render={({ field }) => (
                <SelectInput
                  value={field.value ? String(field.value) : ""}
                  onChange={(val) => {
                    field.onChange(val);
                    // Reset subcategory if not matching
                    setValue("subcategory", "");
                  }}
                  options={categoryOptions}
                  placeholder="Select Category"
                  error={Boolean(errors.category)}
                />
              )}
            />
          </FormField>

          <FormField
            label="Sub-Category"
            required
            error={errors.subcategory?.message}
          >
            <Controller
              name="subcategory"
              control={control}
              rules={{ required: "Sub-Category is required" }}
              render={({ field }) => (
                <SelectInput
                  value={field.value ? String(field.value) : ""}
                  onChange={field.onChange}
                  options={subcategoryOptions}
                  placeholder={
                    subcategoryOptions.length === 0
                      ? selectedCategory
                        ? "No subcategories found"
                        : "Select category first"
                      : "Select Sub-Category"
                  }
                  disabled={!selectedCategory || subcategoryOptions.length === 0}
                  error={Boolean(errors.subcategory)}
                />
              )}
            />
          </FormField>
        </div>

        {/* Product Names: English & French */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Product Name (English)"
            required
            error={errors.product_name?.message}
          >
            <TextInput
              {...register("product_name", {
                required: "English product name is required",
              })}
              placeholder="e.g. Foot Massage Machine Model 088"
              error={Boolean(errors.product_name)}
            />
          </FormField>

          <FormField
            label="Product Name (French / Display Name)"
            required
            error={errors.product_name_french?.message}
          >
            <TextInput
              {...register("product_name_french", {
                required: "French product name is required",
              })}
              placeholder="e.g. Machine de massage des pieds Modèle 088"
              error={Boolean(errors.product_name_french)}
            />
          </FormField>
        </div>

        {/* Description: English */}
        <FormField
          label="Description (English)"
          hint="Detailed specifications, features, and formatted benefits of the product"
          error={errors.description?.message}
        >
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <JoditTextEditor
                value={field.value || ""}
                onChange={field.onChange}
                placeholder="Describe the product, features, materials, and usage..."
                minHeight={260}
              />
            )}
          />
        </FormField>

        {/* Description: French */}
        <FormField
          label="Description (French)"
          hint="Description complète en français pour les utilisateurs francophones"
          error={errors.description_french?.message}
        >
          <Controller
            name="description_french"
            control={control}
            render={({ field }) => (
              <JoditTextEditor
                value={field.value || ""}
                onChange={field.onChange}
                placeholder="Décrivez le produit, ses caractéristiques et ses avantages..."
                minHeight={260}
              />
            )}
          />
        </FormField>
      </div>
    </div>
  );
};
