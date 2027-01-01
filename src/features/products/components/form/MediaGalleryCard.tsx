// src/features/products/components/form/MediaGalleryCard.tsx
import React, { useRef, useMemo } from "react";
import { UseFormReturn } from "react-hook-form";
import { ProductFormData } from "../../types";
import { useToast } from "@/hooks/use-toast";
import {
  Image as ImageIcon,
  UploadCloud,
  X,
  Video,
  Star,
  Plus,
  ChevronLeft,
  ChevronRight,
  Info,
} from "lucide-react";

interface MediaGalleryCardProps {
  form: UseFormReturn<ProductFormData>;
}

export const MediaGalleryCard: React.FC<MediaGalleryCardProps> = ({ form }) => {
  const { watch, setValue } = form;
  const { toast } = useToast();

  const multiFileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const replacingSlotRef = useRef<number | null>(null);

  // Watch all 8 slots
  const [
    img1,
    img2,
    img3,
    img4,
    img5,
    img6,
    img7,
    img8,
    productVideo,
  ] = watch([
    "product_image_1",
    "product_image_2",
    "product_image_3",
    "product_image_4",
    "product_image_5",
    "product_image_6",
    "product_image_7",
    "product_image_8",
    "product_video",
  ]);

  // Extract non-empty images
  const currentImages = useMemo(() => {
    const raw = [img1, img2, img3, img4, img5, img6, img7, img8];
    return raw.filter(
      (val): val is File | string =>
        val !== null && val !== undefined && val !== "" && (typeof val !== "string" || val.trim().length > 0)
    );
  }, [img1, img2, img3, img4, img5, img6, img7, img8]);

  const applyImagesToForm = (images: (File | string)[]) => {
    for (let slot = 1; slot <= 8; slot++) {
      const key = `product_image_${slot}` as keyof ProductFormData;
      const targetVal = images[slot - 1] ?? null;
      setValue(key, targetVal as any, { shouldDirty: true });
    }
  };

  const getPreviewUrl = (item: File | string): string => {
    if (typeof item === "string") return item;
    if (item instanceof File) {
      return URL.createObjectURL(item);
    }
    return "";
  };

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const validFiles = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );

    if (validFiles.length === 0) {
      toast({
        title: "Invalid Files",
        description: "Please select valid image files (JPG, PNG, WEBP).",
        variant: "destructive",
      });
      return;
    }

    const remainingSlots = 8 - currentImages.length;
    if (remainingSlots <= 0) {
      toast({
        title: "Limit Reached",
        description: "Maximum of 8 images allowed.",
        variant: "destructive",
      });
      return;
    }

    const toAdd = validFiles.slice(0, remainingSlots);
    if (validFiles.length > remainingSlots) {
      toast({
        title: "Maximum 8 Images",
        description: `Only ${remainingSlots} image(s) could be added to stay within the limit.`,
      });
    }

    const updated = [...currentImages, ...toAdd];
    applyImagesToForm(updated);

    if (multiFileInputRef.current) {
      multiFileInputRef.current.value = "";
    }
  };

  const triggerReplace = (index: number) => {
    replacingSlotRef.current = index;
    if (replaceInputRef.current) {
      replaceInputRef.current.value = "";
      replaceInputRef.current.click();
    }
  };

  const handleSingleReplace = (file: File | null) => {
    const targetIdx = replacingSlotRef.current;
    if (targetIdx === null || targetIdx < 0 || !file) return;

    const copy = [...currentImages];
    copy[targetIdx] = file;
    applyImagesToForm(copy);
    replacingSlotRef.current = null;
  };

  const removeImageAt = (index: number) => {
    const updated = currentImages.filter((_, idx) => idx !== index);
    applyImagesToForm(updated);
  };

  const makeMain = (index: number) => {
    if (index === 0) return;
    const selected = currentImages[index];
    const remaining = currentImages.filter((_, idx) => idx !== index);
    const updated = [selected, ...remaining];
    applyImagesToForm(updated);
  };

  const moveImage = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= currentImages.length) return;
    const copy = [...currentImages];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    applyImagesToForm(copy);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFilesSelected(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-4 sm:p-5 space-y-3.5">
      {/* Hidden file inputs */}
      <input
        type="file"
        ref={multiFileInputRef}
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleFilesSelected(e.target.files)}
      />
      <input
        type="file"
        ref={replaceInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => handleSingleReplace(e.target.files?.[0] || null)}
      />

      {/* ── Compact Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
            <ImageIcon className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 leading-none">Product Media Gallery</h2>
            <span className="text-[11px] text-slate-400">Up to 8 images & optional demo video</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border transition-colors ${
              currentImages.length >= 8
                ? "bg-amber-50 text-amber-800 border-amber-200"
                : currentImages.length > 0
                ? "bg-purple-50 text-purple-700 border-purple-200"
                : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            {currentImages.length} / 8
          </span>

          {currentImages.length < 8 && (
            <button
              type="button"
              onClick={() => multiFileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-600 text-white hover:bg-purple-700 shadow-2xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Upload Images
            </button>
          )}
        </div>
      </div>

      {/* ── Compact Thumbnails Strip (Takes Much Lesser Space) ── */}
      <div>
        {currentImages.length === 0 ? (
          <div
            onClick={() => multiFileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="border-2 border-dashed border-purple-200 hover:border-purple-400 bg-purple-50/20 hover:bg-purple-50/40 rounded-xl py-5 px-4 flex items-center justify-center gap-3 cursor-pointer transition-all group"
          >
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="text-xs font-bold text-slate-800">
                Click to browse or drop multiple product images
              </p>
              <p className="text-[11px] text-slate-400">
                Select multiple files at once (PNG, JPG, WEBP • Max 8)
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
            {currentImages.map((img, idx) => {
              const preview = getPreviewUrl(img);
              const isPrimary = idx === 0;

              return (
                <div
                  key={idx}
                  className="relative aspect-square rounded-xl border border-slate-200 overflow-hidden bg-slate-100 group shadow-2xs hover:shadow-xs transition-all"
                >
                  <img
                    src={preview}
                    alt={`Product image ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />

                  {/* Primary Star or Index Badge */}
                  {isPrimary ? (
                    <span className="absolute top-1 left-1 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-orange-600 text-white text-[9px] font-bold shadow-xs">
                      <Star className="w-2 h-2 fill-current" /> Main
                    </span>
                  ) : (
                    <span className="absolute top-1 left-1 inline-flex items-center px-1 py-0.5 rounded bg-slate-900/70 backdrop-blur-xs text-white text-[9px] font-semibold">
                      #{idx + 1}
                    </span>
                  )}

                  {/* Hover Controls */}
                  <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-1">
                    <div className="flex items-center justify-between">
                      {!isPrimary ? (
                        <button
                          type="button"
                          onClick={() => makeMain(idx)}
                          className="p-1 rounded bg-white/90 hover:bg-white text-orange-600 shadow-2xs"
                          title="Set as Main"
                        >
                          <Star className="w-2.5 h-2.5 fill-current" />
                        </button>
                      ) : <div />}

                      <button
                        type="button"
                        onClick={() => removeImageAt(idx)}
                        className="p-1 rounded bg-rose-600 hover:bg-rose-700 text-white shadow-2xs cursor-pointer"
                        title="Remove"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-0.5">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => moveImage(idx, idx - 1)}
                            className="p-0.5 rounded bg-white/80 hover:bg-white text-slate-700"
                            title="Move left"
                          >
                            <ChevronLeft className="w-2.5 h-2.5" />
                          </button>
                        )}
                        {idx < currentImages.length - 1 && (
                          <button
                            type="button"
                            onClick={() => moveImage(idx, idx + 1)}
                            className="p-0.5 rounded bg-white/80 hover:bg-white text-slate-700"
                            title="Move right"
                          >
                            <ChevronRight className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => triggerReplace(idx)}
                        className="px-1 py-0.5 rounded bg-white/90 hover:bg-white text-[9px] font-semibold text-slate-800"
                        title="Replace"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Compact '+ Add More' tile */}
            {currentImages.length < 8 && (
              <div
                onClick={() => multiFileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="aspect-square rounded-xl border border-dashed border-purple-200 hover:border-purple-400 bg-purple-50/20 hover:bg-purple-50/60 flex flex-col items-center justify-center p-1 text-center cursor-pointer transition-all group"
                title={`Add more images (${8 - currentImages.length} remaining)`}
              >
                <div className="w-6 h-6 rounded-md bg-purple-100 text-purple-600 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                  <Plus className="w-3.5 h-3.5" />
                </div>
                <span className="text-[10px] font-bold text-slate-700 leading-none">Add</span>
                <span className="text-[9px] text-slate-400 mt-0.5">{8 - currentImages.length} left</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Compact Video Bar ── */}
      <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
          <Video className="w-3.5 h-3.5" />
        </div>
        <input
          type="text"
          placeholder="Product Video URL (MP4 / Demo link, optional)"
          className="flex-1 h-8 px-3 rounded-lg border border-slate-200/90 text-xs bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500/25 focus:border-purple-500"
          value={typeof productVideo === "string" ? productVideo : ""}
          onChange={(e) => setValue("product_video", e.target.value)}
        />
      </div>
    </div>
  );
};
