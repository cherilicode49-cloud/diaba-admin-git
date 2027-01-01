import React from "react";
import { LucideIcon } from "lucide-react";

export interface RoleOption {
  value: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

interface RoleSelectorCardProps {
  roles: RoleOption[];
  selectedRole: string;
  onSelectRole: (role: string) => void;
  disabled?: boolean;
}

export const RoleSelectorCard: React.FC<RoleSelectorCardProps> = ({
  roles,
  selectedRole,
  onSelectRole,
  disabled = false,
}) => {
  return (
    <div className="mb-6">
      <label className="text-sm font-medium text-gray-700 mb-3 block">
        Login as:
      </label>
      <div className="grid grid-cols-1 gap-3">
        {roles.map((type) => {
          const IconComponent = type.icon;
          const isSelected = selectedRole === type.value;
          return (
            <div key={type.value} className="flex items-center">
              <input
                type="radio"
                id={type.value}
                name="userType"
                value={type.value}
                checked={isSelected}
                onChange={(e) => onSelectRole(e.target.value)}
                disabled={disabled}
                className="sr-only"
              />
              <label
                htmlFor={type.value}
                className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all w-full ${
                  isSelected
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    isSelected ? "border-blue-500 bg-blue-500" : "border-gray-300"
                  }`}
                >
                  {isSelected && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>
                <IconComponent className={`w-5 h-5 ${type.color}`} />
                <span className="font-medium text-gray-700">{type.label}</span>
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RoleSelectorCard;
