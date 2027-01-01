import React from "react";
import { Search, X, RefreshCw, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SelectInput, DatePickerInput } from "@/components/form";

export interface DataTableFilterOption {
  label: string;
  value: string | number;
}

export interface DataTableFilter {
  key: string;
  label: string;
  type?: "select" | "date" | "dateRange";
  searchable?: boolean;
  options?: DataTableFilterOption[];
  defaultValue?: string | number;
  filterFn?: (item: any, value: any) => boolean;
}

interface TableToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  totalResults?: number;
  loading?: boolean;
  onRefresh?: () => void;
  title?: string;
  subtitle?: string;
  filters?: DataTableFilter[];
  filterValues?: Record<string, string | number>;
  onFilterChange?: (key: string, value: string | number) => void;
  onClearFilters?: () => void;
  children?: React.ReactNode;
}

export const TableToolbar: React.FC<TableToolbarProps> = ({
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search...",
  totalResults,
  loading = false,
  onRefresh,
  title,
  subtitle,
  filters = [],
  filterValues = {},
  onFilterChange,
  onClearFilters,
  children,
}) => {
  const hasActiveFilters = Object.values(filterValues).some(
    (v) => v !== undefined && v !== "all" && v !== ""
  );

  return (
    <div className="p-4 sm:p-5 flex flex-wrap items-end justify-between gap-3.5 border-b border-slate-100 relative z-20">
      {/* Left side: Search input + Filters in one line */}
      <div className="flex flex-wrap items-end gap-3 flex-1 min-w-0" style={{ overflow: "visible" }}>
        {/* Search */}
        <div className="flex flex-col gap-1.5 w-full sm:w-60 min-w-[200px]">
          {filters.length > 0 && (
            <label className="text-xs font-bold text-slate-700 h-4 flex items-center">
              Search
            </label>
          )}
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="pl-9 pr-8 h-9 text-xs bg-white hover:bg-slate-50/50 focus:bg-white border-slate-200/90 rounded-lg transition-all shadow-2xs placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-0.5 rounded-full"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filter controls */}
        {
          filters.length > 0 &&
          filters.map((filter) => {
            if (filter.type === "dateRange") {
              const fromVal = String(filterValues[`${filter.key}_from`] || "");
              const toVal = String(filterValues[`${filter.key}_to`] || "");

              return (
                <div key={filter.key} className="flex flex-col gap-1.5 min-w-[270px]">
                  <label className="text-xs font-bold text-slate-700 h-4 flex items-center">
                    {filter.label}
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 min-w-[150px]">
                      <DatePickerInput
                        value={fromVal}
                        placeholder="From date"
                        onChange={(val) => onFilterChange?.(`${filter.key}_from`, val)}
                        triggerClassName="h-9 px-3 rounded-lg text-xs"
                      />
                    </div>
                    <div className="flex-1 min-w-[150px]">
                      <DatePickerInput
                        value={toVal}
                        placeholder="To date"
                        onChange={(val) => onFilterChange?.(`${filter.key}_to`, val)}
                        triggerClassName="h-9 px-3 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                </div>
              );
            }

            if (filter.type === "date") {
              const dateVal = String(filterValues[filter.key] || "");
              return (
                <div key={filter.key} className="flex flex-col gap-1.5 min-w-[150px]">
                  <label className="text-xs font-bold text-slate-700 h-4 flex items-center">
                    {filter.label}
                  </label>
                  <DatePickerInput
                    value={dateVal}
                    placeholder={`Select ${filter.label}`}
                    onChange={(val) => onFilterChange?.(filter.key, val)}
                    triggerClassName="h-9 px-3 rounded-lg text-xs"
                  />
                </div>
              );
            }

            const currentVal =
              filterValues[filter.key] !== undefined && filterValues[filter.key] !== ""
                ? filterValues[filter.key]
                : "all";

            const selectOptions = [
              { label: `All ${filter.label}`, value: "all" },
              ...(filter.options || []),
            ];

            return (
              <div key={filter.key} className="flex flex-col gap-1.5 min-w-[155px]">
                <label className="text-xs font-bold text-slate-700 h-4 flex items-center">
                  {filter.label}
                </label>
                <SelectInput
                  value={currentVal === "all" ? "" : currentVal}
                  options={selectOptions}
                  searchable={filter.searchable}
                  searchPlaceholder={`Search ${(filter.label || filter.key || "").toLowerCase()}...`}
                  placeholder={`All ${filter.label}`}
                  onChange={(val) => onFilterChange?.(filter.key, String(val ?? "all"))}
                  triggerClassName="h-9 px-3 rounded-lg text-xs"
                />
              </div>
            );
          })}

        {/* Reset Filters Button */}
        {hasActiveFilters && onClearFilters && (
          <div className="flex flex-col gap-1.5">
            {filters.length > 0 && <div className="h-4" />}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClearFilters}
              className="h-9 px-3 text-xs text-slate-600 hover:text-slate-900 border-slate-200 rounded-lg gap-1.5 shadow-2xs"
              title="Reset filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </Button>
          </div>
        )}
      </div>

      {/* Right side: Results count & Refresh */}
      <div className="flex items-center gap-3 shrink-0 self-end pb-0.5">
        {totalResults !== undefined && (
          <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
            Showing <span className="font-semibold text-slate-800">{totalResults}</span> results
          </span>
        )}

        {children}

        {onRefresh && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={loading}
            className="h-9 px-3 text-xs text-slate-600 hover:text-slate-900 border-slate-200 rounded-lg shadow-2xs gap-1.5 transition-all"
            title="Refresh data"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-slate-500 ${loading ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        )}
      </div>
    </div>
  );
};

export default TableToolbar;
