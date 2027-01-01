import React, { useState, useEffect } from "react";
import { User, Lock } from "lucide-react";
import { TextInput } from "@/components/form/TextInput";
import { PasswordInput } from "@/components/form/PasswordInput";
import { FormButton } from "@/components/form/FormButton";
import { CaptchaBox } from "./CaptchaBox";
import { PasswordValidationChecklist } from "./LoginFormValidation";
import { loginSchema } from "../schemas/auth.schema";

interface LoginFormProps {
  userType: string;
  loading: boolean;
  error?: string;
  isVerified?: boolean;
  onSubmit: (formData: {
    email?: string;
    password?: string;
    currentPassword?: string;
    newPassword?: string;
    cnfPassword?: string;
  }) => void;
  onNewRegistration?: () => void;
  onForgotPassword?: () => void;
  submitButtonColor?: string;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  userType,
  loading,
  error: externalError,
  isVerified = false,
  onSubmit,
  onNewRegistration,
  onForgotPassword,
  submitButtonColor,
}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [expectedCaptcha, setExpectedCaptcha] = useState("");
  const [captchaRefreshTrigger, setCaptchaRefreshTrigger] = useState(0);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (externalError) {
      setEmail("");
      setPassword("");
      setCaptchaInput("");
      setCaptchaRefreshTrigger((prev) => prev + 1);
    }
  }, [externalError]);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [cnfPassword, setCnfPassword] = useState("");
  const [isPasswordValid, setIsPasswordValid] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    if (!isVerified) {
      // Validate with Zod schema
      const result = loginSchema.safeParse({
        email,
        password,
        captcha: captchaInput,
      });

      if (!result.success) {
        setValidationError(result.error.errors[0]?.message || "Please fill all required fields");
        setEmail("");
        setPassword("");
        setCaptchaInput("");
        setCaptchaRefreshTrigger((prev) => prev + 1);
        return;
      }

      // Validate captcha code match
      if (captchaInput.trim().toUpperCase() !== expectedCaptcha.trim().toUpperCase()) {
        setValidationError("Invalid captcha code. Please try again.");
        setEmail("");
        setPassword("");
        setCaptchaInput("");
        setCaptchaRefreshTrigger((prev) => prev + 1);
        return;
      }

      setCaptchaInput("");
      setCaptchaRefreshTrigger((prev) => prev + 1);
      onSubmit({ email, password });
    } else {
      if (!currentPassword) {
        setValidationError("Please enter your current password");
        return;
      }
      if (!newPassword || !cnfPassword) {
        setValidationError("Please fill all password fields");
        return;
      }
      if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(newPassword)) {
        setValidationError(
          "Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 digit"
        );
        return;
      }
      if (newPassword !== cnfPassword) {
        setValidationError("New passwords do not match");
        return;
      }
      onSubmit({ currentPassword, newPassword, cnfPassword });
    }
  };

  const displayError = validationError || externalError;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full">
      {displayError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs sm:text-sm animate-shake">
          {displayError}
        </div>
      )}

      {!isVerified ? (
        <>
          {/* Email with Custom Left Icon Input */}
          <TextInput
            id="email"
            name="email"
            type="email"
            icon={User}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (validationError) setValidationError("");
            }}
            placeholder="Email"
            autoComplete="email"
            disabled={loading}
            className="h-12"
          />

          {/* Password with Custom Lock Icon & Eye Visibility Toggle */}
          <PasswordInput
            id="password"
            icon={Lock}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (validationError) setValidationError("");
            }}
            placeholder="Password"
            disabled={loading}
            className="h-12"
          />

          {/* Stylized Captcha Row */}
          <CaptchaBox
            value={captchaInput}
            onChange={(val) => {
              setCaptchaInput(val);
              if (validationError) setValidationError("");
            }}
            onCodeChange={(code) => setExpectedCaptcha(code)}
            refreshTrigger={captchaRefreshTrigger}
            disabled={loading}
          />

          {/* Forgot password link */}
          {onForgotPassword && (
            <div className="flex justify-end pt-0.5 pb-1">
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-xs text-gray-500 hover:text-[#1E2B8F] font-medium transition-colors cursor-pointer select-none"
              >
                Forget password?
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          {/* First-Time / Verified Password Reset */}
          <div className="space-y-3.5 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3.5 py-2.5 rounded-xl text-xs font-medium">
              First-time login: please enter your current password and create a new password.
            </div>
            <PasswordInput
              id="currentPassword"
              icon={Lock}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current Password"
              disabled={loading}
              className="h-12"
            />

            <PasswordInput
              id="newPassword"
              icon={Lock}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New Password"
              disabled={loading}
              className="h-12"
            />

            <PasswordInput
              id="cnfPassword"
              icon={Lock}
              value={cnfPassword}
              onChange={(e) => setCnfPassword(e.target.value)}
              placeholder="Confirm Password"
              disabled={loading}
              className="h-12"
            />

            <PasswordValidationChecklist
              password={newPassword}
              confirmPassword={cnfPassword}
              onValidationChange={setIsPasswordValid}
            />
          </div>
        </>
      )}

      {/* Primary Custom FormButton */}
      <FormButton
        type="submit"
        size="lg"
        loading={loading}
        loadingText={!isVerified ? "Signing In..." : "Changing Password..."}
        className={`w-full ${submitButtonColor || ""}`}
        disabled={loading || (userType === "chatagent" && isVerified && !isPasswordValid)}
      >
        {!isVerified ? "Sign In" : "Change Password"}
      </FormButton>

      {/* Vendor Registration Link */}
      {userType === "vendor" && !isVerified && onNewRegistration && (
        <div className="text-center pt-2">
          <p className="text-xs text-gray-500">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={onNewRegistration}
              className="text-[#1E2B8F] hover:underline font-semibold ml-1 cursor-pointer"
            >
              Register as Vendor
            </button>
          </p>
        </div>
      )}
    </form>
  );
};

export default LoginForm;
