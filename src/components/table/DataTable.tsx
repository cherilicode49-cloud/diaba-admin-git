import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import TableToolbar, { DataTableFilter, DataTableFilterOption } from "./TableToolbar";
import TablePagination from "./TablePagination";
import TableEmptyState from "./TableEmptyState";

export type { DataTableFilter, DataTableFilterOption };

export interface DataTableColumn<T = any> {
  header: string;
  key?: string;
  render?: (item: T, index: number) => React.ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
  headerClassName?: string;
  width?: string;
}

export interface DataTableAction<T = any> {
  icon: React.ComponentType<{ className?: string }>;
  label?: string;
  onClick: (item: T) => void;
  disabled?: (item: T) => boolean;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}

export interface DataTableProps<T = any> {
  data: T[];
  columns: DataTableColumn<T>[];
  title?: string;
  subtitle?: string;
  searchPlaceholder?: string;
  searchFields?: string[];
  filters?: DataTableFilter[];
  actions?: (DataTableAction<T> | false | null | undefined)[];
  loading?: boolean;
  onRefresh?: () => void;
  itemsPerPage?: number;
  isLoadApi?: boolean;
  onDataLoad?: (params: {
    page_number?: number;
    row_data?: number;
    search_key?: string;
    page?: number;
    limit?: number;
    search?: string;
    [key: string]: any;
  }) => void;
  totalRecords?: number;
  searchDebounceTime?: number;
  emptyMessage?: string;
  refreshTrigger?: any;
  syncWithUrl?: boolean;
  className?: string;
  headerRightContent?: React.ReactNode;
}

