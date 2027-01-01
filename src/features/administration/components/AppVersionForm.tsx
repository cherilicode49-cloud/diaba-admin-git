import React, { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { FormField, TextInput, TextareaInput } from "@/components/form";
import JoditTextEditor from "@/components/ui/JoditTextEditor";
import {
  AppVersionConfig,
  AppVersionFormData,
  AppVersionPlatform,
} from "../types/administration.types";
import { ForceUpdateWarningDialog } from "./ForceUpdateWarningDialog";
import { AppVersionPreviewModal } from "./AppVersionPreviewModal";
import {
  Smartphone,
  ShieldAlert,
  Wrench,
  ExternalLink,
  Eye,
  Save,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Link2,
} from "lucide-react";

interface AppVersionFormProps {
  platform: AppVersionPlatform;
  initialConfig: AppVersionConfig | null;
  onSave: (data: AppVersionFormData) => Promise<void>;
  isSaving: boolean;
}

// Version regex: accepts formats like "1.0", "1.0.0", "1.2.0", "2.1", etc.
// Rejects single numbers without dots like "1", "2", or empty strings.
const VERSION_REGEX = /^\d+(\.\d+)+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/;

function parseSemVer(v: string): number[] {
  const clean = v.trim().split("-")[0].split("+")[0];
  return clean.split(".").map((n) => parseInt(n, 10) || 0);
}

function compareSemVer(a: string, b: string): number {
  const partsA = parseSemVer(a);
  const partsB = parseSemVer(b);
  for (let i = 0; i < 3; i++) {
    const valA = partsA[i] || 0;
    const valB = partsB[i] || 0;
    if (valA > valB) return 1;
    if (valA < valB) return -1;
  }
  return 0;
}

// Accepts 1.0, 1.0.0, 1.2, 1.2.0, etc. Only rejects single number without dot like "1"
export function validateAppVersion(val: string): true | string {
  if (!val || !val.trim()) return "Version is required";
  const trimmed = val.trim();

  // Reject single number like "1", "2"
  if (/^\d+$/.test(trimmed)) {
    return "Version must include a dot (e.g. 1.0 or 1.0.0), not just a single number like 1";
  }

  // Must match version format with at least one dot (e.g. 1.0, 1.0.0)
  if (!VERSION_REGEX.test(trimmed)) {
    return "Please enter a valid version format (e.g. 1.0 or 1.0.0)";
  }

  return true;
}

export const AppVersionForm: React.FC<AppVersionFormProps> = ({
  platform,
  initialConfig,
  onSave,
  isSaving,
}) => {
  const isAndroid = platform === "android";
  const platformTitle = isAndroid ? "Android (Google Play)" : "iOS (Apple App Store)";
  const storePlaceholder = isAndroid
    ? "https://play.google.com/store/apps/details?id=com.diaba.ecommerce"
    : "https://apps.apple.com/app/id6754025301";

  const [previewOpen, setPreviewOpen] = useState(false);
  const [warningOpen, setWarningOpen] = useState(false);
  const [pendingSubmitData, setPendingSubmitData] = useState<AppVersionFormData | null>(null);

  const defaultValues: AppVersionFormData = {
    platform,
    latest_version: initialConfig?.latest_version || "1.2.0",
    min_supported_version: initialConfig?.min_supported_version || "1.1.0",
    is_force_update: initialConfig?.is_force_update ?? false,
    update_title: initialConfig?.update_title || "New Version Available",
    release_notes:
      initialConfig?.release_notes || "Bug fixes and performance enhancements.",
    store_url: initialConfig?.store_url || storePlaceholder,
    is_maintenance_mode: initialConfig?.is_maintenance_mode ?? false,
    maintenance_message:
      initialConfig?.maintenance_message ||
      "Scheduled maintenance in progress. Please check back shortly.",
  };

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm<AppVersionFormData>({
    defaultValues,
  });

  useEffect(() => {
    if (initialConfig) {
      reset({
        platform,
        latest_version: initialConfig.latest_version || "1.2.0",
        min_supported_version: initialConfig.min_supported_version || "1.1.0",
        is_force_update: initialConfig.is_force_update ?? false,
        update_title: initialConfig.update_title || "New Version Available",
        release_notes:
          initialConfig.release_notes || "Bug fixes and performance enhancements.",
        store_url: initialConfig.store_url || storePlaceholder,
        is_maintenance_mode: initialConfig.is_maintenance_mode ?? false,
        maintenance_message:
          initialConfig.maintenance_message ||
          "Scheduled maintenance in progress. Please check back shortly.",
      });
    }
  }, [initialConfig, platform, reset, storePlaceholder]);

  const watchedValues = watch();
  const isForceUpdateActive = watch("is_force_update");
  const isMaintenanceActive = watch("is_maintenance_mode");
  const latestVersionVal = watch("latest_version");

  // Validate SemVer and min <= latest
  const handlePreSubmit = (data: AppVersionFormData) => {
    // If enabling force update or increasing min version, trigger safety warning modal
    if (data.is_force_update && (!initialConfig || !initialConfig.is_force_update)) {
      setPendingSubmitData(data);
      setWarningOpen(true);
      return;
    }

    if (
      initialConfig &&
      compareSemVer(data.min_supported_version, initialConfig.min_supported_version) > 0 &&
      data.is_force_update
    ) {
      setPendingSubmitData(data);
      setWarningOpen(true);
      return;
    }

    onSave(data);
  };

  const handleConfirmWarning = async () => {
    if (pendingSubmitData) {
      setWarningOpen(false);
      await onSave(pendingSubmitData);
      setPendingSubmitData(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Status Bar / Overview Card ── */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center p-2.5 shadow-xs font-bold ${isAndroid
                ? "bg-emerald-50 border border-emerald-200/80"
                : "bg-sky-50 border border-sky-200/80"
              }`}
          >
            <img
              src={
                isAndroid
                  ? "/svgs/android-social-media-svgrepo-com.svg"
                  : "/svgs/apple-logo.svg"
              }
              alt={isAndroid ? "Android" : "iOS"}
              className="w-6 h-6 object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">{platformTitle}</h2>
              <Badge
                variant="outline"
                className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md ${isAndroid
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-sky-50 text-sky-700 border-sky-200"
                  }`}
              >
                {platform}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Current Live: <span className="font-mono font-bold text-slate-800">v{initialConfig?.latest_version || "Not Configured"}</span>
              {" • "}
              Min Required: <span className="font-mono font-bold text-slate-800">v{initialConfig?.min_supported_version || "Not Configured"}</span>
            </p>
          </div>
        </div>

        {/* Live Status Indicators */}
        <div className="flex flex-wrap items-center gap-2">
          {initialConfig?.is_force_update ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 shadow-2xs">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
              <span>Force Update Active</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-medium text-slate-600 shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Standard Updates</span>
            </span>
          )}

          {initialConfig?.is_maintenance_mode && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700 shadow-2xs">
              <Wrench className="w-3.5 h-3.5 text-amber-600" />
              <span>Maintenance Mode ON</span>
            </span>
          )}

          {initialConfig?.store_url && (
            <a
              href={initialConfig.store_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:text-orange-600 hover:border-orange-200 shadow-2xs transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Store Link</span>
            </a>
          )}
        </div>
      </div>

      {/* ── Main Form ── */}
      <form onSubmit={handleSubmit(handlePreSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Section 1: Versioning & Force Update Rules */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Sparkles className="w-4 h-4 text-orange-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Version Rules & Store Links
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Latest App Version */}
              <div>
                <FormField
                  label="Latest App Version"
                  required
                  error={errors.latest_version?.message}
                  hint="Public release on store (e.g. 1.0 or 1.0.0)"
                >
                  <TextInput
                    placeholder="e.g. 1.2.0"
                    error={Boolean(errors.latest_version)}
                    {...register("latest_version", {
                      required: "Latest version is required",
                      validate: (val) => validateAppVersion(val),
                    })}
                  />
                </FormField>
              </div>

              {/* Minimum Supported Version */}
              <div>
                <FormField
                  label="Minimum Supported Version"
                  required
                  error={errors.min_supported_version?.message}
                  hint="Users below this version must update (≤ Latest Version)"
                >
                  <TextInput
                    placeholder="e.g. 1.1.0"
                    error={Boolean(errors.min_supported_version)}
                    {...register("min_supported_version", {
                      required: "Minimum version is required",
                      validate: {
                        validVersion: (val) => validateAppVersion(val),
                        notExceedLatest: (val) => {
                          if (
                            latestVersionVal &&
                            VERSION_REGEX.test(latestVersionVal) &&
                            compareSemVer(val, latestVersionVal) > 0
                          ) {
                            return "Cannot exceed latest version";
                          }
                          return true;
                        },
                      },
                    })}
                  />
                </FormField>
              </div>
            </div>

            {/* Store Download Link */}
            <div>
              <FormField
                label="Store Download Link"
                required
                error={errors.store_url?.message}
                hint={
                  isAndroid
                    ? "Target URL on Google Play Store"
                    : "Target URL on Apple App Store"
                }
              >
                <TextInput
                  icon={Link2}
                  type="url"
                  placeholder={storePlaceholder}
                  error={Boolean(errors.store_url)}
                  {...register("store_url", {
                    required: "Store download URL is required",
                    pattern: {
                      value: /^https?:\/\/.+/,
                      message: "Must be a valid URL starting with https://",
                    },
                  })}
                />
              </FormField>
            </div>

            {/* Force Update Switch */}
            <div
              className={`p-4 rounded-xl border transition-all ${isForceUpdateActive
                  ? "bg-rose-50/60 border-rose-200"
                  : "bg-slate-50/70 border-slate-200/70"
                }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      Force Update (Mandatory)
                    </span>
                    {isForceUpdateActive && (
                      <Badge className="bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0">
                        Active
                      </Badge>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    When active, customers with app version below the minimum version cannot dismiss the update dialog.
                  </p>
                </div>

                <Controller
                  name="is_force_update"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>

              {isForceUpdateActive && (
                <div className="mt-3 pt-3 border-t border-rose-200/60 flex items-start gap-2 text-rose-800 text-[11px]">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                  <span>
                    Warning: Active users with older versions will be blocked until updated.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Section 2: In-App Dialog Content & Maintenance */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Smartphone className="w-4 h-4 text-orange-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                User Prompts & Maintenance
              </h3>
            </div>

            {/* Update Title */}
            <div>
              <FormField
                label="Update Dialog Title"
                required
                error={errors.update_title?.message}
                hint="Headline shown inside the app update bottom sheet"
              >
                <TextInput
                  maxLength={100}
                  placeholder="e.g. New Version Available"
                  error={Boolean(errors.update_title)}
                  {...register("update_title", {
                    required: "Update title is required",
                    maxLength: {
                      value: 100,
                      message: "Maximum 100 characters",
                    },
                  })}
                />
              </FormField>
            </div>

            {/* Release Notes */}
            <div>
              <FormField
                label="Release Notes / What's New"
                required
                error={errors.release_notes?.message}
                hint="Rich text release notes (supports bullet points, bold, headings, and lists)"
              >
                <Controller
                  name="release_notes"
                  control={control}
                  rules={{
                    required: "Release notes are required",
                    validate: (val) => {
                      const text = val ? val.replace(/<[^>]*>/g, "").trim() : "";
                      return text.length > 0 || "Release notes cannot be empty";
                    },
                  }}
                  render={({ field }) => (
                    <JoditTextEditor
                      value={field.value || ""}
                      onChange={field.onChange}
                      placeholder="Highlight new features, enhancements or bug fixes..."
                      minHeight={180}
                      className={errors.release_notes ? "border-red-400 ring-2 ring-red-100" : ""}
                    />
                  )}
                />
              </FormField>
            </div>

            {/* Maintenance Mode Switch */}
            <div
              className={`p-4 rounded-xl border transition-all ${isMaintenanceActive
                  ? "bg-amber-50/60 border-amber-200"
                  : "bg-slate-50/70 border-slate-200/70"
                }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      Maintenance Mode
                    </span>
                    {isMaintenanceActive && (
                      <Badge className="bg-amber-600 text-white text-[10px] font-bold px-1.5 py-0">
                        Active
                      </Badge>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Temporarily blocks app access with an informational maintenance screen.
                  </p>
                </div>

                <Controller
                  name="is_maintenance_mode"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>

              {/* Maintenance Message Field */}
              {isMaintenanceActive && (
                <div className="mt-3 pt-3 border-t border-amber-200/60">
                  <FormField
                    label="Maintenance Message"
                    required
                    error={errors.maintenance_message?.message}
                  >
                    <TextareaInput
                      rows={2}
                      placeholder="We are currently performing scheduled maintenance. Please check back shortly."
                      error={Boolean(errors.maintenance_message)}
                      {...register("maintenance_message", {
                        required: isMaintenanceActive
                          ? "Maintenance message is required when maintenance mode is active"
                          : false,
                      })}
                    />
                  </FormField>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Form Bottom Actions ── */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-slate-500">
            Preview the design on a live phone mockup before publishing changes.
          </div>

          <div className="flex items-center gap-3 self-end sm:self-auto">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPreviewOpen(true)}
              className="h-10 px-4 rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold gap-1.5 shadow-2xs"
            >
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              <span>Preview on Phone</span>
            </Button>

            <Button
              type="submit"
              disabled={isSaving}
              className="h-10 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold gap-1.5 shadow-xs"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 mr-1" />
                  Save {isAndroid ? "Android" : "iOS"} Settings
                </>
              )}
            </Button>
          </div>
        </div>
      </form>

      {/* ── Modals ── */}
      <AppVersionPreviewModal
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        data={watchedValues}
      />

      <ForceUpdateWarningDialog
        open={warningOpen}
        onOpenChange={setWarningOpen}
        pendingData={pendingSubmitData}
        onConfirm={handleConfirmWarning}
        isSubmitting={isSaving}
      />
    </div>
  );
};

export default AppVersionForm;
