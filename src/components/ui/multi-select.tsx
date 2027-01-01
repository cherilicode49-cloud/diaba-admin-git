// import * as React from "react";
// import * as PopoverPrimitive from "@radix-ui/react-popover";
// import { Check, ChevronDown, X, Search } from "lucide-react";
// import { cn } from "@/lib/utils";

// export interface MultiSelectOption {
//   label: string;
//   value: string | number; // ✅ Accept both string and number
// }

// interface MultiSelectProps {
//   options: MultiSelectOption[];
//   value?: (string | number)[];
//   defaultValue?: (string | number)[];
//   onValueChange?: (values: (string | number)[]) => void;
//   placeholder?: string;
//   searchPlaceholder?: string;
//   searchable?: boolean;
//   maxCount?: number;
//   disabled?: boolean;
//   className?: string;
//   selectAllValue?: string | number;
// }

// const MultiSelect = React.forwardRef<HTMLButtonElement, MultiSelectProps>(
//   (
//     {
//       options,
//       value,
//       defaultValue = [],
//       onValueChange,
//       placeholder = "Select options...",
//       searchPlaceholder = "Search...",
//       searchable = true,
//       maxCount = 3,
//       disabled = false,
//       className,
//       selectAllValue,
//     },
//     ref
//   ) => {
//     const [open, setOpen] = React.useState(false);
//     const [search, setSearch] = React.useState("");
//     const [internalValues, setInternalValues] = React.useState<
//       (string | number)[]
//     >(defaultValue);

//     const selectedValues = value ?? internalValues;

//     // ✅ Always compare as strings to avoid "7" !== 7 mismatch
//     const isSelected = (optVal: string | number) =>
//       selectedValues.some((v) => String(v) === String(optVal));

//     const isAllSelected =
//       selectAllValue !== undefined && isSelected(selectAllValue);

//     const handleToggle = (optionValue: string | number) => {
//       const isSelectAll =
//         selectAllValue !== undefined &&
//         String(optionValue) === String(selectAllValue);

//       let newValues: (string | number)[];

//       if (isSelectAll) {
//         newValues = isAllSelected ? [] : [optionValue];
//       } else {
//         // Remove "All" if present, then toggle the clicked option
//         const withoutAll = selectedValues.filter(
//           (v) => String(v) !== String(selectAllValue)
//         );
//         newValues = withoutAll.some((v) => String(v) === String(optionValue))
//           ? withoutAll.filter((v) => String(v) !== String(optionValue))
//           : [...withoutAll, optionValue];
//       }

//       if (!value) setInternalValues(newValues);
//       onValueChange?.(newValues);
//     };

//     const handleRemoveBadge = (
//       e: React.MouseEvent,
//       optionValue: string | number
//     ) => {
//       e.stopPropagation();
//       const newValues = selectedValues.filter(
//         (v) => String(v) !== String(optionValue)
//       );
//       if (!value) setInternalValues(newValues);
//       onValueChange?.(newValues);
//     };

//     const handleClearAll = (e: React.MouseEvent) => {
//       e.stopPropagation();
//       if (!value) setInternalValues([]);
//       onValueChange?.([]);
//     };

//     const filteredOptions = React.useMemo(
//       () =>
//         options?.filter((opt) =>
//           opt.label?.toLowerCase().includes(search.toLowerCase())
//         ) ?? [],
//       [options, search]
//     );

//     // ✅ Resolve label from options using string comparison
//     const getLabelByValue = (val: string | number) =>
//       options?.find((o) => String(o.value) === String(val))?.label ?? String(val);

//     const visibleBadges = selectedValues.slice(0, maxCount);
//     const overflowCount = selectedValues.length - maxCount;

