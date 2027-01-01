import React, { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Check, X } from "lucide-react";

export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface SelectInputProps {
  id?: string;
  name?: string;
  value?: string | number;
  defaultValue?: string | number;
  options: (SelectOption | string)[];
  placeholder?: string;
  error?: boolean;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  searchable?: boolean;
  onChange?: (value: any) => void;
  onBlur?: () => void;
}

export const SelectInput = React.forwardRef<HTMLInputElement, SelectInputProps>(
  (
    {
      id,
      name,
      value: controlledValue,
      defaultValue,
      options,
      placeholder = "Select an option",
      error = false,
      disabled = false,
      className = "",
      triggerClassName = "",
      searchable = false,
      onChange,
      onBlur,
    },
    ref
  ) => {
    // Normalize options to object format
    const normalizedOptions: SelectOption[] = useMemo(() => {
      return options.map((opt) =>
        typeof opt === "string" ? { label: opt, value: opt } : opt
      );
    }, [options]);

    // Internal state if uncontrolled
    const [internalValue, setInternalValue] = useState<string | number>(
      controlledValue !== undefined
        ? controlledValue
        : defaultValue !== undefined
        ? defaultValue
        : ""
    );
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const listboxRef = useRef<HTMLUListElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const isControlled = controlledValue !== undefined;
    const selectedValue = isControlled ? controlledValue : internalValue;

    // Find current selected option
    const selectedOption = useMemo(() => {
      return normalizedOptions.find(
        (opt) => String(opt.value) === String(selectedValue)
      );
    }, [normalizedOptions, selectedValue]);

    // Inline input text for searchable mode
    const [inputValue, setInputValue] = useState(selectedOption ? selectedOption.label : "");
    const [isTyping, setIsTyping] = useState(false);

    // Synchronize controlled value changes
    useEffect(() => {
      if (isControlled) {
        setInternalValue(controlledValue ?? "");
      }
    }, [controlledValue, isControlled]);

    // Sync input text when selectedOption changes and user is not actively typing
    useEffect(() => {
      if (!isTyping) {
        setInputValue(selectedOption ? selectedOption.label : "");
      }
    }, [selectedOption, isTyping]);

    // Filtered options based on inline typing
    const filteredOptions = useMemo(() => {
      if (!searchable || !isTyping || !inputValue.trim()) return normalizedOptions;
      const query = inputValue.toLowerCase().trim();
      return normalizedOptions.filter((opt) =>
        opt.label.toLowerCase().includes(query)
      );
    }, [normalizedOptions, inputValue, searchable, isTyping]);

    // Close on click outside: revert input value to selected option if no new choice made
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent | TouchEvent) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(event.target as Node)
        ) {
          if (isOpen) {
            setIsOpen(false);
            setIsTyping(false);
            setInputValue(selectedOption ? selectedOption.label : "");
            if (onBlur) onBlur();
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
    }, [isOpen, selectedOption, onBlur]);

    // Handle selection
    const handleSelect = (option: SelectOption) => {
      if (option.disabled || disabled) return;

      if (!isControlled) {
        setInternalValue(option.value);
      }

      if (onChange) {
        onChange(option.value);
      }

      setInputValue(option.label);
      setIsTyping(false);
      setIsOpen(false);
      if (onBlur) onBlur();
    };

    // Keyboard navigation
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (!isOpen) return;

        if (e.key === "Escape") {
          e.preventDefault();
          setIsOpen(false);
          setIsTyping(false);
          setInputValue(selectedOption ? selectedOption.label : "");
          if (onBlur) onBlur();
        } else if (e.key === "Tab") {
          setIsOpen(false);
          setIsTyping(false);
          setInputValue(selectedOption ? selectedOption.label : "");
          if (onBlur) onBlur();
        }
      };

      if (isOpen) {
        window.addEventListener("keydown", handleKeyDown);
      }
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
      };
    }, [isOpen, selectedOption, onBlur]);

    return (
      <div
        ref={containerRef}
        className={`relative w-full select-none ${isOpen ? "z-40" : "z-auto"} ${className}`}
      >
        {/* Hidden input for ref forwarding & standard form submissions */}
        <input
          type="hidden"
          ref={ref}
          id={id}
          name={name}
          value={selectedValue ?? ""}
          disabled={disabled}
        />

        {/* ── Trigger: Inline Searchable Input OR Button ── */}
        {searchable ? (
          <div
            className={`w-full ${triggerClassName || "h-11 px-3.5 rounded-xl text-sm"} bg-white border flex items-center justify-between transition-all duration-150 outline-none shadow-[0_1px_3px_rgba(0,0,0,0.03)] ${
              isOpen
                ? "border-blue-600 ring-2 ring-blue-500/15 shadow-sm"
                : error
                ? "border-red-500 focus:border-red-500"
                : "border-slate-200 hover:border-slate-300"
            } ${
              disabled
                ? "bg-gray-50 text-gray-400 cursor-not-allowed border-gray-200 opacity-70"
                : ""
            }`}
          >
            <input
              ref={inputRef}
              type="text"
              disabled={disabled}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setIsTyping(true);
                if (!isOpen) setIsOpen(true);
              }}
              onFocus={() => {
                if (!disabled) {
                  // Blank the input when focused so user can immediately type fresh search
                  setInputValue("");
                  setIsTyping(true);
                  setIsOpen(true);
                }
              }}
              onClick={() => {
                if (!disabled) {
                  // Also blank on click if already focused or reopening
                  setInputValue("");
                  setIsTyping(true);
                  if (!isOpen) setIsOpen(true);
                }
              }}
              placeholder={selectedOption ? selectedOption.label : placeholder}
              className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-gray-800 font-medium placeholder:text-gray-400 cursor-text pr-1"
            />

            <div className="flex items-center gap-1 shrink-0 ml-1">
              {selectedValue && !disabled && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect({ label: "", value: "" });
                    setInputValue("");
                  }}
                  className="p-0.5 text-gray-400 hover:text-gray-600 rounded transition-colors cursor-pointer"
                  title="Clear selection"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                tabIndex={-1}
                disabled={disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!disabled) {
                    if (isOpen) {
                      setIsOpen(false);
                      setIsTyping(false);
                      setInputValue(selectedOption ? selectedOption.label : "");
                    } else {
                      setInputValue("");
                      setIsTyping(true);
                      setIsOpen(true);
                      inputRef.current?.focus();
                    }
                  }
                }}
                className="p-0.5 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-[#1E2B8F]" : ""
                  }`}
                />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (!disabled) setIsOpen((prev) => !prev);
            }}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            className={`w-full ${triggerClassName || "h-11 px-3.5 rounded-xl text-sm"} bg-white border text-left flex items-center justify-between transition-all duration-150 outline-none shadow-[0_1px_3px_rgba(0,0,0,0.03)] cursor-pointer ${
              isOpen
                ? "border-blue-600 ring-2 ring-blue-500/15 shadow-sm"
                : error
                ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                : "border-slate-200 hover:border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15"
            } ${
              disabled
                ? "bg-gray-50 text-gray-400 cursor-not-allowed border-gray-200 opacity-70"
                : ""
            }`}
          >
            <span
              className={`truncate block ${
                selectedOption ? "text-gray-800 font-medium" : "text-gray-400"
              }`}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>

            <ChevronDown
              className={`w-4 h-4 text-gray-400 flex-shrink-0 ml-2 transition-transform duration-200 ${
                isOpen ? "rotate-180 text-[#1E2B8F]" : ""
              }`}
            />
          </button>
        )}

        {/* ── Custom Dropdown Popover Menu (Direct Options List) ── */}
        {isOpen && (
          <div className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white rounded-xl border border-gray-200/90 shadow-[0_10px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)] overflow-hidden animate-fadeIn">
            <ul
              ref={listboxRef}
              role="listbox"
              tabIndex={-1}
              className="max-h-60 overflow-y-auto divide-y-0 divide-gray-50 focus:outline-none py-1"
            >
              {filteredOptions.length === 0 ? (
                <li className="px-3.5 py-3 text-xs text-gray-400 text-center">
                  {isTyping && inputValue
                    ? `No options matching "${inputValue}"`
                    : "No options available"}
                </li>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected =
                    String(opt.value) === String(selectedValue);

                  return (
                    <li
                      key={String(opt.value)}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(opt)}
                      className={`px-3.5 py-2.5 text-xs sm:text-sm cursor-pointer flex items-center justify-between transition-colors ${
                        opt.disabled
                          ? "opacity-40 cursor-not-allowed bg-gray-50"
                          : isSelected
                          ? "bg-[#EBF0FC] text-[#1E2B8F] font-semibold"
                          : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-[#1E2B8F] flex-shrink-0 ml-2" />
                      )}
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>
    );
  }
);

SelectInput.displayName = "SelectInput";
export default SelectInput;
