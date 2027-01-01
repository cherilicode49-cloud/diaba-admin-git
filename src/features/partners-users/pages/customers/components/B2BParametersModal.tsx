import React from "react";
import { Store, X, Award, Star, AlertCircle, TrendingUp } from "lucide-react";
import { CustomerAnalytics, formatAmount } from "./types";

interface B2BParametersModalProps {
  isOpen: boolean;
  onClose: () => void;
  analytics: CustomerAnalytics | null;
}

export const B2BParametersModal: React.FC<B2BParametersModalProps> = ({
  isOpen,
  onClose,
  analytics,
}) => {
  if (!isOpen || !analytics) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-8 py-5 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Store className="w-5 h-5 text-teal-600" />
            B2B Wholesale Parameters &amp; Calculations
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-500"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-8 space-y-6">
          {/* Segment */}
          <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
            <h3 className="text-base font-semibold text-blue-900 mb-3 flex items-center gap-2">
              <Award className="w-4 h-4" /> Business Segment — {analytics.calculations.segment.result}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-blue-800 font-medium mb-1">Current Spend (XOF equivalent)</p>
                <p className="text-blue-700 font-bold">XOF {formatAmount(analytics.calculations.segment.currentValue)}</p>
              </div>
              <div>
                <p className="text-sm text-blue-800 font-medium mb-1">Segment Criteria</p>
                {Object.entries(analytics.calculations.segment.criteria).map(([seg, crit]: any) => (
                  <p key={seg} className={`text-sm ${analytics.segment === seg ? "font-bold text-blue-900" : "text-blue-700"}`}>
                    <span className="font-medium">{seg}:</span> {crit}
                  </p>
                ))}
              </div>
            </div>
          </div>
          {/* Loyalty */}
          <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100">
            <h3 className="text-base font-semibold text-emerald-900 mb-3 flex items-center gap-2">
              <Star className="w-4 h-4" /> Loyalty Score — {analytics.calculations.loyaltyScore.result}/100
            </h3>
            <p className="text-sm text-emerald-700 mb-2 font-mono">{analytics.calculations.loyaltyScore.formula}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(analytics.calculations.loyaltyScore.breakdown).map(([k, v]: any) => (
                <div key={k} className="bg-white rounded-lg p-3 text-center">
                  <p className="text-emerald-900 font-bold text-lg">{v}</p>
                  <p className="text-xs text-emerald-700">{k}</p>
                </div>
              ))}
            </div>
          </div>
          {/* Risk */}
          <div className="bg-orange-50 rounded-xl p-5 border border-orange-100">
            <h3 className="text-base font-semibold text-orange-900 mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> Risk Level — {analytics.calculations.riskLevel.result}
            </h3>
            {Object.entries(analytics.calculations.riskLevel.criteria).map(([level, crit]: any) => (
              <p key={level} className={`text-sm ${analytics.riskLevel === level ? "font-bold text-orange-900" : "text-orange-700"}`}>
                <span className="font-medium">{level}:</span> {crit}
              </p>
            ))}
          </div>
          {/* CLV */}
          <div className="bg-purple-50 rounded-xl p-5 border border-purple-100">
            <h3 className="text-base font-semibold text-purple-900 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Customer Lifetime Value — XOF {formatAmount(analytics.calculations.customerLifetimeValue.result)}
            </h3>
            <p className="text-sm text-purple-700 font-mono mb-2">{analytics.calculations.customerLifetimeValue.formula}</p>
            <p className="text-sm text-purple-700">{analytics.calculations.customerLifetimeValue.calculation}</p>
            <p className="text-xs text-purple-500 mt-2 italic">{analytics.calculations.customerLifetimeValue.note}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
