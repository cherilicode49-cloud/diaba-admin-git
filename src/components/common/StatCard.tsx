import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

export type StatCardColor =
  | "blue"
  | "emerald"
  | "purple"
  | "amber"
  | "teal"
  | "red"
  | "slate"
  | "indigo";

export interface StatTrend {
  value: string | number;
  isPositive?: boolean;
}

export interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  color?: StatCardColor;
  trend?: StatTrend | React.ReactNode;
  badge?: React.ReactNode;
  loading?: boolean;
  className?: string;
  onClick?: () => void;
}

const colorStyles: Record<
  StatCardColor,
  {
    iconBg: string;
    iconText: string;
    border?: string;
    badgeBg?: string;
    badgeText?: string;
  }
> = {
  blue: {
    iconBg: "bg-blue-50",
    iconText: "text-blue-600",
    border: "hover:border-blue-200",
    badgeBg: "bg-blue-50",
    badgeText: "text-blue-700",
  },
  emerald: {
    iconBg: "bg-emerald-50",
    iconText: "text-emerald-600",
    border: "hover:border-emerald-200",
    badgeBg: "bg-emerald-50",
    badgeText: "text-emerald-700",
  },
  purple: {
    iconBg: "bg-purple-50",
    iconText: "text-purple-600",
    border: "hover:border-purple-200",
    badgeBg: "bg-purple-50",
    badgeText: "text-purple-700",
  },
  amber: {
    iconBg: "bg-amber-50",
    iconText: "text-amber-600",
    border: "hover:border-amber-200",
    badgeBg: "bg-amber-50",
    badgeText: "text-amber-700",
  },
  teal: {
    iconBg: "bg-teal-50",
    iconText: "text-teal-600",
    border: "hover:border-teal-200",
    badgeBg: "bg-teal-50",
    badgeText: "text-teal-700",
  },
  red: {
    iconBg: "bg-red-50",
    iconText: "text-red-600",
    border: "hover:border-red-200",
    badgeBg: "bg-red-50",
    badgeText: "text-red-700",
  },
  slate: {
    iconBg: "bg-slate-100",
    iconText: "text-slate-700",
    border: "hover:border-slate-300",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-700",
  },
  indigo: {
    iconBg: "bg-indigo-50",
    iconText: "text-indigo-600",
    border: "hover:border-indigo-200",
    badgeBg: "bg-indigo-50",
    badgeText: "text-indigo-700",
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  color = "blue",
  trend,
  badge,
  loading = false,
  className = "",
  onClick,
}) => {
  const styles = colorStyles[color] || colorStyles.blue;

  if (loading) {
    return (
      <div
        className={`bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs animate-pulse ${className}`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="w-10 h-10 bg-slate-100 rounded-xl" />
          <div className="w-12 h-4 bg-slate-100 rounded" />
        </div>
        <div className="h-4 bg-slate-100 rounded w-1/2 mb-2" />
        <div className="h-7 bg-slate-100 rounded w-3/4 mb-2" />
        <div className="h-3 bg-slate-100 rounded w-1/3" />
      </div>
    );
  }

  const renderTrend = () => {
    if (!trend) return null;

    if (React.isValidElement(trend)) {
      return trend;
    }

    if (typeof trend === "object" && "value" in trend) {
      const isPositive = trend.isPositive ?? true;
      return (
        <span
          className={`inline-flex items-center gap-1 text-xs font-semibold ${
            isPositive ? "text-emerald-600" : "text-red-500"
          }`}
        >
          {isPositive ? (
            <TrendingUp className="w-3.5 h-3.5" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5" />
          )}
          <span>{trend.value}</span>
        </span>
      );
    }

    return null;
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs transition-all duration-200 ${
        styles.border || "hover:border-slate-300"
      } ${onClick ? "cursor-pointer hover:shadow-sm" : ""} ${className}`}
    >
      <div className="flex items-center justify-between mb-3">
        {Icon ? (
          <div
            className={`w-10 h-10 ${styles.iconBg} ${styles.iconText} rounded-xl flex items-center justify-center flex-shrink-0 shadow-2xs`}
          >
            <Icon className="w-5 h-5" />
          </div>
        ) : (
          <div />
        )}
        <div className="flex items-center gap-2">
          {badge}
          {renderTrend()}
        </div>
      </div>

      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
        {title}
      </p>
      <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums leading-tight">
        {value}
      </p>

      {subtext && (
        <div className="mt-2 text-xs text-slate-500 font-medium flex items-center">
          {subtext}
        </div>
      )}
    </div>
  );
};

export interface StatGridProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4 | 5;
  className?: string;
}

export const StatGrid: React.FC<StatGridProps> = ({
  children,
  columns = 4,
  className = "",
}) => {
  const colClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
  }[columns];

  return <div className={`grid ${colClass} gap-4 ${className}`}>{children}</div>;
};

export default StatCard;
