import React from "react";
import { X } from "lucide-react";
import { NewPaymentForm } from "./types";

interface AddPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  newPayment: NewPaymentForm;
  setNewPayment: React.Dispatch<React.SetStateAction<NewPaymentForm>>;
}

export const AddPaymentModal: React.FC<AddPaymentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  submitting,
  newPayment,
  setNewPayment,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xl w-full max-w-md mx-auto">
        <form onSubmit={onSubmit}>
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
            <h4 className="text-sm font-bold text-slate-900">
              Add Payment Entry
            </h4>
            <button
              type="button"
              onClick={onClose}
              className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-4">
            {/* Currency — fixed XOF, shown as read-only */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Currency
              </label>
              <div className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 flex items-center space-x-2">
                <span className="font-bold text-slate-700 text-xs">XOF</span>
                <span className="text-[10px] text-slate-400">
                  (Fixed — CFA Franc)
                </span>
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Amount (XOF) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. 5000.00"
                required
                value={newPayment.amount}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^\d*\.?\d*$/.test(value)) {
                    setNewPayment((p) => ({
                      ...p,
                      amount: e.target.value,
                    }));
                  }
                }}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="Payment note or description..."
                required
                value={newPayment.description}
                onChange={(e) =>
                  setNewPayment((p) => ({
                    ...p,
                    description: e.target.value,
                  }))
                }
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
              />
            </div>

            <div className="flex space-x-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors disabled:opacity-60 shadow-xs"
              >
                {submitting ? "Saving..." : "Add Entry"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
