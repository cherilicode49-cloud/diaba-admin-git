import React from "react";
import { LucideIcon } from "lucide-react";

export interface RolePillOption {
  value: string;
  label: string;
  icon: LucideIcon;
}

interface RoleSelectorPillProps {
  roles: RolePillOption[];
  selectedRole: string;
  onSelectRole: (role: string) => void;
  disabled?: boolean;
}

export const RoleSelectorPill: React.FC<RoleSelectorPillProps> = ({
  roles,
  selectedRole,
  onSelectRole,
  disabled = false,
}) => {
  return (
    <div className="flex p-1.5 bg-[#EEF2FC]/90 backdrop-blur-sm rounded-2xl border border-[#D5E1FA] gap-1.5 w-full select-none shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
      {roles.map((role) => {
        const IconComponent = role.icon;
        const isSelected = selectedRole === role.value;

        return (
          <button
            key={role.value}
            type="button"
            onClick={() => onSelectRole(role.value)}
            disabled={disabled}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-[0.8125rem] font-semibold transition-all duration-200 cursor-pointer ${
              isSelected
                ? "bg-white text-[#1E2B8F] shadow-[0_2px_8px_rgba(30,43,143,0.1)] border border-blue-100"
                : "text-gray-500 hover:text-gray-800 hover:bg-white/40"
            } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
          >
            <IconComponent
              className={`w-4 h-4 transition-colors ${
                isSelected ? "text-[#1E2B8F]" : "text-gray-400"
              }`}
            />
            <span className="truncate">{role.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default RoleSelectorPill;
