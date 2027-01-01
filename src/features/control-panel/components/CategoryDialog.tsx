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
import { FormField, TextInput } from "@/components/form";
import ImageUploadBox from "@/components/ui/ImageUploadBox";
import { FolderTree, Loader2 } from "lucide-react";

export interface CategoryFormData {
  category: string;
  category_french: string;
  image: any;
  id?: any;
}

const defaultCategoryData: CategoryFormData = {
  category: "",
  category_french: "",
  image: null,
};

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  initialData?: CategoryFormData | null;
  onSubmit: (data: FormData) => Promise<void> | void;
  isSubmitting: boolean;
  trigger?: React.ReactNode;
}

export const CategoryDialog: React.FC<CategoryDialogProps> = ({
  open,
  onOpenChange,
  isEditMode,
  initialData,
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
  } = useForm<CategoryFormData>({
    defaultValues: defaultCategoryData,
  });

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          category: initialData.category || "",
          category_french: initialData.category_french || "",
          image: initialData.image || null,
          id: initialData.id,
        });
      } else {
        reset(defaultCategoryData);
      }
    }
  }, [open, initialData, reset]);

  const onFormSubmit = async (values: CategoryFormData) => {
    if (!isEditMode && !values.image) {
      return;
    }

    const data = new FormData();
    if (values.id) data.append("id", String(values.id));
    data.append("category", values.category);
    data.append("category_french", values.category_french);
    if (values.image) {
      data.append("image", values.image);
    }

    await onSubmit(data);
  };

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
                {isEditMode ? "Edit Category" : "Add New Category"}
              </DialogTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Define category classification and localized French label
              </p>
            </div>
          </div>
        </DialogHeader>

        <form className="space-y-4 pt-3" onSubmit={handleSubmit(onFormSubmit)}>
          <FormField label="Category Name" required error={errors.category?.message}>
            <TextInput
              {...register("category", { required: "Category name is required" })}
              placeholder="e.g. Electronics, Fashion"
              error={Boolean(errors.category)}
            />
          </FormField>

          <FormField
            label="Category In French"
            required
            error={errors.category_french?.message}
          >
            <TextInput
              {...register("category_french", {
                required: "French category name is required",
              })}
              placeholder="e.g. Électronique, Mode"
              error={Boolean(errors.category_french)}
            />
          </FormField>

          <FormField label="Category Image" required={!isEditMode}>
            <Controller
              name="image"
              control={control}
              rules={{ required: !isEditMode ? "Image is required" : false }}
              render={({ field }) => (
                <ImageUploadBox
                  index={0}
                  type="category"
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
                "Update Category"
              ) : (
                "Add Category"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CategoryDialog;
