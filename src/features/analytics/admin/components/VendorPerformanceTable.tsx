import React from "react";
import { Star, Award, Store, ChevronRight } from "lucide-react";
import { TopVendorPoint } from "../../types";

interface VendorPerformanceTableProps {
  vendors: TopVendorPoint[];
  onViewAll?: () => void;
}

export const VendorPerformanceTable: React.FC<VendorPerformanceTableProps> = ({
  vendors,
  onViewAll,
}) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">
            Top Performing Vendors
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Highest grossing partner merchants</p>
        </div>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px] tracking-wider">
              <th className="pb-2.5 font-bold">Partner Merchant</th>
              <th className="pb-2.5 font-bold text-center">Catalog</th>
              <th className="pb-2.5 font-bold text-center">Score</th>
              <th className="pb-2.5 font-bold text-right">Volume</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vendors.map((vendor, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3 pr-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 border border-teal-100 flex items-center justify-center font-bold text-xs shrink-0">
                      {vendor.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-semibold text-slate-800 line-clamp-1">
                      {vendor.name}
                    </span>
                  </div>
                </td>
                <td className="py-3 px-2 text-center text-slate-500 font-medium">
                  {vendor.products} items
                </td>
                <td className="py-3 px-2 text-center">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-bold text-[11px] border border-amber-200/60">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    {vendor.rating}
                  </span>
                </td>
                <td className="py-3 pl-2 text-right font-bold text-slate-900">
                  ₣{(vendor.revenue / 1000).toFixed(1)}k
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
