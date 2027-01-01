// src/features/products/components/InquiryImagesModal.tsx
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { IMAGE } from "@/config/api.config";

interface InquiryImagesModalProps {
  images: string[];
  initialIndex?: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
}

export const InquiryImagesModal: React.FC<InquiryImagesModalProps> = ({
  images,
  initialIndex = 0,
  open,
  onOpenChange,
  title = "Inquiry Photos",
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex, open]);

  if (!images || images.length === 0) return null;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const currentImage = images[currentIndex] || images[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-2xl bg-white p-5 shadow-2xl border border-slate-200">
        <DialogHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100">
          <DialogTitle className="text-base font-bold text-slate-900">
            {title}{" "}
            <span className="text-xs text-slate-500 font-normal">
              ({currentIndex + 1} of {images.length})
            </span>
          </DialogTitle>
        </DialogHeader>

        {/* Main Image Stage */}
        <div className="relative aspect-video w-full bg-slate-950/5 rounded-xl overflow-hidden flex items-center justify-center my-2 border border-slate-200/80">
          <img
            src={currentImage?.startsWith("http") ? currentImage : IMAGE + currentImage}
            alt={`Inquiry image ${currentIndex + 1}`}
            className="w-full h-full object-contain"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition-transform hover:scale-105"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition-transform hover:scale-105"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnail Bar */}
        {images.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto py-1 custom-scrollbar">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                  currentIndex === idx
                    ? "border-orange-600 shadow-xs ring-2 ring-orange-500/20"
                    : "border-slate-200 opacity-60 hover:opacity-100"
                }`}
              >
                <img
                  src={img?.startsWith("http") ? img : IMAGE + img}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default InquiryImagesModal;
