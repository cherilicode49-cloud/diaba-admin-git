import React, { useState, useEffect } from "react";
import { RotateCw } from "lucide-react";
import { TextInput } from "@/components/form/TextInput";

interface CaptchaBoxProps {
  value: string;
  onChange: (val: string) => void;
  onCodeChange?: (code: string) => void;
  disabled?: boolean;
  refreshTrigger?: number;
}

const CHARACTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const generateRandomCaptcha = (length: number = 6): string => {
  let result = "";
  for (let i = 0; i < length; i++) {
    result += CHARACTERS.charAt(Math.floor(Math.random() * CHARACTERS.length));
  }
  return result;
};

export const CaptchaBox: React.FC<CaptchaBoxProps> = ({
  value,
  onChange,
  onCodeChange,
  disabled = false,
  refreshTrigger = 0,
}) => {
  const [captchaCode, setCaptchaCode] = useState<string>("");
  const [isRotating, setIsRotating] = useState<boolean>(false);

  const refreshCaptcha = () => {
    setIsRotating(true);
    const newCode = generateRandomCaptcha(6);
    setCaptchaCode(newCode);
    if (onCodeChange) {
      onCodeChange(newCode);
    }
    setTimeout(() => setIsRotating(false), 350);
  };

  useEffect(() => {
    refreshCaptcha();
  }, [refreshTrigger]);

  return (
    <div className="flex items-center gap-3 w-full">
      {/* Captcha Text Input */}
      <div className="flex-1">
        <TextInput
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter Captcha"
          disabled={disabled}
          maxLength={6}
          className="h-12 text-sm font-medium"
        />
      </div>

      {/* Refresh Icon Button */}
      <button
        type="button"
        onClick={refreshCaptcha}
        disabled={disabled}
        title="Refresh Captcha"
        className="h-12 w-12 flex-shrink-0 flex items-center justify-center rounded-xl bg-white border border-gray-200/90 text-gray-500 hover:text-[#1E2B8F] hover:bg-blue-50/50 hover:border-blue-200 transition-all shadow-[0_2px_8px_rgba(0,0,0,0.03)] cursor-pointer disabled:opacity-50"
      >
        <RotateCw
          className={`w-4 h-4 transition-transform duration-300 ${
            isRotating ? "rotate-180 text-[#1E2B8F]" : ""
          }`}
        />
      </button>

      {/* Stylized Captcha Display Box */}
      <div className="h-12 px-4 flex-shrink-0 min-w-[125px] rounded-xl bg-[#EAF0FC] border border-[#CCD8F7] flex items-center justify-center select-none relative overflow-hidden shadow-[0_2px_8px_rgba(30,43,143,0.06)]">
        {/* Subtle decorative security grid background lines */}
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#1e2b8f_1px,transparent_1px)] [background-size:6px_6px]" />

        {/* Captcha Code Text */}
        <span
          className="relative font-mono text-[1.125rem] font-bold text-[#1E2B8F] tracking-widest italic select-none"
          style={{
            textShadow: "1px 1px 0px rgba(30, 43, 143, 0.15)",
            letterSpacing: "0.2em",
          }}
        >
          {captchaCode}
        </span>
      </div>
    </div>
  );
};

export default CaptchaBox;
