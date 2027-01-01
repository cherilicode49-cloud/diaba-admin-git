import React, { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CreditCard, Upload, Trash2, Loader2 } from "lucide-react";
import { PaymentCargoBanner, PaymentCargoBannerFormData } from "../types";

interface PaymentBannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banner?: PaymentCargoBanner | null;
  onSubmit: (formData: PaymentCargoBannerFormData, isEdit: boolean) => Promise<boolean>;
  loading?: boolean;
}

export const PaymentBannerDialog: React.FC<PaymentBannerDialogProps> = ({
  open,
  onOpenChange,
  banner,
  onSubmit,
  loading = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    handleSubmit,
    watch,
    setValue,
    reset,
  } = useForm<PaymentCargoBannerFormData>({
    defaultValues: {
      id: "",
      banner: null,
      banner_preview: "",
    },
  });

  const bannerPreview = watch("banner_preview");

  useEffect(() => {
    if (banner) {
      reset({
        id: banner.id,
        banner: null,
        banner_preview: typeof banner.banner === "string" ? banner.banner : "",
      });
    } else {
      reset({
        id: "",
        banner: null,
        banner_preview: "",
      });
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [banner, open, reset]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setValue("banner", file);
      setValue("banner_preview", URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setValue("banner", null);
    setValue("banner_preview", "");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onFormSubmit = async (data: PaymentCargoBannerFormData) => {
    if (!data.banner && !data.banner_preview) {
      return;
    }

    const isEdit = Boolean(banner?.id);
    const success = await onSubmit(data, isEdit);
    if (success) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-lg rounded-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <DialogTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <span>{banner ? "Edit Payment Banner" : "Upload Payment Banner"}</span>
          </DialogTitle>
        </DialogHeader>

        <form className="space-y-5 pt-3" onSubmit={handleSubmit(onFormSubmit)}>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 select-none block">
              Banner Graphic Graphic <span className="text-red-500 font-bold">*</span>
            </label>

            {bannerPreview ? (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200/80 group">
                <img
                  src={bannerPreview}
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
                className="border-2 border-dashed border-slate-200 hover:border-orange-400 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-50/50 hover:bg-orange-50/20 group"
              >
                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-orange-500 shadow-2xs mb-2 transition-colors">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  Click to select payment promo banner image
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  PNG, JPG or WEBP (Recommended banner ratio)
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

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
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
              disabled={loading || (!watch("banner") && !bannerPreview)}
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
                "Upload Banner"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
