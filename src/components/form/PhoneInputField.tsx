import React, { useState, useRef, useEffect, useMemo } from "react";
import { Search, ChevronDown, Check, X, AlertCircle } from "lucide-react";
import { Country } from "country-state-city";
import { getCountryPhoneRule } from "./phoneRules";
import "react-phone-input-2/lib/style.css";

export interface CountryInfo {
  name: string;
  isoCode: string; // Lowercase ISO 2-letter
  phonecode: string; // e.g. "91", "221", "1", "33"
}

export interface PhoneInputFieldProps {
  id?: string;
  name?: string;
  value?: string;
  defaultCountry?: string; // e.g. "in", "sn", "us"
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  errorMessage?: string;
  className?: string;
  onChange?: (fullPhoneNumber: string, countryData?: CountryInfo) => void;
  onBlur?: () => void;
}

// Popular countries placed at top for fast access
const POPULAR_ISO_CODES = ["in", "sn", "us", "gb", "ca", "ae", "cn", "fr", "de", "sa"];

export const PhoneInputField = React.forwardRef<
  HTMLInputElement,
  PhoneInputFieldProps
>(
  (
    {
      id,
      name = "phone_number",
      value = "",
      defaultCountry = "in",
      placeholder,
      disabled = false,
      error = false,
      errorMessage,
      className = "",
      onChange,
      onBlur,
    },
    ref
  ) => {
    // 1. Build and cache normalized countries list
    const allCountries: CountryInfo[] = useMemo(() => {
      const raw = Country.getAllCountries();
      const map = new Map<string, CountryInfo>();

      for (const c of raw) {
        if (!c.phonecode) continue;
        const code = c.phonecode.replace(/[^0-9]/g, "");
        const iso = c.isoCode.toLowerCase();
        if (code && !map.has(iso)) {
          map.set(iso, {
            name: c.name,
            isoCode: iso,
            phonecode: code,
          });
        }
      }

      const list = Array.from(map.values());
      list.sort((a, b) => a.name.localeCompare(b.name));
      return list;
    }, []);

    // 2. Initial selected country
    const defaultCountryObj = useMemo(() => {
      const found = allCountries.find(
        (c) => c.isoCode === defaultCountry.toLowerCase()
      );
      return found || allCountries.find((c) => c.isoCode === "in") || allCountries[0];
    }, [allCountries, defaultCountry]);

    const [selectedCountry, setSelectedCountry] = useState<CountryInfo>(defaultCountryObj);
    const [phoneNumber, setPhoneNumber] = useState<string>("");
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>("");

    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const phoneInputRef = useRef<HTMLInputElement>(null);

    // Current country rules (e.g., Senegal: 9, India: 10)
    const phoneRule = useMemo(() => {
      return getCountryPhoneRule(selectedCountry.isoCode);
    }, [selectedCountry.isoCode]);

    // Dynamic placeholder with exact number of zeros based on rule.max
    const dynamicPlaceholder = useMemo(() => {
      if (placeholder) return placeholder;
      const count = phoneRule.max;
      if (count === 10) return "00000 00000";
      if (count === 9) return "00 000 00 00";
      if (count === 8) return "0000 0000";
      return "0".repeat(count);
    }, [placeholder, phoneRule.max]);

    // 3. Parse incoming external value (e.g., "+919876543210")
    useEffect(() => {
      if (!value) {
        setPhoneNumber("");
        return;
      }

      const cleaned = value.replace(/[^0-9+]/g, "");
      if (cleaned.startsWith("+")) {
        const digitsOnly = cleaned.slice(1);
        const matched = allCountries
          .filter((c) => digitsOnly.startsWith(c.phonecode))
          .sort((a, b) => b.phonecode.length - a.phonecode.length)[0];

        if (matched) {
          setSelectedCountry(matched);
          const matchedRule = getCountryPhoneRule(matched.isoCode);
          setPhoneNumber(digitsOnly.slice(matched.phonecode.length).slice(0, matchedRule.max));
          return;
        }
      }

      setPhoneNumber(cleaned.replace(/\D/g, "").slice(0, phoneRule.max));
    }, [value, allCountries]);

    // 4. Outside click listener
    useEffect(() => {
      const handleClickOutside = (e: MouseEvent | TouchEvent) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(e.target as Node)
        ) {
          if (isOpen) {
            setIsOpen(false);
            setSearchQuery("");
            if (onBlur) onBlur();
          }
        }
      };

      if (isOpen) {
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("touchstart", handleClickOutside);
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("touchstart", handleClickOutside);
      };
    }, [isOpen, onBlur]);

    // 5. Handle phone digits input change with STRICT max digit limit
    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Strip any non-digits
      const rawDigits = e.target.value.replace(/\D/g, "");

      // STRICTLY prevent typing more than country's allowed max length
      // e.g. Senegal: max 9, India: max 10
      const truncated = rawDigits.slice(0, phoneRule.max);
      setPhoneNumber(truncated);

      if (onChange) {
        const full = truncated ? `+${selectedCountry.phonecode}${truncated}` : "";
        onChange(full, selectedCountry);
      }
    };

    // 6. Handle country selection
    const handleSelectCountry = (country: CountryInfo) => {
      setSelectedCountry(country);
      setIsOpen(false);
      setSearchQuery("");

      const newRule = getCountryPhoneRule(country.isoCode);
      // If current digits exceed new country's max, truncate them immediately
      const truncated = phoneNumber.slice(0, newRule.max);
      setPhoneNumber(truncated);

      if (onChange) {
        const full = truncated ? `+${country.phonecode}${truncated}` : "";
        onChange(full, country);
      }

      setTimeout(() => phoneInputRef.current?.focus(), 50);
    };

    // 7. Filter countries by search query
    const filteredCountries = useMemo(() => {
      if (!searchQuery.trim()) {
        return allCountries;
      }
      const q = searchQuery.toLowerCase().trim();
      return allCountries.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phonecode.includes(q.replace("+", "")) ||
          c.isoCode.includes(q)
      );
    }, [allCountries, searchQuery]);

    // 8. Live In-progress Typing Error & Progress
    const isTyping = phoneNumber.length > 0;
    const isTooShort = isTyping && phoneNumber.length < phoneRule.min;
    const isComplete = isTyping && phoneNumber.length >= phoneRule.min;

    const liveValidationError = isTooShort
      ? `${selectedCountry.name} mobile numbers require ${
          phoneRule.min === phoneRule.max
            ? `${phoneRule.min} digits`
            : `${phoneRule.min} to ${phoneRule.max} digits`
        } (${phoneNumber.length}/${phoneRule.min})`
      : errorMessage || "";

    const hasError = error || isTooShort;

    return (
      <div
        ref={containerRef}
        className={`relative w-full react-tel-input select-none ${
          isOpen ? "z-40" : "z-auto"
        } ${className}`}
      >
        {/* Hidden Input for Form Submission / Ref Forwarding */}
        <input
          type="hidden"
          ref={ref}
          id={id}
          name={name}
          value={
            phoneNumber ? `+${selectedCountry.phonecode}${phoneNumber}` : ""
          }
        />

        {/* Master Input Box */}
        <div
          className={`w-full h-11 px-2.5 rounded-xl bg-white border flex items-center shadow-[0_1px_3px_rgba(0,0,0,0.03)] transition-all duration-150 ${
            isOpen
              ? "border-orange-500 ring-2 ring-orange-500/15"
              : hasError
              ? "border-red-500 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100"
              : isComplete
              ? "border-emerald-500 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100"
              : "border-slate-200/90 hover:border-slate-300 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-500/15"
          } ${
            disabled
              ? "bg-gray-50 text-gray-400 cursor-not-allowed border-gray-200 opacity-70"
              : ""
          }`}
        >
          {/* Country Flag & Dial Code Trigger Button */}
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (!disabled) setIsOpen((prev) => !prev);
            }}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-100/80 transition-colors cursor-pointer outline-none focus:bg-gray-100"
            title={`${selectedCountry.name} (+${selectedCountry.phonecode}) - requires ${phoneRule.min} digits`}
          >
            {/* Flag Image Sprite */}
            <span
              className={`flag ${selectedCountry.isoCode} flex-shrink-0 shadow-2xs rounded-xs`}
            />

            {/* Dial Code Display */}
            <span className="text-sm font-semibold text-gray-800 tracking-tight">
              +{selectedCountry.phonecode}
            </span>

            {/* Chevron Icon */}
            <ChevronDown
              className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-200 ${
                isOpen ? "rotate-180 text-[#1E2B8F]" : ""
              }`}
            />
          </button>

          {/* Clean Vertical Divider */}
          <div className="h-5 w-[1px] bg-gray-200 mx-2 flex-shrink-0" />

          {/* Phone Number Input with Strict MaxLength */}
          <input
            ref={phoneInputRef}
            type="tel"
            inputMode="numeric"
            disabled={disabled}
            maxLength={phoneRule.max}
            value={phoneNumber}
            onChange={handlePhoneChange}
            onBlur={onBlur}
            placeholder={dynamicPlaceholder}
            className="flex-1 h-full bg-transparent text-sm text-gray-800 placeholder:text-gray-400 outline-none border-none tracking-normal font-sans"
          />

          {/* Live Digit Counter Badge */}
          {isTyping && (
            <div className="flex items-center gap-1.5 pr-1 flex-shrink-0">
              <span
                className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                  isComplete
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-red-50 text-red-600 border border-red-200"
                }`}
              >
                {phoneNumber.length} / {phoneRule.max}
              </span>
            </div>
          )}
        </div>

        {/* Live Validation Error Message When Writing */}
        {liveValidationError && (
          <div className="flex items-center gap-1.5 text-xs text-red-500 font-medium mt-1 animate-fadeIn">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-red-500" />
            <span>{liveValidationError}</span>
          </div>
        )}

        {/* Custom Dropdown Menu with Clean Search (No Emojis) */}
        {isOpen && (
          <div className="absolute left-0 top-full mt-1.5 z-50 w-80 max-w-[95vw] bg-white rounded-2xl border border-gray-200/90 shadow-[0_12px_30px_rgba(0,0,0,0.12)] overflow-hidden animate-fadeIn">
            {/* Search Bar Header */}
            <div className="p-3 pb-2 border-b border-gray-100">
              <div className="relative w-full flex items-center">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search country or code..."
                  className="w-full h-9 pl-9 pr-8 text-xs bg-gray-50 border border-gray-200 rounded-lg outline-none focus:bg-white focus:border-[#1E2B8F] focus:ring-1 focus:ring-[#1E2B8F]/20 text-gray-800 placeholder:text-gray-400 transition-all font-sans"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 p-1 text-gray-400 hover:text-gray-600 rounded-md cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Country List Header */}
            <div className="px-3.5 py-1.5 text-[11px] font-bold text-gray-500 uppercase tracking-wider bg-gray-50/70 border-b border-gray-100 flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#1E2B8F]" />
              <span>
                {searchQuery ? `Results (${filteredCountries.length})` : "International"}
              </span>
            </div>

            {/* Scrollable Countries List */}
            <ul className="max-h-60 overflow-y-auto divide-y-0 py-1 focus:outline-none">
              {filteredCountries.length === 0 ? (
                <li className="px-4 py-6 text-center text-xs text-gray-400">
                  No country matched your search
                </li>
              ) : (
                filteredCountries.map((c) => {
                  const isSelected = selectedCountry.isoCode === c.isoCode;
                  const cRule = getCountryPhoneRule(c.isoCode);

                  return (
                    <li
                      key={c.isoCode}
                      onClick={() => handleSelectCountry(c)}
                      className={`px-3.5 py-2 text-sm flex items-center justify-between cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[#EBF0FC] text-[#1E2B8F] font-semibold"
                          : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      <div className="flex items-center gap-3 truncate mr-2">
                        {/* CSS Flag Sprite */}
                        <span
                          className={`flag ${c.isoCode} flex-shrink-0 shadow-2xs rounded-xs`}
                        />
                        <span className="truncate text-xs sm:text-sm font-medium">
                          {c.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs text-gray-400 font-semibold">
                          +{c.phonecode}
                        </span>
                        <span className="text-[10px] text-gray-400 px-1 py-0.5 rounded-sm bg-gray-100">
                          {cRule.min}d
                        </span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#1E2B8F] flex-shrink-0" />
                        )}
                      </div>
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

PhoneInputField.displayName = "PhoneInputField";
export default PhoneInputField;