//     return (
//       <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
//         <PopoverPrimitive.Trigger asChild>
//           <button
//             ref={ref}
//             type="button"
//             disabled={disabled}
//             className={cn(
//               "flex min-h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
//               "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
//               "disabled:cursor-not-allowed disabled:opacity-50",
//               open && "ring-2 ring-ring ring-offset-2",
//               className
//             )}
//           >
//             {/* Left: badges or placeholder */}
//             <div className="flex flex-1 flex-wrap gap-1 overflow-hidden">
//               {selectedValues.length === 0 ? (
//                 <span className="text-muted-foreground">{placeholder}</span>
//               ) : (
//                 <>
//                   {visibleBadges.map((val) => (
//                     <span
//                       key={String(val)}
//                       className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
//                     >
//                       {/* ✅ Shows label, not raw id */}
//                       {getLabelByValue(val)}
//                       <span
//                         role="button"
//                         onClick={(e) => handleRemoveBadge(e, val)}
//                         className="cursor-pointer rounded-sm opacity-60 hover:opacity-100"
//                       >
//                         <X className="h-3 w-3" />
//                       </span>
//                     </span>
//                   ))}
//                   {overflowCount > 0 && (
//                     <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
//                       +{overflowCount} more
//                     </span>
//                   )}
//                 </>
//               )}
//             </div>

//             {/* Right: clear + chevron */}
//             <div className="flex items-center gap-1 pl-2 shrink-0">
//               {selectedValues.length > 0 && (
//                 <span
//                   role="button"
//                   onClick={handleClearAll}
//                   className="cursor-pointer opacity-50 hover:opacity-100"
//                 >
//                   <X className="h-4 w-4" />
//                 </span>
//               )}
//               <ChevronDown
//                 className={cn(
//                   "h-4 w-4 opacity-50 transition-transform duration-200",
//                   open && "rotate-180"
//                 )}
//               />
//             </div>
//           </button>
//         </PopoverPrimitive.Trigger>

//         <PopoverPrimitive.Portal>
//           <PopoverPrimitive.Content
//             align="start"
//             sideOffset={4}
//             className={cn(
//               "z-50 w-[var(--radix-popover-trigger-width)] rounded-md border bg-popover text-popover-foreground shadow-md",
//               "data-[state=open]:animate-in data-[state=closed]:animate-out",
//               "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
//               "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
//             )}
//           >
//             {/* Search */}
//             {searchable && (
//               <div className="flex items-center border-b px-3 py-2">
//                 <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
//                 <input
//                   className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
//                   placeholder={searchPlaceholder}
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                   onKeyDown={(e) => e.stopPropagation()}
//                 />
//                 {search && (
//                   <X
//                     className="h-3.5 w-3.5 cursor-pointer opacity-50 hover:opacity-100"
//                     onClick={() => setSearch("")}
//                   />
//                 )}
//               </div>
//             )}

//             {/* Options */}
//             <div className="max-h-60 overflow-y-auto p-1">
//               {filteredOptions.length === 0 ? (
//                 <div className="py-6 text-center text-sm text-muted-foreground">
//                   No results found
//                 </div>
//               ) : (
//                 filteredOptions.map((option) => {
//                   const optVal = option.value;
//                   const selected = isSelected(optVal);
//                   const isDisabled =
//                     isAllSelected &&
//                     String(optVal) !== String(selectAllValue);

//                   return (
//                     <div
//                       key={String(optVal)}
//                       onClick={() => !isDisabled && handleToggle(optVal)}
//                       className={cn(
//                         "relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
//                         isDisabled
//                           ? "cursor-not-allowed opacity-40"
//                           : "cursor-pointer hover:bg-accent hover:text-accent-foreground",
//                         selected && !isDisabled && "bg-accent/50"
//                       )}
//                     >
//                       <div
//                         className={cn(
//                           "mr-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-primary",
//                           selected
//                             ? "bg-primary text-primary-foreground"
//                             : "opacity-50"
//                         )}
//                       >
//                         {selected && <Check className="h-3 w-3" />}
//                       </div>
//                       {option.label}
//                     </div>
//                   );
//                 })
//               )}
//             </div>

//             {/* Footer */}
//             {selectedValues.length > 0 && (
//               <div className="flex items-center justify-between border-t px-3 py-2">
//                 <span className="text-xs text-muted-foreground">
//                   {selectedValues.length} selected
//                 </span>
//                 <button
//                   type="button"
//                   onClick={handleClearAll}
//                   className="text-xs text-muted-foreground hover:text-foreground underline"
//                 >
//                   Clear all
//                 </button>
//               </div>
//             )}
//           </PopoverPrimitive.Content>
//         </PopoverPrimitive.Portal>
//       </PopoverPrimitive.Root>
//     );
//   }
// );

// MultiSelect.displayName = "MultiSelect";
// export { MultiSelect };


