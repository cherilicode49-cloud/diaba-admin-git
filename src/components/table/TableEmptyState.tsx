import React from "react";
import { Inbox, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TableEmptyStateProps {
  isSearching?: boolean;
  onClearSearch?: () => void;
  message?: string;
}

export const TableEmptyState: React.FC<TableEmptyStateProps> = ({
  isSearching = false,
  onClearSearch,
  message,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-slate-100/80 flex items-center justify-center text-slate-400 mb-4 shadow-inner">
        {isSearching ? (
          <SearchX className="w-7 h-7 text-slate-400" />
        ) : (
          <Inbox className="w-7 h-7 text-slate-400" />
        )}
      </div>

      <h3 className="text-base font-semibold text-slate-800">
        {isSearching ? "No matching records found" : message || "No data available"}
      </h3>

      <p className="text-xs text-slate-500 mt-1 max-w-sm">
        {isSearching
          ? "Try adjusting your search terms or filters to find what you are looking for."
          : "There are currently no items in this list."}
      </p>

      {isSearching && onClearSearch && (
        <Button
          variant="outline"
          size="sm"
          onClick={onClearSearch}
          className="mt-4 text-xs font-medium rounded-lg border-slate-200 hover:bg-slate-50 shadow-2xs"
        >
          Clear Search
        </Button>
      )}
    </div>
  );
};

export default TableEmptyState;
