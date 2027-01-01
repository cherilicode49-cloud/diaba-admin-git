import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Smartphone,
  Wifi,
  Battery,
  ShieldAlert,
  Sparkles,
  Wrench,
  RotateCcw,
  Coffee,
  HeartPulse,
  Briefcase,
  Grid,
  ShoppingBag,
  User,
  ExternalLink,
  Check,
} from "lucide-react";
import { AppVersionFormData } from "../types/administration.types";

interface AppVersionPreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: AppVersionFormData | null;
}

export const AppVersionPreviewModal: React.FC<AppVersionPreviewModalProps> = ({
  open,
  onOpenChange,
  data,
}) => {
  const [previewTab, setPreviewTab] = useState<"update" | "maintenance">("update");

  if (!data) return null;

  const isAndroid = data.platform === "android";
  const notesList = (data.release_notes || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-3xl p-6 bg-slate-900 text-white border border-slate-800 shadow-2xl">
        <DialogHeader className="pb-3 border-b border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center p-2 shadow-xs shrink-0">
                <img
                  src={
                    isAndroid
                      ? "/svgs/android-social-media-svgrepo-com.svg"
                      : "/svgs/apple-logo.svg"
                  }
                  alt={data.platform}
                  className="w-5 h-5 object-contain"
                />
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-white flex items-center gap-2">
                  <span>Mobile In-App Preview</span>
                  <Badge
                    variant="outline"
                    className="border-slate-700 bg-slate-800 text-slate-300 text-[10px] uppercase font-mono px-2 py-0.5"
                  >
                    {isAndroid ? "Android (Google Play)" : "iOS (App Store)"}
                  </Badge>
                </DialogTitle>
                <p className="text-xs text-slate-400 mt-0.5">
                  Simulated on the live Diaba mobile e-commerce interface
                </p>
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="inline-flex p-1 rounded-xl bg-slate-800 border border-slate-700 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setPreviewTab("update")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  previewTab === "update"
                    ? "bg-orange-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Update Prompt
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab("maintenance")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  previewTab === "maintenance"
                    ? "bg-orange-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Maintenance Mode
              </button>
            </div>
          </div>
        </DialogHeader>

        {/* ── Authentic Diaba Phone Device Mockup ── */}
        <div className="flex justify-center py-2 select-none">
          <div className="w-[320px] h-[640px] bg-black rounded-[48px] border-[10px] border-slate-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] relative overflow-hidden flex flex-col">
            {/* Dynamic Island / Front Camera Notch */}
            <div className="absolute top-2.5 inset-x-0 flex justify-center z-40 pointer-events-none">
              <div className="w-24 h-5 bg-black rounded-full flex items-center justify-between px-2.5 shadow-md border border-slate-800/40">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-blue-500/40" />
                </div>
                <div className="w-2 h-2 rounded-full bg-emerald-500/50" />
              </div>
            </div>

            {/* Status Bar */}
            <div className="px-6 pt-3 pb-1 flex items-center justify-between text-[11px] text-slate-700 select-none z-30 bg-white">
              <span className="font-bold text-slate-900">9:41</span>
              <div className="flex items-center gap-1.5 text-slate-800">
                <Wifi className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold">5G</span>
                <Battery className="w-4 h-4 fill-slate-900" />
              </div>
            </div>

            {/* ── Screen Body: Authentic Diaba App UI ── */}
            <div className="flex-1 bg-white relative overflow-hidden flex flex-col text-slate-900 font-sans">
              {/* App Header Banner: "Tout pour votre entreprise" */}
              <div className="px-4 pt-2 pb-3 bg-gradient-to-b from-white via-white to-slate-50/60 border-b border-slate-100 text-center">
                <h3 className="text-base font-extrabold text-slate-900 tracking-tight leading-tight">
                  Tout pour votre{" "}
                  <span className="text-blue-700 font-black">entreprise</span>
                </h3>
              </div>

              {/* Scrollable App Feed Mockup */}
              <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-4 text-left">
                {/* Categories Section */}
                <div>
                  <h4 className="text-xs font-bold text-slate-900 mb-2">Catégories</h4>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2 rounded-xl bg-white border border-blue-200/80 shadow-2xs text-center flex flex-col items-center">
                      <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600 mb-1">
                        <Coffee className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] font-bold text-slate-800 leading-tight line-clamp-2">
                        Kitchen & Catering
                      </span>
                    </div>

                    <div className="p-2 rounded-xl bg-white border border-slate-200/80 shadow-2xs text-center flex flex-col items-center">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 mb-1">
                        <HeartPulse className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] font-semibold text-slate-700 leading-tight line-clamp-2">
                        Health & Hygiene
                      </span>
                    </div>

                    <div className="p-2 rounded-xl bg-white border border-slate-200/80 shadow-2xs text-center flex flex-col items-center">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 mb-1">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] font-semibold text-slate-700 leading-tight line-clamp-2">
                        Education & Office
                      </span>
                    </div>
                  </div>
                </div>

                {/* Subcategory Featured 1: Kitchen & Catering Equipment */}
                <div>
                  <h4 className="text-xs font-bold text-slate-900 mb-2">
                    Kitchen & Catering Equipment
                  </h4>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200/90 shadow-xs flex flex-col items-center text-center">
                      <div className="w-14 h-14 rounded-lg bg-red-50 flex items-center justify-center text-red-500 mb-2 shadow-2xs">
                        <Coffee className="w-7 h-7" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-900 line-clamp-2 leading-tight">
                        Ceramic Mugs / Coffee Mugs
                      </span>
                      <span className="text-[9px] text-orange-600 font-extrabold mt-1">
                        From $1.20
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white border border-slate-200/90 shadow-xs flex flex-col items-center text-center">
                      <div className="w-14 h-14 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 mb-2 shadow-2xs">
                        <div className="w-6 h-6 border-2 border-slate-700 rounded-md flex items-center justify-center text-[10px] font-black">
                          B
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-slate-900 line-clamp-2 leading-tight">
                        Blenders & Mixers
                      </span>
                      <span className="text-[9px] text-orange-600 font-extrabold mt-1">
                        From $18.50
                      </span>
                    </div>
                  </div>
                </div>

                {/* Subcategory Featured 2: Health & Hygiene */}
                <div>
                  <h4 className="text-xs font-bold text-slate-900 mb-2">Health & Hygiene</h4>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200/90 shadow-xs flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600 mb-2">
                        <HeartPulse className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-900">Yoga Mats</span>
                      <span className="text-[9px] text-orange-600 font-extrabold mt-0.5">
                        From $4.90
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white border border-slate-200/90 shadow-xs flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-lg bg-sky-50 flex items-center justify-center text-sky-600 mb-2">
                        <div className="w-5 h-5 border border-sky-600 rounded" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-900">Air Purifiers</span>
                      <span className="text-[9px] text-orange-600 font-extrabold mt-0.5">
                        From $32.00
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Navigation Bar */}
              <div className="h-12 border-t border-slate-200 bg-white/95 px-6 flex items-center justify-between text-slate-400">
                <div className="flex flex-col items-center">
                  <Grid className="w-4 h-4 text-orange-600" />
                  <span className="text-[8px] font-bold text-orange-600 mt-0.5">Home</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 rounded-sm border-2 border-slate-400" />
                  <span className="text-[8px] font-medium text-slate-500 mt-0.5">Catégories</span>
                </div>
                <div className="flex flex-col items-center">
                  <ShoppingBag className="w-4 h-4 text-slate-400" />
                  <span className="text-[8px] font-medium text-slate-500 mt-0.5">Panier</span>
                </div>
                <div className="flex flex-col items-center">
                  <User className="w-4 h-4 text-slate-400" />
                  <span className="text-[8px] font-medium text-slate-500 mt-0.5">Compte</span>
                </div>
              </div>

              {/* ── Overlay Layer 1: Update Prompt Floating Sheet ── */}
              {previewTab === "update" && (
                <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs z-30 flex flex-col justify-end p-3.5 animate-in fade-in duration-200">
                  <div className="bg-white rounded-3xl p-4 shadow-2xl border border-slate-100 space-y-3 animate-in slide-in-from-bottom-8 duration-300">
                    {/* Header: App Logo + Version Badges */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 p-2 flex items-center justify-center shadow-md">
                          <img
                            src="/images/logo-icon.png"
                            alt="Diaba Logo"
                            className="w-full h-full object-contain brightness-0 invert"
                            onError={(e) => {
                              // Fallback if local image not found
                              (e.target as HTMLElement).style.display = "none";
                            }}
                          />
                          <span className="font-black text-white text-base">D</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-black text-slate-900 tracking-tight">
                              DIABA
                            </span>
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                              v{data.latest_version || "1.0.0"}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 block font-medium">
                            {isAndroid ? "Google Play Store" : "Apple App Store"}
                          </span>
                        </div>
                      </div>

                      {data.is_force_update ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[10px] font-bold text-rose-700 shadow-2xs">
                          <ShieldAlert className="w-3 h-3 text-rose-600" />
                          Mandatory
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700 shadow-2xs">
                          <Sparkles className="w-3 h-3 text-emerald-600" />
                          New Release
                        </span>
                      )}
                    </div>

                    {/* Headline Title */}
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">
                        {data.update_title || "New Version Available"}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                        A new version is ready. Please update to enjoy the latest enhancements.
                      </p>
                    </div>

                    {/* Release Notes */}
                    <div className="bg-slate-50/90 rounded-xl p-3 border border-slate-200/80 text-[11px] max-h-36 overflow-y-auto space-y-1 text-slate-700">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        What's New:
                      </span>
                      {data.release_notes ? (
                        data.release_notes.includes("<") ? (
                          <div
                            className="release-notes-content leading-relaxed text-slate-800 [&>h1]:text-xs [&>h1]:font-black [&>h1]:my-1 [&>h2]:text-[11px] [&>h2]:font-bold [&>h2]:my-1 [&>h3]:text-[11px] [&>h3]:font-bold [&>h3]:my-0.5 [&>p]:mb-1 [&>p:last-child]:mb-0 [&>b]:font-bold [&>strong]:font-bold"
                            dangerouslySetInnerHTML={{ __html: data.release_notes }}
                          />
                        ) : (
                          notesList.map((note, idx) => (
                            <div key={idx} className="flex items-start gap-1.5 text-slate-700">
                              <span className="text-orange-500 text-xs font-bold leading-none mt-0.5">
                                •
                              </span>
                              <span className="leading-snug">
                                {note.replace(/^[•\-\*]\s*/, "")}
                              </span>
                            </div>
                          ))
                        )
                      ) : (
                        <p className="text-slate-400 italic">
                          Bug fixes and performance enhancements.
                        </p>
                      )}
                    </div>

                    {/* Store CTA Button */}
                    <div className="space-y-1.5 pt-1">
                      <button
                        type="button"
                        className="w-full py-2.5 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 active:scale-98 text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 transition-all"
                      >
                        <img
                          src={
                            isAndroid
                              ? "/svgs/android-social-media-svgrepo-com.svg"
                              : "/svgs/apple-logo.svg"
                          }
                          alt="Platform"
                          className="w-3.5 h-3.5 object-contain brightness-0 invert"
                        />
                        <span>Update on {isAndroid ? "Google Play" : "App Store"}</span>
                      </button>

                      {!data.is_force_update && (
                        <button
                          type="button"
                          className="w-full py-1 text-center text-[11px] font-medium text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          Later
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Overlay Layer 2: Maintenance Mode Full Screen ── */}
              {previewTab === "maintenance" && (
                <div className="absolute inset-0 bg-white z-30 flex flex-col items-center justify-center p-6 text-center space-y-4 animate-in fade-in duration-200">
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shadow-xs">
                    <Wrench className="w-7 h-7" />
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200">
                      System Maintenance
                    </span>
                    <h3 className="text-base font-bold text-slate-900 pt-1">
                      Under Maintenance
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-[220px]">
                      {data.maintenance_message ||
                        "Scheduled maintenance in progress. Please check back shortly."}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Check Again</span>
                  </button>
                </div>
              )}
            </div>

            {/* Phone Bottom Home Bar */}
            <div className="h-4 bg-white flex justify-center items-center z-40">
              <div className="w-28 h-1 bg-slate-900 rounded-full" />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-400">
          <span className="text-[11px]">
            Previewing:{" "}
            <strong className="text-white capitalize">{data.platform}</strong> build v
            <strong className="text-white">{data.latest_version || "1.0.0"}</strong>
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="h-9 px-4 rounded-xl border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-semibold"
          >
            Close Preview
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AppVersionPreviewModal;
