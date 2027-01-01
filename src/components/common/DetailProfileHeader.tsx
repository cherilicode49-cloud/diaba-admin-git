import React from "react";
import { ArrowLeft } from "lucide-react";

export type BadgeColor =
  | "emerald"
  | "amber"
  | "blue"
  | "purple"
  | "red"
  | "slate"
  | "teal";

export interface HeaderBadge {
  label: React.ReactNode;
  color?: BadgeColor;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}

export interface HeaderMetaItem {
  icon?: React.ComponentType<{ className?: string }>;
  text: React.ReactNode;
  className?: string;
}

export interface DetailProfileHeaderProps {
  backLabel?: string;
  onBack?: () => void;
  avatar?: {
    initial?: string;
    image?: string;
    bgColor?: string;
    badgeIcon?: React.ComponentType<{ className?: string }>;
    badgeColor?: string;
  };
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badges?: HeaderBadge[];
  meta?: HeaderMetaItem[];
  actions?: React.ReactNode;
  bottomContent?: React.ReactNode;
  className?: string;
}

const badgeColorMap: Record<BadgeColor, string> = {
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
  amber: "bg-amber-50 text-amber-700 border-amber-200/60",
  blue: "bg-blue-50 text-blue-700 border-blue-200/60",
  purple: "bg-purple-50 text-purple-700 border-purple-200/60",
  red: "bg-red-50 text-red-700 border-red-200/60",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  teal: "bg-teal-50 text-teal-700 border-teal-200/60",
};

export const DetailProfileHeader: React.FC<DetailProfileHeaderProps> = ({
  backLabel,
  onBack,
  avatar,
  title,
  subtitle,
  badges = [],
  meta = [],
  actions,
  bottomContent,
  className = "",
}) => {
  return (
    <>
      {/* ── Optional Back Button Bar ── */}
      {onBack && backLabel && (
        <div className="mx-auto px-6 pt-6 pb-2">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{backLabel}</span>
          </button>
        </div>
      )}

      {/* ── Main Profile Banner ── */}
      <div className={`mx-auto px-6 py-4 ${className}`}>
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Left: Avatar + Details */}
            <div className="flex items-start sm:items-center space-x-5">
              {avatar && (
                <div className="relative flex-shrink-0">
                  <div
                    className={`w-20 h-20 ${
                      avatar.bgColor || "bg-slate-900"
                    } rounded-2xl flex items-center justify-center shadow-xs overflow-hidden`}
                  >
                    {avatar.image ? (
                      <img
                        src={avatar.image}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl font-bold text-white uppercase">
                        {avatar.initial || "?"}
                      </span>
                    )}
                  </div>
                  {avatar.badgeIcon && (
                    <div
                      className={`absolute -bottom-1 -right-1 w-6 h-6 ${
                        avatar.badgeColor || "bg-emerald-500"
                      } rounded-full flex items-center justify-center border-2 border-white shadow-xs`}
                    >
                      <avatar.badgeIcon className="w-3.5 h-3.5 text-white" />
                    </div>
                  )}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex items-center space-x-2.5 mb-1.5 flex-wrap">
                  <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight leading-snug">
                    {title}
                  </h1>
                  {badges.map((badge, idx) => {
                    const colorClass =
                      badgeColorMap[badge.color || "emerald"] ||
                      badgeColorMap.emerald;
                    const Icon = badge.icon;
                    return (
                      <span
                        key={idx}
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1 ${colorClass} ${
                          badge.className || ""
                        }`}
                      >
                        {Icon && <Icon className="w-3 h-3" />}
                        <span>{badge.label}</span>
                      </span>
                    );
                  })}
                </div>

                {subtitle && (
                  <p className="text-slate-500 text-sm font-medium mb-3">
                    {subtitle}
                  </p>
                )}

                {meta.length > 0 && (
                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                    {meta.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={idx}
                          className={`flex items-center space-x-1.5 ${
                            item.className || ""
                          }`}
                        >
                          {Icon && (
                            <Icon className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          <span>{item.text}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Actions */}
            {actions && (
              <div className="flex items-center gap-2.5 flex-wrap self-start lg:self-center">
                {actions}
              </div>
            )}
          </div>

          {/* Optional Extra Bottom Content (like currency strips) */}
          {bottomContent && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              {bottomContent}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default DetailProfileHeader;
