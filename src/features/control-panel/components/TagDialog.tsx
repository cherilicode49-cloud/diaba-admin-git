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
import { Tag as TagIcon, Loader2 } from "lucide-react";

export interface TagFormData {
  tag: string;
  category: string | number;
  id?: any;
}

const defaultTagData: TagFormData = {
  tag: "",
  category: "",
};

interface TagDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  initialData?: TagFormData | null;
  categories: any[];
  onSubmit: (data: TagFormData) => Promise<void> | void;
  isSubmitting: boolean;
  trigger?: React.ReactNode;
}

export const TagDialog: React.FC<TagDialogProps> = ({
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
  } = useForm<TagFormData>({
    defaultValues: defaultTagData,
  });

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          tag: initialData.tag || "",
          category: initialData.category ? String(initialData.category) : "",
          id: initialData.id,
        });
      } else {
        reset(defaultTagData);
      }
    }
  }, [open, initialData, reset]);

  const onFormSubmit = async (data: TagFormData) => {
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
              <TagIcon className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-slate-900">
                {isEditMode ? "Edit Tag" : "Add New Tag"}
              </DialogTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Assign search indexing tag keywords to categories
              </p>
            </div>
          </div>
        </DialogHeader>

        <form className="space-y-4 pt-3" onSubmit={handleSubmit(onFormSubmit)}>
          <FormField label="Category" required error={errors.category?.message}>
            <Controller
              name="category"
              control={control}
              rules={{ required: "Category selection is required" }}
              render={({ field }) => (
                <SelectInput
                  value={field.value}
                  onChange={field.onChange}
                  options={categoryOptions}
                  placeholder="Select Category"
                  error={Boolean(errors.category)}
                />
              )}
            />
          </FormField>

          <FormField label="Tag Name" required error={errors.tag?.message}>
            <TextInput
              {...register("tag", { required: "Tag name is required" })}
              placeholder="e.g. Trendy, Best Seller, New Arrival"
              error={Boolean(errors.tag)}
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
                "Update Tag"
              ) : (
                "Add Tag"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TagDialog;
