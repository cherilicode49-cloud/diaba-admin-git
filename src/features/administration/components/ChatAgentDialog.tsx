import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, TextInput, PasswordInput } from "@/components/form";
import { Headphones, Sparkles, Loader2 } from "lucide-react";
import CustomPhoneInput from "@/components/ui/PhoneInput";
import { ChatAgent, ChatAgentFormData } from "../types";

interface ChatAgentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  agent?: ChatAgent | null;
  onSubmit: (formData: ChatAgentFormData, isEdit: boolean) => Promise<boolean>;
  loading?: boolean;
}

export const ChatAgentDialog: React.FC<ChatAgentDialogProps> = ({
  open,
  onOpenChange,
  agent,
  onSubmit,
  loading = false,
}) => {
  const isEdit = Boolean(agent?.id);
  const [validationError, setValidationError] = useState("");

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ChatAgentFormData>({
    defaultValues: {
      name: "",
      email: "",
      mobileNumber: "",
      password: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (agent) {
        reset({
          id: agent.id,
          name: agent.name || "",
          email: agent.email || "",
          mobileNumber: agent.mobileNumber || "",
          password: "",
        });
      } else {
        reset({
          name: "",
          email: "",
          mobileNumber: "",
          password: "",
        });
      }
      setValidationError("");
    }
  }, [agent, open, reset]);

  const generatePassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
    let pwd = "";
    for (let i = 0; i < 10; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setValue("password", pwd);
  };

  const onFormSubmit = async (data: ChatAgentFormData) => {
    if (!isEdit && (!data.password || data.password.length < 6)) {
      setValidationError("Password must be at least 6 characters long.");
      return;
    }

    setValidationError("");
    const success = await onSubmit(data, isEdit);
    if (success) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-xl rounded-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <DialogTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <span>{isEdit ? "Edit Chat Support Agent" : "Register Support Agent"}</span>
          </DialogTitle>
        </DialogHeader>

        {validationError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl">
            {validationError}
          </div>
        )}

        <form className="space-y-4 pt-2" onSubmit={handleSubmit(onFormSubmit)}>
          {/* Full Name */}
          <FormField label="Agent Full Name" required error={errors.name?.message}>
            <TextInput
              {...register("name", { required: "Agent name is required" })}
              placeholder="e.g. Sarah Connor"
              error={Boolean(errors.name)}
            />
          </FormField>

          {/* Email Address */}
          <FormField
            label="Agent Email"
            required
            hint={isEdit ? "Email cannot be modified after registration." : undefined}
            error={errors.email?.message}
          >
            <TextInput
              type="email"
              disabled={isEdit}
              {...register("email", { required: "Agent email is required" })}
              placeholder="support.agent@diaba.com"
              error={Boolean(errors.email)}
            />
          </FormField>

          {/* Phone Number */}
          <FormField
            label="Mobile Contact"
            required
            error={errors.mobileNumber?.message}
          >
            <Controller
              name="mobileNumber"
              control={control}
              rules={{ required: "Mobile number is required" }}
              render={({ field }) => (
                <CustomPhoneInput
                  value={field.value}
                  onChange={(val) => field.onChange(val)}
                  placeholder="Enter mobile number"
                />
              )}
            />
          </FormField>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 select-none block">
                {isEdit ? "New Password (leave blank to keep existing)" : "Agent Password"}{" "}
                {!isEdit && <span className="text-red-500 font-bold">*</span>}
              </label>
              {!isEdit && (
                <button
                  type="button"
                  onClick={generatePassword}
                  className="text-xs text-orange-600 hover:text-orange-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate
                </button>
              )}
            </div>
            <PasswordInput
              {...register("password")}
              placeholder={isEdit ? "••••••••" : "Min. 6 characters"}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => onOpenChange(false)}
              className="h-10 px-5 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="h-10 px-6 bg-orange-600 hover:bg-orange-700 text-white font-medium rounded-xl shadow-xs transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : isEdit ? (
                "Update Agent"
              ) : (
                "Register Agent"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