export const DataTable = <T extends Record<string, any>>({
  data = [],
  columns = [],
  title,
  subtitle,
  searchPlaceholder = "Search...",
  searchFields = [],
  filters = [],
  actions = [],
  loading = false,
  onRefresh,
  itemsPerPage = 10,
  isLoadApi = false,
  onDataLoad,
  totalRecords,
  searchDebounceTime = 300,
  emptyMessage,
  refreshTrigger,
  syncWithUrl = false,
  className = "",
  headerRightContent,
}: DataTableProps<T>) => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read initial values from URL if syncWithUrl is active
  const initialPage = useMemo(() => {
    if (!syncWithUrl) return 1;
    const p = Number(searchParams.get("page"));
    return p && p > 0 ? p : 1;
  }, [syncWithUrl]);

  const initialPageSize = useMemo(() => {
    if (!syncWithUrl) return itemsPerPage;
    const l = Number(searchParams.get("limit") || searchParams.get("rows"));
    return l && l > 0 ? l : itemsPerPage;
  }, [syncWithUrl, itemsPerPage]);

  const initialSearchQuery = useMemo(() => {
    if (!syncWithUrl) return "";
    return searchParams.get("search") || searchParams.get("search_key") || "";
  }, [syncWithUrl]);

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);

  // Initialize filter values
  const [filterValues, setFilterValues] = useState<Record<string, string | number>>(() => {
    const initial: Record<string, string | number> = {};
    filters.forEach((f) => {
      if (syncWithUrl && searchParams.has(f.key)) {
        initial[f.key] = searchParams.get(f.key)!;
      } else if (f.defaultValue !== undefined) {
        initial[f.key] = f.defaultValue;
      }
    });
    return initial;
  });

  const filterValuesStr = useMemo(() => JSON.stringify(filterValues), [filterValues]);
  const filtersRef = useRef(filters);
  useEffect(() => {
    filtersRef.current = filters;
  });

  // Keep state in sync if URL params change externally (e.g. browser back/forward)
  const searchParamsStr = searchParams.toString();
  useEffect(() => {
    if (!syncWithUrl) return;
    const urlPage = Number(searchParams.get("page")) || 1;
    const urlLimit = Number(searchParams.get("limit") || searchParams.get("rows")) || itemsPerPage;
    const urlSearch = searchParams.get("search") || searchParams.get("search_key") || "";

    if (urlPage !== currentPage) setCurrentPage(urlPage);
    if (urlLimit !== pageSize) setPageSize(urlLimit);
    if (urlSearch !== searchQuery) setSearchQuery(urlSearch);

    filtersRef.current.forEach((f) => {
      const urlVal = searchParams.get(f.key);
      if (urlVal !== null && urlVal !== filterValues[f.key]) {
        setFilterValues((prev) => ({ ...prev, [f.key]: urlVal }));
      }
    });
  }, [searchParamsStr, syncWithUrl]);

  // Synchronize state changes to URL query parameters
  useEffect(() => {
    if (!syncWithUrl) return;

    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        let changed = false;

        // Page
        if (currentPage > 1) {
          if (next.get("page") !== String(currentPage)) {
            next.set("page", String(currentPage));
            changed = true;
          }
        } else if (next.has("page")) {
          next.delete("page");
          changed = true;
        }

        // Limit / Rows
        if (pageSize !== itemsPerPage) {
          if (next.get("limit") !== String(pageSize)) {
            next.set("limit", String(pageSize));
            changed = true;
          }
        } else if (next.has("limit") || next.has("rows")) {
          next.delete("limit");
          next.delete("rows");
          changed = true;
        }

        // Search query
        const trimmedSearch = searchQuery.trim();
        if (trimmedSearch) {
          if (next.get("search") !== trimmedSearch) {
            next.set("search", trimmedSearch);
            changed = true;
          }
        } else if (next.has("search") || next.has("search_key")) {
          next.delete("search");
          next.delete("search_key");
          changed = true;
        }

        // Filters
        filtersRef.current.forEach((f) => {
          const val = filterValues[f.key];
          if (val !== undefined && val !== "all" && val !== "") {
            if (next.get(f.key) !== String(val)) {
              next.set(f.key, String(val));
              changed = true;
            }
          } else if (next.has(f.key)) {
            next.delete(f.key);
            changed = true;
          }
        });

        return changed ? next : prev;
      },
      { replace: true }
    );
  }, [
    syncWithUrl,
    currentPage,
    pageSize,
    searchQuery,
    filterValuesStr,
    itemsPerPage,
  ]);

  const validActions = useMemo(
    () => actions.filter(Boolean) as DataTableAction<T>[],
    [actions]
  );

  const hasActiveFilters = useMemo(
    () => Object.values(filterValues).some((v) => v !== undefined && v !== "all" && v !== ""),
    [filterValues]
  );

  const handleFilterChange = useCallback((key: string, value: string | number) => {
    setFilterValues((prev) => ({
      ...prev,
      [key]: value,
    }));
    setCurrentPage(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilterValues({});
    setCurrentPage(1);
  }, []);

  const onDataLoadRef = useRef(onDataLoad);
  useEffect(() => {
    onDataLoadRef.current = onDataLoad;
  });

  const lastLoadedKeyRef = useRef<string | null>(null);

  // ── Server-side load handling ──────────────────────────────────────────────
  useEffect(() => {
    if (!isLoadApi || !onDataLoadRef.current) return;

    const timer = setTimeout(() => {
      const activeFilters: Record<string, any> = {};
      const parsedFilters = JSON.parse(filterValuesStr || "{}");
      Object.keys(parsedFilters).forEach((k) => {
        const val = parsedFilters[k];
        if (val !== undefined && val !== "all" && val !== "") {
          activeFilters[k] = val;
        }
      });

      const payload = {
        page_number: currentPage,
        row_data: pageSize,
        search_key: searchQuery.trim(),
        page: currentPage,
        limit: pageSize,
        search: searchQuery.trim(),
        ...activeFilters,
      };

      const requestKey = JSON.stringify({ payload, refreshTrigger });
      if (lastLoadedKeyRef.current === requestKey) {
        return;
      }
      lastLoadedKeyRef.current = requestKey;

      onDataLoadRef.current?.(payload);
    }, searchDebounceTime);

    return () => clearTimeout(timer);
  }, [isLoadApi, currentPage, pageSize, searchQuery, filterValuesStr, searchDebounceTime, refreshTrigger]);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  // ── Filtering (Handles client-side filtering and server-side fallback) ─────
  const filteredData = useMemo(() => {
    let result = data;

    // Apply text search client-side if not server-side
    if (!isLoadApi && searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((item) => {
        if (searchFields.length > 0) {
          return searchFields.some((field) => {
            const val = item[field];
            return val !== null && val !== undefined && String(val).toLowerCase().includes(query);
          });
        }
        return Object.values(item).some((val) => {
          if (typeof val === "string" || typeof val === "number") {
            return String(val).toLowerCase().includes(query);
          }
          return false;
        });
      });
    }

    // Apply dropdown filters
    if (filters.length > 0 && hasActiveFilters) {
      filters.forEach((filter) => {
        const filterVal = filterValues[filter.key];
        if (filterVal !== undefined && filterVal !== "all" && filterVal !== "") {
          result = result.filter((item) => {
            if (filter.filterFn) {
              return filter.filterFn(item, filterVal);
            }
            const itemVal = item[filter.key];
            const itemIdVal = item[`${filter.key}_id`];
            const itemNameVal = item[`${filter.key}_name`];

            return (
              String(itemVal) === String(filterVal) ||
              String(itemIdVal) === String(filterVal) ||
              String(itemNameVal) === String(filterVal)
            );
          });
        }
      });
    }

    return result;
  }, [data, isLoadApi, searchQuery, searchFields, filters, filterValues, hasActiveFilters]);

  // Total results to display
  const effectiveTotal = useMemo(() => {
    if (isLoadApi) {
      return totalRecords !== undefined && totalRecords >= 0 ? totalRecords : data.length;
    }
    return filteredData.length;
  }, [isLoadApi, totalRecords, data.length, filteredData.length]);

  const totalPages = Math.max(1, Math.ceil(effectiveTotal / pageSize));

  // Paginated items to render
  const paginatedData = useMemo(() => {
    if (isLoadApi) {
      return data;
    }
    const startIndex = (currentPage - 1) * pageSize;
    return filteredData.slice(startIndex, startIndex + pageSize);
  }, [data, isLoadApi, filteredData, currentPage, pageSize]);

  // Helper for column text alignment
  const getAlignmentClass = (col: DataTableColumn<T>) => {
    if (col.align) {
      if (col.align === "center") return "text-center";
      if (col.align === "right") return "text-right";
      return "text-left";
    }
    const h = col.header.toLowerCase();
    if (h.includes("status") || h.includes("image") || h.includes("icon")) {
      return "text-center";
    }
    return "text-left";
  };

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden transition-all duration-200 ${className}`}
    >
      {/* ── Table Toolbar (Search + Filters + Refresh + Count) ── */}
      <TableToolbar
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        searchPlaceholder={searchPlaceholder}
        totalResults={effectiveTotal}
        loading={loading}
        onRefresh={onRefresh}
        title={title}
        subtitle={subtitle}
        filters={filters}
        filterValues={filterValues}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      >
        {headerRightContent}
      </TableToolbar>

      {/* ── Main Table Content with Comfortable Spacing ── */}
      <div className="relative w-full overflow-x-auto">
        <Table className="w-full text-xs">
          <TableHeader className="bg-slate-50/75 border-b border-slate-200/80 select-none">
            <TableRow className="hover:bg-transparent">
              {columns.map((col, idx) => {
                const alignClass = getAlignmentClass(col);
                return (
                  <TableHead
                    key={idx}
                    style={col.width ? { width: col.width } : undefined}
                    className={`h-12 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap ${alignClass} ${col.headerClassName || ""
                      }`}
                  >
                    {col.header}
                  </TableHead>
                );
              })}

              {validActions.length > 0 && (
                <TableHead className="h-12 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 text-center whitespace-nowrap w-36">
                  Actions
                </TableHead>
              )}
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: Math.min(pageSize || 10, 10) }).map((_, rowIdx) => (
                <TableRow key={`skeleton-${rowIdx}`} className="hover:bg-transparent">
                  {columns.map((col, colIdx) => (
                    <TableCell
                      key={`skeleton-cell-${rowIdx}-${col.key || colIdx}`}
                      className="px-6 py-4 whitespace-nowrap"
                    >
                      <div
                        className={`h-4 rounded-md bg-slate-200/80 animate-pulse ${
                          colIdx === 0 ? "w-36" : colIdx % 2 === 0 ? "w-24" : "w-20"
                        }`}
                      />
                    </TableCell>
                  ))}
                  {validActions.length > 0 && (
                    <TableCell className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-slate-200/80 animate-pulse" />
                        <div className="h-8 w-8 rounded-lg bg-slate-200/80 animate-pulse" />
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            ) : paginatedData.length === 0 ? (
              // Empty State
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length + (validActions.length > 0 ? 1 : 0)}
                  className="p-0"
                >
                  <TableEmptyState
                    isSearching={
                      Boolean(searchQuery.trim()) ||
                      Object.values(filterValues).some((v) => v && v !== "all")
                    }
                    onClearSearch={() => {
                      handleSearchChange("");
                      handleClearFilters();
                    }}
                    message={emptyMessage}
                  />
                </TableCell>
              </TableRow>
            ) : (
              // Actual Table Rows
              paginatedData.map((item, rowIdx) => (
                <TableRow
                  key={item.id ?? rowIdx}
                  className="hover:bg-slate-50/70 transition-colors border-b border-slate-100 last:border-b-0"
                >
                  {columns.map((col, colIdx) => {
                    const alignClass = getAlignmentClass(col);
                    return (
                      <TableCell
                        key={colIdx}
                        className={`px-6 py-4 align-middle text-slate-700 ${alignClass} ${col.className || ""
                          }`}
                      >
                        {col.render ? (
                          col.render(item, rowIdx)
                        ) : col.key ? (
                          <span className="font-medium text-slate-800">
                            {item[col.key] !== null && item[col.key] !== undefined
                              ? String(item[col.key])
                              : "-"}
                          </span>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                    );
                  })}

                  {validActions.length > 0 && (
                    <TableCell className="px-6 py-4 align-middle text-center whitespace-nowrap w-36">
                      <div className="flex items-center justify-center gap-2.5">
                        {validActions.map((action, actionIdx) => {
                          const Icon = action.icon;
                          const isDisabled = action.disabled ? action.disabled(item) : false;

                          return (
                            <Button
                              key={actionIdx}
                              variant={action.variant || "ghost"}
                              size={action.size || "icon"}
                              disabled={isDisabled}
                              onClick={() => action.onClick(item)}
                              title={action.label}
                              className={`h-8 w-8 p-0 rounded-lg shrink-0 transition-all shadow-2xs border ${action.className ||
                                "text-slate-700 hover:text-slate-900 hover:bg-slate-100 border-slate-200/80"
                                } ${isDisabled ? "opacity-35 cursor-not-allowed pointer-events-none" : "hover:shadow-xs active:scale-95"}`}
                            >
                              <Icon className="w-4 h-4" />
                              {action.label && (
                                <span className="sr-only">{action.label}</span>
                              )}
                            </Button>
                          );
                        })}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* ── Table Pagination ── */}
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalRecords={effectiveTotal}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setCurrentPage(1);
        }}
      />
    </div>
  );
};

export default DataTable;