import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Check, ChevronDown, X, Search, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MultiSelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

interface MultiSelectProps {
  options: MultiSelectOption[];
  value?: (string | number)[];
  defaultValue?: (string | number)[];
  onValueChange?: (values: (string | number)[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  maxCount?: number;
  disabled?: boolean;
  className?: string;
  selectAllValue?: string | number;
  // ─── New: "Add Record" feature ───
  allowCreate?: boolean;
  createKeyword?: string; // e.g. "Add Tag"
  onCreateOption?: (inputValue: string) => Promise<{ label: string; value: string | number } | void>;
  required?: boolean; // for required validation styling
  error?: string;     // error message from parent
}

const MultiSelect = React.forwardRef<HTMLButtonElement, MultiSelectProps>(
  (
    {
      options,
      value,
      defaultValue = [],
      onValueChange,
      placeholder = "Select options...",
      searchPlaceholder = "Search...",
      searchable = true,
      maxCount = 5,
      disabled = false,
      className,
      selectAllValue,
      allowCreate = false,
      createKeyword = "Add",
      onCreateOption,
      required = false,
      error,
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [internalValues, setInternalValues] = React.useState<(string | number)[]>(defaultValue);
    const [creating, setCreating] = React.useState(false);

    const selectedValues = value ?? internalValues;

    const isSelected = (optVal: string | number) =>
      selectedValues.some((v) => String(v) === String(optVal));

    const isAllSelected =
      selectAllValue !== undefined && isSelected(selectAllValue);

    const handleToggle = (optionValue: string | number) => {
      const isSelectAll =
        selectAllValue !== undefined &&
        String(optionValue) === String(selectAllValue);

      let newValues: (string | number)[];

      if (isSelectAll) {
        newValues = isAllSelected ? [] : [optionValue];
      } else {
        const withoutAll = selectedValues.filter(
          (v) => String(v) !== String(selectAllValue)
        );
        newValues = withoutAll.some((v) => String(v) === String(optionValue))
          ? withoutAll.filter((v) => String(v) !== String(optionValue))
          : [...withoutAll, optionValue];
      }

      if (!value) setInternalValues(newValues);
      onValueChange?.(newValues);
    };

    const handleRemoveBadge = (e: React.MouseEvent, optionValue: string | number) => {
      e.stopPropagation();
      const newValues = selectedValues.filter(
        (v) => String(v) !== String(optionValue)
      );
      if (!value) setInternalValues(newValues);
      onValueChange?.(newValues);
    };

    const handleClearAll = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!value) setInternalValues([]);
      onValueChange?.([]);
    };

    const filteredOptions = React.useMemo(
      () =>
        options?.filter((opt) =>
          opt.label?.toLowerCase().includes(search.toLowerCase())
        ) ?? [],
      [options, search]
    );

    // ─── Show "Add" row when se arch text doesn't exactly match any existing option
    const showCreateOption =
      allowCreate &&
      search.trim().length > 0 &&
      !filteredOptions.some(
        (o) => o.label.toLowerCase() === search.trim().toLowerCase()
      );

    const handleCreate = async () => {
      if (!onCreateOption || creating) return;
      setCreating(true);
      try {
        const newOption = await onCreateOption(search.trim());
        // After creation, auto-select the new item & refresh is handled by parent
        if (newOption) {
          const newValues = [...selectedValues, newOption.value];
          if (!value) setInternalValues(newValues);
          onValueChange?.(newValues);
        }
        setSearch("");
      } finally {
        setCreating(false);
      }
    };

    const getLabelByValue = (val: string | number) =>
      options?.find((o) => String(o.value) === String(val))?.label ?? String(val);

    const visibleBadges = selectedValues.slice(0, maxCount);
    const overflowCount = selectedValues.length - maxCount;

    return (
      <div className="w-full">
        <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
          <PopoverPrimitive.Trigger asChild>
            <button
              ref={ref}
              type="button"
              disabled={disabled}
              className={cn(
                "flex min-h-10 w-full items-center justify-between rounded-md border bg-background px-3 py-2 text-sm ring-offset-background",
                "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                "disabled:cursor-not-allowed disabled:opacity-50",
                open && "ring-2 ring-ring ring-offset-2",
                error ? "border-red-500" : "border-input",
                className
              )}
            >
              <div className="flex flex-1 flex-wrap gap-1 overflow-hidden">
                {selectedValues.length === 0 ? (
                  <span className="text-muted-foreground">
                    {placeholder}
                    {required && <span className="text-red-500 ml-0.5">*</span>}
                  </span>
                ) : (
                  <>
                    {visibleBadges.map((val) => (
                      <span
                        key={String(val)}
                        className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
                      >
                        {getLabelByValue(val)}
                        <span
                          role="button"
                          onClick={(e) => handleRemoveBadge(e, val)}
                          className="cursor-pointer rounded-sm opacity-60 hover:opacity-100"
                        >
                          <X className="h-3 w-3" />
                        </span>
                      </span>
                    ))}
                    {overflowCount > 0 && (
                      <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                        +{overflowCount} more
                      </span>
                    )}
                  </>
                )}
              </div>
              <div className="flex items-center gap-1 pl-2 shrink-0">
                {selectedValues.length > 0 && (
                  <span
                    role="button"
                    onClick={handleClearAll}
                    className="cursor-pointer opacity-50 hover:opacity-100"
                  >
                    <X className="h-4 w-4" />
                  </span>
                )}
                <ChevronDown
                  className={cn(
                    "h-4 w-4 opacity-50 transition-transform duration-200",
                    open && "rotate-180"
                  )}
                />
              </div>
            </button>
          </PopoverPrimitive.Trigger>

          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
              align="start"
              sideOffset={4}
              className={cn(
                "z-50 w-[var(--radix-popover-trigger-width)] rounded-md border bg-popover text-popover-foreground shadow-md",
                "data-[state=open]:animate-in data-[state=closed]:animate-out",
                "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
                "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
              )}
            >
              {/* Search */}
              {searchable && (
                <div className="flex items-center border-b px-3 py-2">
                  <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <input
                    className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    placeholder={searchPlaceholder}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                  {search && (
                    <X
                      className="h-3.5 w-3.5 cursor-pointer opacity-50 hover:opacity-100"
                      onClick={() => setSearch("")}
                    />
                  )}
                </div>
              )}

              {/* Options */}
              <div className="max-h-60 overflow-y-auto p-1">
                {filteredOptions.length === 0 && !showCreateOption ? (
                  <div className="py-6 text-center text-sm text-muted-foreground">
                    No results found
                  </div>
                ) : (
                  filteredOptions.map((option) => {
                    const optVal = option.value;
                    const selected = isSelected(optVal);
                    const isDisabled =
                      (isAllSelected && String(optVal) !== String(selectAllValue)) || option.disabled;

                    return (
                      <div
                        key={String(optVal)}
                        onClick={() => !isDisabled && handleToggle(optVal)}
                        className={cn(
                          "relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none",
                          isDisabled
                            ? "cursor-not-allowed opacity-40"
                            : "cursor-pointer hover:bg-accent hover:text-accent-foreground",
                          selected && !isDisabled && "bg-accent/50"
                        )}
                      >
                        <div
                          className={cn(
                            "mr-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-primary",
                            selected ? "bg-primary text-primary-foreground" : "opacity-50"
                          )}
                        >
                          {selected && <Check className="h-3 w-3" />}
                        </div>
                        {option.label}
                      </div>
                    );
                  })
                )}

                {/* ─── "Add New Record" Row ─── */}
                {showCreateOption && (
                  <div
                    onClick={handleCreate}
                    className={cn(
                      "flex items-center gap-2 rounded-sm px-2 py-1.5 text-sm cursor-pointer",
                      "text-primary hover:bg-accent hover:text-accent-foreground border-t mt-1 pt-2",
                      creating && "opacity-50 cursor-not-allowed pointer-events-none"
                    )}
                  >
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {creating
                        ? "Creating..."
                        : `${createKeyword} "${search.trim()}"`}
                    </span>
                  </div>
                )}
              </div>

              {/* Footer */}
              {selectedValues.length > 0 && (
                <div className="flex items-center justify-between border-t px-3 py-2">
                  <span className="text-xs text-muted-foreground">
                    {selectedValues.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-xs text-muted-foreground hover:text-foreground underline"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>

        {/* Required error message */}
        {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
      </div>
    );
  }
);

MultiSelect.displayName = "MultiSelect";
export { MultiSelect };

