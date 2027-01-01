import React from "react";
import { Check, X, Shield, Lock, Eye, Plus, Edit3, Trash2 } from "lucide-react";
import { ModulePermission } from "../types";

interface ModuleConfig {
  key: string;
  label: string;
  description?: string;
  icon?: any;
  permissions: ("view" | "create" | "update" | "delete")[];
  color?: string;
}

interface ModulePermissionCardProps {
  config: ModuleConfig;
  permission: ModulePermission;
  onChange: (moduleKey: string, permType: keyof ModulePermission, value: boolean) => void;
  onToggleAll: (moduleKey: string, enable: boolean) => void;
}

export const ModulePermissionCard: React.FC<ModulePermissionCardProps> = ({
  config,
  permission,
  onChange,
  onToggleAll,
}) => {
  const isViewOnly = config.permissions.length === 1 && config.permissions[0] === "view";
  const hasFullCrud = config.permissions.includes("create");

  // Determine if all available permissions for this module are granted
  const isAllGranted = config.permissions.every(
    (perm) => Boolean(permission[perm])
  );

  const hasAnyGranted = config.permissions.some(
    (perm) => Boolean(permission[perm])
  );

  return (
    <div
      className={`rounded-2xl border transition-all p-5 flex flex-col justify-between ${
        hasAnyGranted
          ? "bg-white border-slate-200/90 shadow-2xs"
          : "bg-slate-50/60 border-slate-200/60 opacity-80"
      }`}
    >
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                hasAnyGranted
                  ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                  : "bg-slate-100 text-slate-500 border border-slate-200"
              }`}
            >
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">{config.label}</h3>
              <p className="text-xs text-slate-400 capitalize">
                {isViewOnly ? "Read-Only Access" : "Full Management"}
              </p>
            </div>
          </div>

          {/* Quick Select All Toggle for CRUD modules */}
          {!isViewOnly && (
            <button
              type="button"
              onClick={() => onToggleAll(config.key, !isAllGranted)}
              className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                isAllGranted
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {isAllGranted ? "All Granted" : "Grant All"}
            </button>
          )}
        </div>

        {/* Permission Action Chips */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          {/* View Permission */}
          <button
            type="button"
            onClick={() => onChange(config.key, "view", !permission.view)}
            className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold transition-all ${
              permission.view
                ? "bg-blue-50/80 border-blue-200 text-blue-900 shadow-2xs"
                : "bg-white border-slate-200 text-slate-400 hover:border-slate-300"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" /> View
            </span>
            {permission.view ? <Check className="w-4 h-4 text-blue-600" /> : <X className="w-4 h-4" />}
          </button>

          {/* Create Permission */}
          {hasFullCrud && (
            <button
              type="button"
              onClick={() => onChange(config.key, "create", !permission.create)}
              className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                permission.create
                  ? "bg-emerald-50/80 border-emerald-200 text-emerald-900 shadow-2xs"
                  : "bg-white border-slate-200 text-slate-400 hover:border-slate-300"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Create
              </span>
              {permission.create ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <X className="w-4 h-4" />
              )}
            </button>
          )}

          {/* Update Permission */}
          {hasFullCrud && (
            <button
              type="button"
              onClick={() => onChange(config.key, "update", !permission.update)}
              className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                permission.update
                  ? "bg-amber-50/80 border-amber-200 text-amber-900 shadow-2xs"
                  : "bg-white border-slate-200 text-slate-400 hover:border-slate-300"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5" /> Update
              </span>
              {permission.update ? (
                <Check className="w-4 h-4 text-amber-600" />
              ) : (
                <X className="w-4 h-4" />
              )}
            </button>
          )}

          {/* Delete Permission */}
          {hasFullCrud && (
            <button
              type="button"
              onClick={() => onChange(config.key, "delete", !permission.delete)}
              className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                permission.delete
                  ? "bg-rose-50/80 border-rose-200 text-rose-900 shadow-2xs"
                  : "bg-white border-slate-200 text-slate-400 hover:border-slate-300"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </span>
              {permission.delete ? (
                <Check className="w-4 h-4 text-rose-600" />
              ) : (
                <X className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
