import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  X,
} from "lucide-react";

export interface DatePickerInputProps {
  id?: string;
  name?: string;
  value?: string; // Formatted as YYYY-MM-DD
  defaultValue?: string;
  placeholder?: string;
  minYear?: number;
  maxYear?: number;
  minDate?: string;
  maxDate?: string;
  disabled?: boolean;
  error?: boolean;
  className?: string;
  triggerClassName?: string;
  onChange?: (dateString: string) => void;
  onBlur?: () => void;
}

const DAYS_OF_WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const DatePickerInput = React.forwardRef<
  HTMLInputElement,
  DatePickerInputProps
>(
  (
    {
      id,
      name,
      value: controlledValue,
      defaultValue,
      placeholder = "YYYY-MM-DD",
      minYear = 1950,
      maxYear = new Date().getFullYear() + 10,
      minDate,
      maxDate,
      disabled = false,
      error = false,
      className = "",
      triggerClassName = "",
      onChange,
      onBlur,
    },
    ref
  ) => {
    const isControlled = controlledValue !== undefined;
    const [internalValue, setInternalValue] = useState<string>(
      controlledValue !== undefined
        ? controlledValue
        : defaultValue !== undefined
        ? defaultValue
        : ""
    );
    const selectedDateStr = isControlled ? controlledValue || "" : internalValue;

    // Parse selected date or fallback to today for calendar view
    const initialDate = useMemo(() => {
      if (selectedDateStr && !isNaN(Date.parse(selectedDateStr))) {
        return new Date(selectedDateStr);
      }
      return new Date();
    }, [selectedDateStr]);

    const [viewYear, setViewYear] = useState<number>(initialDate.getFullYear());
    const [viewMonth, setViewMonth] = useState<number>(initialDate.getMonth());
    const [isOpen, setIsOpen] = useState<boolean>(false);

    // Custom dropdown states for Month and Year selectors
    const [isMonthOpen, setIsMonthOpen] = useState<boolean>(false);
    const [isYearOpen, setIsYearOpen] = useState<boolean>(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const monthDropdownRef = useRef<HTMLDivElement>(null);
    const yearDropdownRef = useRef<HTMLDivElement>(null);
    const selectedYearItemRef = useRef<HTMLLIElement>(null);

    // List of available years for quick jump (from maxYear down to minYear)
    const availableYears = useMemo(() => {
      const years: number[] = [];
      for (let y = maxYear; y >= minYear; y--) {
        years.push(y);
      }
      return years;
    }, [minYear, maxYear]);

    // Sync controlled value changes
    useEffect(() => {
      if (isControlled) {
        setInternalValue(controlledValue || "");
        if (controlledValue && !isNaN(Date.parse(controlledValue))) {
          const d = new Date(controlledValue);
          setViewYear(d.getFullYear());
          setViewMonth(d.getMonth());
        }
      }
    }, [controlledValue, isControlled]);

    // Handle outside click to close popover & sub-dropdowns
    useEffect(() => {
      const handleClickOutside = (e: MouseEvent | TouchEvent) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(e.target as Node)
        ) {
          if (isOpen) {
            setIsOpen(false);
            setIsMonthOpen(false);
            setIsYearOpen(false);
            if (onBlur) onBlur();
          }
        } else {
          // If clicked inside container but outside month dropdown
          if (
            monthDropdownRef.current &&
            !monthDropdownRef.current.contains(e.target as Node)
          ) {
            setIsMonthOpen(false);
          }
          // If clicked inside container but outside year dropdown
          if (
            yearDropdownRef.current &&
            !yearDropdownRef.current.contains(e.target as Node)
          ) {
            setIsYearOpen(false);
          }
        }
      };

      if (isOpen) {
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("touchstart", handleClickOutside);
      }
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("touchstart", handleClickOutside);
      };
    }, [isOpen, onBlur]);

    // Scroll to currently selected year when Year dropdown opens
    useEffect(() => {
      if (isYearOpen && selectedYearItemRef.current) {
        selectedYearItemRef.current.scrollIntoView({
          block: "center",
          behavior: "instant",
        });
      }
    }, [isYearOpen]);

    // Handle escape key
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape" && isOpen) {
          if (isMonthOpen || isYearOpen) {
            setIsMonthOpen(false);
            setIsYearOpen(false);
          } else {
            setIsOpen(false);
            if (onBlur) onBlur();
          }
        }
      };
      if (isOpen) {
        window.addEventListener("keydown", handleKeyDown);
      }
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
      };
    }, [isOpen, isMonthOpen, isYearOpen, onBlur]);

    const handlePrevMonth = () => {
      setIsMonthOpen(false);
      setIsYearOpen(false);
      if (viewMonth === 0) {
        setViewMonth(11);
        setViewYear((y) => y - 1);
      } else {
        setViewMonth((m) => m - 1);
      }
    };

    const handleNextMonth = () => {
      setIsMonthOpen(false);
      setIsYearOpen(false);
      if (viewMonth === 11) {
        setViewMonth(0);
        setViewYear((y) => y + 1);
      } else {
        setViewMonth((m) => m + 1);
      }
    };

    const handleSelectDay = (year: number, month: number, day: number) => {
      const formatted = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        day
      ).padStart(2, "0")}`;

      if (!isControlled) {
        setInternalValue(formatted);
      }
      if (onChange) {
        onChange(formatted);
      }
      setIsOpen(false);
      setIsMonthOpen(false);
      setIsYearOpen(false);
      if (onBlur) onBlur();
    };

    const handleClear = () => {
      if (!isControlled) {
        setInternalValue("");
      }
      if (onChange) {
        onChange("");
      }
      setIsOpen(false);
      setIsMonthOpen(false);
      setIsYearOpen(false);
      if (onBlur) onBlur();
    };

    const handleToday = () => {
      const today = new Date();
      handleSelectDay(today.getFullYear(), today.getMonth(), today.getDate());
      setViewYear(today.getFullYear());
      setViewMonth(today.getMonth());
    };

    // Build Calendar Matrix (weeks x days)
    const calendarDays = useMemo(() => {
      const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

      const days: Array<{
        day: number;
        month: number;
        year: number;
        isCurrentMonth: boolean;
        isToday: boolean;
        isSelected: boolean;
      }> = [];

      // Prev month trailing days
      for (let i = firstDayOfMonth - 1; i >= 0; i--) {
        const d = daysInPrevMonth - i;
        const prevMonth = viewMonth === 0 ? 11 : viewMonth - 1;
        const prevYear = viewMonth === 0 ? viewYear - 1 : viewYear;
        days.push({
          day: d,
          month: prevMonth,
          year: prevYear,
          isCurrentMonth: false,
          isToday: false,
          isSelected: false,
        });
      }

      // Current month days
      const now = new Date();
      for (let d = 1; d <= daysInMonth; d++) {
        const isToday =
          now.getFullYear() === viewYear &&
          now.getMonth() === viewMonth &&
          now.getDate() === d;

        const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(
          2,
          "0"
        )}-${String(d).padStart(2, "0")}`;
        const isSelected = selectedDateStr === dateStr;

        days.push({
          day: d,
          month: viewMonth,
          year: viewYear,
          isCurrentMonth: true,
          isToday,
          isSelected,
        });
      }

      // Next month leading days to complete grid (42 days = 6 weeks)
      const remaining = 42 - days.length;
      for (let d = 1; d <= remaining; d++) {
        const nextMonth = viewMonth === 11 ? 0 : viewMonth + 1;
        const nextYear = viewMonth === 11 ? viewYear + 1 : viewYear;
        days.push({
          day: d,
          month: nextMonth,
          year: nextYear,
          isCurrentMonth: false,
          isToday: false,
          isSelected: false,
        });
      }

      return days;
    }, [viewYear, viewMonth, selectedDateStr]);

    // Format human-friendly display label
    const displayLabel = useMemo(() => {
      if (!selectedDateStr) return "";
      try {
        const [y, m, d] = selectedDateStr.split("-").map(Number);
        if (y && m && d) {
          const dateObj = new Date(y, m - 1, d);
          return dateObj.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          });
        }
      } catch {
        return selectedDateStr;
      }
      return selectedDateStr;
    }, [selectedDateStr]);

    return (
      <div
        ref={containerRef}
        className={`relative w-full select-none ${
          isOpen ? "z-40" : "z-auto"
        } ${className}`}
      >
        {/* Hidden native input for form submissions */}
        <input
          type="hidden"
          ref={ref}
          id={id}
          name={name}
          value={selectedDateStr}
          disabled={disabled}
        />

        {/* Custom Input Trigger */}
        <div
          onClick={() => {
            if (!disabled) setIsOpen((prev) => !prev);
          }}
          className={`w-full ${triggerClassName || "h-11 px-3.5 rounded-xl text-sm"} bg-white border flex items-center justify-between transition-all duration-150 outline-none shadow-[0_1px_3px_rgba(0,0,0,0.03)] cursor-pointer ${
            isOpen
              ? "border-[#1E2B8F] ring-2 ring-[#1E2B8F]/15 shadow-sm"
              : error
              ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
              : "border-gray-200/90 hover:border-gray-300 focus:border-[#1E2B8F] focus:ring-2 focus:ring-[#1E2B8F]/15"
          } ${
            disabled
              ? "bg-gray-50 text-gray-400 cursor-not-allowed border-gray-200 opacity-70"
              : ""
          }`}
        >
          <div className="flex items-center gap-2.5 truncate">
            <CalendarIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span
              className={`truncate ${
                selectedDateStr ? "text-gray-800 font-medium" : "text-gray-400"
              }`}
            >
              {displayLabel || placeholder}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {selectedDateStr && !disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear();
                }}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-md transition-colors"
                title="Clear date"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Custom Calendar Popover */}
        {isOpen && (
          <div className="absolute left-0 mt-1.5 z-50 w-80 max-w-[95vw] bg-white rounded-2xl border border-gray-200/90 shadow-[0_12px_30px_rgba(0,0,0,0.12)] p-4 animate-fadeIn">
            {/* Header: Navigation & Custom Dropdowns */}
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 gap-2 relative">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
                title="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Custom Month & Year Dropdown Trigger Group */}
              <div className="flex items-center gap-2 flex-1 justify-center">
                {/* 1. Custom Month Dropdown */}
                <div ref={monthDropdownRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setIsYearOpen(false);
                      setIsMonthOpen((prev) => !prev);
                    }}
                    className={`h-8 px-2.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isMonthOpen
                        ? "bg-[#EBF0FC] border-[#1E2B8F] text-[#1E2B8F] ring-2 ring-[#1E2B8F]/15"
                        : "bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-800"
                    }`}
                  >
                    <span>{MONTHS[viewMonth]}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-200 ${
                        isMonthOpen ? "rotate-180 text-[#1E2B8F]" : ""
                      }`}
                    />
                  </button>

                  {/* Custom Month Popover Menu */}
                  {isMonthOpen && (
                    <div className="absolute left-0 top-full mt-1.5 z-50 w-36 bg-white rounded-xl border border-gray-200/90 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.1)] py-1 overflow-hidden animate-fadeIn">
                      <ul className="max-h-56 overflow-y-auto divide-y-0 focus:outline-none">
                        {MONTHS.map((m, idx) => {
                          const isSelected = viewMonth === idx;
                          return (
                            <li
                              key={m}
                              onClick={() => {
                                setViewMonth(idx);
                                setIsMonthOpen(false);
                              }}
                              className={`px-3 py-1.5 text-xs flex items-center justify-between cursor-pointer transition-colors ${
                                isSelected
                                  ? "bg-[#EBF0FC] text-[#1E2B8F] font-bold"
                                  : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                              }`}
                            >
                              <span>{m}</span>
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-[#1E2B8F] flex-shrink-0" />
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>

                {/* 2. Custom Year Dropdown */}
                <div ref={yearDropdownRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMonthOpen(false);
                      setIsYearOpen((prev) => !prev);
                    }}
                    className={`h-8 px-2.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isYearOpen
                        ? "bg-[#EBF0FC] border-[#1E2B8F] text-[#1E2B8F] ring-2 ring-[#1E2B8F]/15"
                        : "bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-800"
                    }`}
                  >
                    <span>{viewYear}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-200 ${
                        isYearOpen ? "rotate-180 text-[#1E2B8F]" : ""
                      }`}
                    />
                  </button>

                  {/* Custom Year Popover Menu */}
                  {isYearOpen && (
                    <div className="absolute right-0 top-full mt-1.5 z-50 w-28 bg-white rounded-xl border border-gray-200/90 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.1)] py-1 overflow-hidden animate-fadeIn">
                      <ul className="max-h-56 overflow-y-auto divide-y-0 focus:outline-none">
                        {availableYears.map((y) => {
                          const isSelected = viewYear === y;
                          return (
                            <li
                              key={y}
                              ref={isSelected ? selectedYearItemRef : null}
                              onClick={() => {
                                setViewYear(y);
                                setIsYearOpen(false);
                              }}
                              className={`px-3 py-1.5 text-xs flex items-center justify-between cursor-pointer transition-colors ${
                                isSelected
                                  ? "bg-[#EBF0FC] text-[#1E2B8F] font-bold"
                                  : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                              }`}
                            >
                              <span>{y}</span>
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-[#1E2B8F] flex-shrink-0" />
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
                title="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Day of Week Headers */}
            <div className="grid grid-cols-7 gap-1 pt-2.5 pb-1 text-center">
              {DAYS_OF_WEEK.map((d) => (
                <div
                  key={d}
                  className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider"
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1 py-1">
              {calendarDays.map((item, idx) => {
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      handleSelectDay(item.year, item.month, item.day)
                    }
                    className={`h-8 w-8 mx-auto rounded-lg text-xs font-medium flex items-center justify-center transition-all cursor-pointer ${
                      item.isSelected
                        ? "bg-[#1E2B8F] text-white font-bold shadow-xs"
                        : item.isToday
                        ? "border border-[#1E2B8F] text-[#1E2B8F] font-semibold hover:bg-blue-50"
                        : item.isCurrentMonth
                        ? "text-gray-700 hover:bg-gray-100"
                        : "text-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {item.day}
                  </button>
                );
              })}
            </div>

            {/* Footer Action Bar */}
            <div className="flex items-center justify-between pt-3 mt-2 border-t border-gray-100 text-xs">
              <button
                type="button"
                onClick={handleClear}
                className="text-gray-500 hover:text-red-500 font-medium transition-colors cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleToday}
                className="text-[#1E2B8F] hover:underline font-bold transition-colors cursor-pointer"
              >
                Today
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
);

DatePickerInput.displayName = "DatePickerInput";
export default DatePickerInput;
