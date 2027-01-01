import React, { useState, useEffect, useRef } from "react";
import { Search, ChevronDown, Check, Loader2, Image as ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { IMAGE } from "@/config/api.config";

export interface SearchDropdownOption {
  value: string | number;
  label: string;
  image?: string | null;
  subtitle?: string;
  raw?: any;
}

export interface SearchDropdownProps {
  value?: string | number | null;
  selectedOption?: SearchDropdownOption | null;
  options: SearchDropdownOption[];
  onChange: (value: string | number | null, option: SearchDropdownOption | null) => void;
  onSearchChange?: (search: string) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
  loadingMore?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  error?: boolean;
  className?: string;
  debounceMs?: number;
  allowClear?: boolean;
}

const normalizeImageUrl = (url?: string | null): string | undefined => {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) {
    return url.replace(/^http:\/\//i, "https://");
  }
  return url.startsWith("/") ? url : `${IMAGE}${url}`;
};

export const SearchDropdown: React.FC<SearchDropdownProps> = ({
  value,
  selectedOption,
  options,
  onChange,
  onSearchChange,
  onLoadMore,
  hasMore = false,
  loading = false,
  loadingMore = false,
  placeholder = "Select an option...",
  searchPlaceholder = "Search...",
  emptyText = "No results found",
  disabled = false,
  error = false,
  className,
  debounceMs = 350,
  allowClear = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Focus search input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    } else {
      setSearchTerm("");
    }
  }, [isOpen]);

  // Debounce server-side search callback
  useEffect(() => {
    if (!onSearchChange) return;
    const timer = setTimeout(() => {
      onSearchChange(searchTerm);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [searchTerm, debounceMs, onSearchChange]);

  const resolvedSelected =
    selectedOption ||
    options.find((opt) => String(opt.value) === String(value)) ||
    null;

  const filteredOptions = onSearchChange
    ? options
    : options.filter((opt) =>
        opt.label.toLowerCase().includes(searchTerm.toLowerCase())
      );

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!onLoadMore || !hasMore || loading || loadingMore) return;
    const { scrollTop, clientHeight, scrollHeight } = e.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 24) {
      onLoadMore();
    }
  };

  const handleSelect = (option: SearchDropdownOption) => {
    onChange(option.value, option);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null, null);
  };

  return (
    <div ref={containerRef} className={cn("relative w-full min-w-0", className)}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={cn(
          "w-full min-w-0 h-11 px-3.5 rounded-xl border bg-white text-left flex items-center justify-between gap-2 overflow-hidden transition-all outline-none focus:outline-none focus:ring-2 focus:ring-slate-900/10",
          error
            ? "border-red-500 focus:ring-red-500/20"
            : "border-slate-200 hover:border-slate-300",
          disabled && "opacity-50 cursor-not-allowed bg-slate-50"
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {resolvedSelected ? (
            <>
              {resolvedSelected.image ? (
                <img
                  src={normalizeImageUrl(resolvedSelected.image)}
                  alt={resolvedSelected.label}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-50"
                />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                </div>
              )}
              <span className="text-sm font-medium text-slate-900 truncate block">
                {resolvedSelected.label}
              </span>
            </>
          ) : (
            <span className="text-sm text-slate-400 truncate">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {allowClear && resolvedSelected && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              onClick={handleClear}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown
            className={cn(
              "w-4 h-4 text-slate-400 transition-transform duration-150",
              isOpen && "rotate-180"
            )}
          />
        </div>
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute left-0 right-0 w-full min-w-0 mt-1.5 z-50 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden">
          {/* Sticky Search Input */}
          <div className="p-2 border-b border-slate-100 bg-slate-50/60">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full h-9 pl-9 pr-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
              />
            </div>
          </div>

          {/* Scrollable Options List */}
          <div
            ref={listRef}
            onScroll={handleScroll}
            className="max-h-60 overflow-y-auto p-1.5 space-y-0.5"
          >
            {loading && filteredOptions.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-slate-500 gap-2 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading...</span>
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400">
                {emptyText}
              </div>
            ) : (
              <>
                {filteredOptions.map((option) => {
                  const isSelected =
                    value !== null &&
                    value !== undefined &&
                    String(option.value) === String(value);

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelect(option)}
                      className={cn(
                        "w-full min-w-0 flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left overflow-hidden transition-colors cursor-pointer",
                        isSelected
                          ? "bg-orange-50 text-orange-900"
                          : "hover:bg-slate-100/80 text-slate-800"
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {option.image ? (
                          <img
                            src={normalizeImageUrl(option.image)}
                            alt={option.label}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-50"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
                            <ImageIcon className="w-4 h-4 text-slate-400" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">
                            {option.label}
                          </p>
                          {option.subtitle && (
                            <p className="text-[11px] text-slate-400 truncate">
                              {option.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="w-4 h-4 text-orange-600 shrink-0" />
                      )}
                    </button>
                  );
                })}

                {loadingMore && (
                  <div className="flex items-center justify-center py-2.5 text-slate-500 gap-2 text-xs">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Loading more...</span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchDropdown;
