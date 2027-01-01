import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, TextInput, SelectInput } from "@/components/form";
import ImageUploadBox from "@/components/ui/ImageUploadBox";
import { FolderTree, Loader2 } from "lucide-react";

export interface SubCategoryFormData {
  subcategory: string;
  subcategory_french: string;
  category_id: string | number;
  image: any;
  id?: any;
}

const defaultSubCategoryData: SubCategoryFormData = {
  subcategory: "",
  subcategory_french: "",
  category_id: "",
  image: null,
};

interface SubCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  initialData?: SubCategoryFormData | null;
  categories: any[];
  onSubmit: (data: FormData) => Promise<void> | void;
  isSubmitting: boolean;
  trigger?: React.ReactNode;
}

export const SubCategoryDialog: React.FC<SubCategoryDialogProps> = ({
  open,
  onOpenChange,
  isEditMode,
  initialData,
  categories,
  onSubmit,
  isSubmitting,
  trigger,
}) => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<SubCategoryFormData>({
    defaultValues: defaultSubCategoryData,
  });

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          subcategory: initialData.subcategory || "",
          subcategory_french: initialData.subcategory_french || "",
          category_id: initialData.category_id ? String(initialData.category_id) : "",
          image: initialData.image || null,
          id: initialData.id,
        });
      } else {
        reset(defaultSubCategoryData);
      }
    }
  }, [open, initialData, reset]);

  const onFormSubmit = async (values: SubCategoryFormData) => {
    if (!isEditMode && !values.image) {
      return;
    }

    const data = new FormData();
    if (values.id) data.append("id", String(values.id));
    data.append("subcategory", values.subcategory);
    data.append("subcategory_french", values.subcategory_french);
    data.append("category_id", String(values.category_id));
    if (values.image) {
      data.append("image", values.image);
    }

    await onSubmit(data);
  };

  const categoryOptions = categories.map((c: any) => ({
    label: c.category || c.name || `Category #${c.id}`,
    value: String(c.id),
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-md rounded-2xl shadow-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <FolderTree className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">
                {isEditMode ? "Edit Subcategory" : "Add New Subcategory"}
              </DialogTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Assign subcategory to parent classification and set French localized name
              </p>
            </div>
          </div>
        </DialogHeader>

        <form className="space-y-4 pt-3" onSubmit={handleSubmit(onFormSubmit)}>
          <FormField label="Parent Category" required error={errors.category_id?.message}>
            <Controller
              name="category_id"
              control={control}
              rules={{ required: "Parent category is required" }}
              render={({ field }) => (
                <SelectInput
                  value={field.value}
                  onChange={field.onChange}
                  options={categoryOptions}
                  placeholder="Select Parent Category"
                  error={Boolean(errors.category_id)}
                />
              )}
            />
          </FormField>

          <FormField
            label="Subcategory Name"
            required
            error={errors.subcategory?.message}
          >
            <TextInput
              {...register("subcategory", {
                required: "Subcategory name is required",
              })}
              placeholder="e.g. Smart Watches, T-Shirts"
              error={Boolean(errors.subcategory)}
            />
          </FormField>

          <FormField
            label="Subcategory In French"
            required
            error={errors.subcategory_french?.message}
          >
            <TextInput
              {...register("subcategory_french", {
                required: "French name is required",
              })}
              placeholder="e.g. Montres Intelligentes"
              error={Boolean(errors.subcategory_french)}
            />
          </FormField>

          <FormField label="Subcategory Image" required={!isEditMode}>
            <Controller
              name="image"
              control={control}
              rules={{ required: !isEditMode ? "Image is required" : false }}
              render={({ field }) => (
                <ImageUploadBox
                  index={0}
                  type="subcategory"
                  disabled={false}
                  required={!isEditMode}
                  imageData={field.value}
                  handleImageChange={(e: any) => {
                    const file = e.target.files[0];
                    field.onChange(file);
                  }}
                  onImageRemove={() => field.onChange(null)}
                />
              )}
            />
          </FormField>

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
                "Update Subcategory"
              ) : (
                "Add Subcategory"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SubCategoryDialog;
