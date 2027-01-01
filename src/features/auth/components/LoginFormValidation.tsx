import React, { useState, useEffect } from "react";
import { Check, X } from "lucide-react";

interface PasswordValidation {
  hasMinLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecialChar: boolean;
  passwordsMatch: boolean;
}

export const PasswordValidationChecklist: React.FC<{
  password: string;
  confirmPassword: string;
  onValidationChange: (isValid: boolean) => void;
}> = ({ password, confirmPassword, onValidationChange }) => {
  const [validation, setValidation] = useState<PasswordValidation>({
    hasMinLength: false,
    hasUppercase: false,
    hasLowercase: false,
    hasNumber: false,
    hasSpecialChar: false,
    passwordsMatch: false,
  });

  useEffect(() => {
    const newValidation: PasswordValidation = {
      hasMinLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
      passwordsMatch: password !== "" && password === confirmPassword,
    };

    setValidation(newValidation);
    const isAllValid = Object.values(newValidation).every(Boolean);
    onValidationChange(isAllValid);
  }, [password, confirmPassword, onValidationChange]);

  const ValidationItem: React.FC<{ isValid: boolean; text: string }> = ({
    isValid,
    text,
  }) => (
    <div className="flex items-center gap-2 text-xs">
      {isValid ? (
        <Check className="w-3.5 h-3.5 text-green-600 flex-shrink-0" />
      ) : (
        <X className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
      )}
      <span className={isValid ? "text-green-600" : "text-red-500"}>
        {text}
      </span>
    </div>
  );

  return (
    <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
      <h4 className="text-xs font-semibold text-gray-700 mb-2">
        Password Requirements:
      </h4>
      <div className="space-y-1">
        <ValidationItem
          isValid={validation.hasMinLength}
          text="At least 8 characters"
        />
        <ValidationItem
          isValid={validation.hasUppercase}
          text="One uppercase letter (A-Z)"
        />
        <ValidationItem
          isValid={validation.hasLowercase}
          text="One lowercase letter (a-z)"
        />
        <ValidationItem
          isValid={validation.hasNumber}
          text="One number (0-9)"
        />
        <ValidationItem
          isValid={validation.hasSpecialChar}
          text="One special character (!@#$%^&*)"
        />
        <ValidationItem
          isValid={validation.passwordsMatch}
          text="Passwords match"
        />
      </div>
    </div>
  );
};

export default PasswordValidationChecklist;
