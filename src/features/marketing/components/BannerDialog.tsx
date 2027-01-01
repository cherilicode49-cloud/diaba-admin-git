import React, { useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, TextInput, SelectInput } from "@/components/form";
import { Upload, Trash2, Image as ImageIcon, Loader2 } from "lucide-react";
import { IMAGE } from "@/config/api.config";
import { Banner, BannerFormData } from "../types";

interface BannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banner?: Banner | null;
  onSubmit: (formData: BannerFormData) => Promise<boolean>;
  loading?: boolean;
}

export const BannerDialog: React.FC<BannerDialogProps> = ({
  open,
  onOpenChange,
  banner,
  onSubmit,
  loading = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<BannerFormData>({
    defaultValues: {
      id: "",
      banner_type: "container",
      language: "en",
      banner_for: "web",
      title: "",
      status: "active",
      image: null,
      image_url: "",
    },
  });

  const imageUrl = watch("image_url");

  useEffect(() => {
    if (open) {
      if (banner) {
        reset({
          id: banner.id,
          banner_type: banner.banner_type || "container",
          language: banner.language || "en",
          banner_for: banner.banner_for || "web",
          title: banner.title || "",
          status: banner.status || "active",
          image: null,
          image_url: banner.image
            ? banner.image.startsWith("http")
              ? banner.image
              : `${IMAGE}${banner.image}`
            : "",
        });
      } else {
        reset({
          id: "",
          banner_type: "container",
          language: "en",
          banner_for: "web",
          title: "",
          status: "active",
          image: null,
          image_url: "",
        });
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [banner, open, reset]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setValue("image", file);
      setValue("image_url", URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setValue("image", null);
    setValue("image_url", "");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onFormSubmit = async (data: BannerFormData) => {
    const success = await onSubmit(data);
    if (success) {
      onOpenChange(false);
    }
  };

  const placementOptions = [
    { label: "Container Logistics", value: "container" },
    { label: "Product Inquiry", value: "inquiry" },
    { label: "Marketing Popup", value: "marketing_popup" },
    { label: "Web Hero", value: "web_banner" },

  ];

  const languageOptions = [
    { label: "English (EN)", value: "en" },
    { label: "French (FR)", value: "fr" },
  ];

  const statusOptions = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-2xl rounded-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <DialogTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <ImageIcon className="w-5 h-5" />
            </div>
            <span>{banner ? "Edit Banner" : "Create New Banner"}</span>
          </DialogTitle>
        </DialogHeader>

        <form className="space-y-4 pt-2" onSubmit={handleSubmit(onFormSubmit)}>
          <FormField label="Banner For" required error={errors.banner_for?.message}>
            <Controller
              name="banner_for"
              control={control}
              rules={{ required: "Banner For is required" }}
              render={({ field }) => (
                <SelectInput
                  value={field.value || "web"}
                  onChange={field.onChange}
                  options={[
                    { value: "web", label: "Web" },
                    { value: "app", label: "App" },
                  ]}
                  placeholder="Select platform"
                  error={Boolean(errors.banner_for)}
                />
              )}
            />
          </FormField>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Banner Placement" required error={errors.banner_type?.message}>
              <Controller
                name="banner_type"
                control={control}
                rules={{ required: "Placement is required" }}
                render={({ field }) => (
                  <SelectInput
                    value={field.value}
                    onChange={field.onChange}
                    options={placementOptions}
                    placeholder="Select placement"
                    error={Boolean(errors.banner_type)}
                  />
                )}
              />
            </FormField>

            <FormField label="Target Language" required error={errors.language?.message}>
              <Controller
                name="language"
                control={control}
                rules={{ required: "Language is required" }}
                render={({ field }) => (
                  <SelectInput
                    value={field.value}
                    onChange={field.onChange}
                    options={languageOptions}
                    placeholder="Select language"
                    error={Boolean(errors.language)}
                  />
                )}
              />
            </FormField>
          </div>

          <FormField label="Banner Title" required error={errors.title?.message}>
            <TextInput
              {...register("title", { required: "Banner title is required" })}
              placeholder="e.g. Summer Sea Cargo Shipping Specials"
              error={Boolean(errors.title)}
            />
          </FormField>

          <FormField label="Display Status">
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <SelectInput
                  value={field.value}
                  onChange={field.onChange}
                  options={statusOptions}
                  placeholder="Select status"
                />
              )}
            />
          </FormField>

          {/* Banner Graphic Upload */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 select-none block">
              Banner Graphic Artwork <span className="text-red-500 font-bold">*</span>
            </label>

            {imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200/80 group">
                <img
                  src={imageUrl}
                  alt="Banner preview"
                  className="w-full h-44 object-cover"
                />
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-2xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="bg-white hover:bg-slate-50 text-slate-700 rounded-xl"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Replace Image
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    className="rounded-xl"
                    onClick={handleRemoveImage}
                  >
                    <Trash2 className="w-4 h-4 mr-1" /> Remove
                  </Button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 hover:border-orange-400 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-50/50 hover:bg-orange-50/20 group"
              >
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-orange-500 shadow-2xs mb-2 transition-colors">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  Click to upload artwork graphic
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  PNG, JPG or WEBP (Recommended aspect ratio 16:9 or 3:1)
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => onOpenChange(false)}
              className="h-10 px-5 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="h-10 px-6 bg-orange-600 hover:bg-orange-700 text-white font-medium rounded-xl shadow-xs transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : banner ? (
                "Update Banner"
              ) : (
                "Create Banner"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
