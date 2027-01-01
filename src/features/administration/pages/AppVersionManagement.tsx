import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Smartphone,
  RefreshCw,
  ShieldAlert,
  Wrench,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  Layers,
  Loader2,
} from "lucide-react";
import { useAppVersions } from "../hooks/useAppVersions";
import { AppVersionForm } from "../components/AppVersionForm";
import { AppVersionPlatform } from "../types/administration.types";

interface AppVersionManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const AppVersionManagement: React.FC<AppVersionManagementProps> = ({
  permissions,
  userRole,
  loadingPermissions,
}) => {
  const {
    androidConfig,
    iosConfig,
    isLoading,
    isError,
    error,
    refetch,
    saveAppVersion,
    isSaving,
  } = useAppVersions();

  const [activeTab, setActiveTab] = useState<AppVersionPlatform>("android");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };

  if (loadingPermissions) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
        <p className="text-sm font-semibold text-slate-600">Loading version settings permissions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Smartphone className="w-5 h-5 text-white-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              App Version & Force Update
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Control mobile release versions, enforce mandatory updates, and configure maintenance mode
            </p>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="h-9 px-3 rounded-xl border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 gap-1.5 shadow-2xs"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-slate-500 ${isRefreshing ? "animate-spin" : ""
                }`}
            />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* ── Platform Summary Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Android Quick Overview Card */}
        <div
          onClick={() => setActiveTab("android")}
          className={`cursor-pointer p-4 rounded-2xl border transition-all ${activeTab === "android"
            ? "bg-white border-emerald-500/70 shadow-md ring-2 ring-emerald-500/10"
            : "bg-white/80 border-slate-200/80 hover:border-slate-300 shadow-2xs"
            }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-600 flex items-center justify-center p-2 shadow-2xs">
                <img
                  src="/svgs/android-social-media-svgrepo-com.svg"
                  alt="Android"
                  className="w-6 h-6 object-contain"
                />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span>Android Platform</span>
                  <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                    Google Play
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Latest:{" "}
                  <span className="font-mono font-bold text-slate-800">
                    v{androidConfig?.latest_version || "—"}
                  </span>
                  {" • "}
                  Min Required:{" "}
                  <span className="font-mono font-bold text-slate-800">
                    v{androidConfig?.min_supported_version || "—"}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1">
              {androidConfig?.is_force_update ? (
                <Badge className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5">
                  Force Update ON
                </Badge>
              ) : (
                <Badge variant="outline" className="text-slate-500 text-[10px]">
                  Standard
                </Badge>
              )}

              {androidConfig?.is_maintenance_mode && (
                <Badge className="bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5">
                  Maintenance
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* iOS Quick Overview Card */}
        <div
          onClick={() => setActiveTab("ios")}
          className={`cursor-pointer p-4 rounded-2xl border transition-all ${activeTab === "ios"
            ? "bg-white border-sky-500/70 shadow-md ring-2 ring-sky-500/10"
            : "bg-white/80 border-slate-200/80 hover:border-slate-300 shadow-2xs"
            }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200/70 text-sky-600 flex items-center justify-center p-2 shadow-2xs">
                <img
                  src="/svgs/apple-logo.svg"
                  alt="iOS"
                  className="w-5 h-5 object-contain"
                />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span>iOS Platform</span>
                  <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-sky-50 text-sky-700">
                    App Store
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Latest:{" "}
                  <span className="font-mono font-bold text-slate-800">
                    v{iosConfig?.latest_version || "—"}
                  </span>
                  {" • "}
                  Min Required:{" "}
                  <span className="font-mono font-bold text-slate-800">
                    v{iosConfig?.min_supported_version || "—"}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1">
              {iosConfig?.is_force_update ? (
                <Badge className="bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5">
                  Force Update ON
                </Badge>
              ) : (
                <Badge variant="outline" className="text-slate-500 text-[10px]">
                  Standard
                </Badge>
              )}

              {iosConfig?.is_maintenance_mode && (
                <Badge className="bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5">
                  Maintenance
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Segmented Platform Tabs ── */}
      {/* <div className="flex items-center justify-between border-b border-slate-200 pb-1">
        <div className="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200/70">
          <button
            type="button"
            onClick={() => setActiveTab("android")}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "android"
                ? "bg-white text-emerald-800 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <img
              src="/svgs/android-social-media-svgrepo-com.svg"
              alt="Android"
              className="w-4 h-4 object-contain"
            />
            <span>Android (Google Play)</span>
            {androidConfig?.is_force_update && (
              <span className="w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ios")}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "ios"
                ? "bg-white text-sky-800 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <img
              src="/svgs/apple-logo.svg"
              alt="iOS"
              className="w-3.5 h-3.5 object-contain"
            />
            <span>iOS (Apple App Store)</span>
            {iosConfig?.is_force_update && (
              <span className="w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>
        </div>
      </div> */}

      {/* ── Active Platform Tab Form ── */}
      {isLoading ? (
        <div className="p-12 rounded-2xl bg-white border border-slate-200/80 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
          <p className="text-xs font-semibold text-slate-500">
            Loading app version configurations...
          </p>
        </div>
      ) : activeTab === "android" ? (
        <AppVersionForm
          key="android-form"
          platform="android"
          initialConfig={androidConfig}
          onSave={saveAppVersion}
          isSaving={isSaving}
        />
      ) : (
        <AppVersionForm
          key="ios-form"
          platform="ios"
          initialConfig={iosConfig}
          onSave={saveAppVersion}
          isSaving={isSaving}
        />
      )}
    </div>
  );
};

export default AppVersionManagement;
