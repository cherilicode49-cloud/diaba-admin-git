import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export const TablePagination: React.FC<TablePaginationProps> = ({
  currentPage,
  totalPages,
  totalRecords,
  pageSize,
  pageSizeOptions = [10, 25, 50, 100],
  onPageChange,
  onPageSizeChange,
}) => {
  if (totalRecords === 0) return null;

  const startRecord = Math.min((currentPage - 1) * pageSize + 1, totalRecords);
  const endRecord = Math.min(currentPage * pageSize, totalRecords);

  // Generate page numbers to display
  const getVisiblePages = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-100 bg-slate-50/40 text-xs text-slate-600">
      {/* Left: Records info & Page size selector */}
      <div className="flex items-center gap-3">
        <span>
          Showing <span className="font-semibold text-slate-800">{startRecord}</span> to{" "}
          <span className="font-semibold text-slate-800">{endRecord}</span> of{" "}
          <span className="font-semibold text-slate-800">{totalRecords}</span> results
        </span>

        <div className="flex items-center gap-1.5 ml-2 pl-3 border-l border-slate-200">
          <span className="text-slate-500">Rows per page:</span>
          <Select
            value={String(pageSize)}
            onValueChange={(val) => onPageSizeChange(Number(val))}
          >
            <SelectTrigger className="h-8 w-16 text-xs bg-white border-slate-200 rounded-lg shadow-2xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white">
              {pageSizeOptions.map((opt) => (
                <SelectItem key={opt} value={String(opt)} className="text-xs">
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Right: Navigation controls */}
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          onClick={() => onPageChange(1)}
          disabled={currentPage <= 1}
          className="h-8 w-8 rounded-lg border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 shadow-2xs"
          title="First page"
        >
          <ChevronsLeft className="w-4 h-4" />
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="h-8 w-8 rounded-lg border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 shadow-2xs"
          title="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        <div className="flex items-center gap-1 mx-1">
          {getVisiblePages().map((page, idx) =>
            typeof page === "number" ? (
              <Button
                key={idx}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                onClick={() => onPageChange(page)}
                className={`h-8 min-w-8 px-2.5 text-xs font-medium rounded-lg transition-all ${
                  currentPage === page
                    ? "bg-slate-900 text-white hover:bg-slate-800 shadow-xs border-transparent"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs"
                }`}
              >
                {page}
              </Button>
            ) : (
              <span key={idx} className="px-1 text-slate-400 select-none">
                {page}
              </span>
            )
          )}
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="h-8 w-8 rounded-lg border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 shadow-2xs"
          title="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage >= totalPages}
          className="h-8 w-8 rounded-lg border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 shadow-2xs"
          title="Last page"
        >
          <ChevronsRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default TablePagination;
