import React from "react";
import {
  useForm,
  DefaultValues,
  FieldValues,
  Path,
  UseFormReturn,
  Controller,
} from "react-hook-form";
import { zodResolver } from "./zodResolver";
import { ZodType } from "zod";
import { LucideIcon } from "lucide-react";
import FormField from "./FormField";
import TextInput from "./TextInput";
import PasswordInput from "./PasswordInput";
import SelectInput, { SelectOption } from "./SelectInput";
import TextareaInput from "./TextareaInput";
import PhoneInputField from "./PhoneInputField";
import DatePickerInput from "./DatePickerInput";
import FormButton from "./FormButton";

export interface FieldDefinition<T extends FieldValues> {
  name: Path<T>;
  label?: string;
  type?:
    | "text"
    | "email"
    | "password"
    | "number"
    | "date"
    | "tel"
    | "url"
    | "select"
    | "textarea";
  placeholder?: string;
  options?: (SelectOption | string)[];
  icon?: LucideIcon;
  colSpan?: 1 | 2 | 3 | 4 | "full";
  required?: boolean;
  rows?: number;
  hint?: string;
  rightElement?: React.ReactNode;
}

export interface CommonFormProps<T extends FieldValues> {
  schema?: ZodType<any>;
  defaultValues?: DefaultValues<T>;
  fields?: FieldDefinition<T>[];
  onSubmit: (data: T) => void | Promise<void>;
  submitText?: string;
  submitButtonVariant?: "primary" | "secondary" | "outline" | "danger";
  submitButtonColor?: string;
  isLoading?: boolean;
  columns?: 1 | 2 | 3 | 4;
  gap?: string;
  cancelButton?: boolean;
  cancelText?: string;
  onCancel?: () => void;
  children?:
    | React.ReactNode
    | ((methods: UseFormReturn<T>) => React.ReactNode);
  className?: string;
}

export function CommonForm<T extends FieldValues>({
  schema,
  defaultValues,
  fields = [],
  onSubmit,
  submitText = "Submit",
  submitButtonVariant = "primary",
  submitButtonColor,
  isLoading = false,
  columns = 1,
  gap = "gap-5",
  cancelButton = false,
  cancelText = "Cancel",
  onCancel,
  children,
  className = "",
}: CommonFormProps<T>) {
  const methods = useForm<T>({
    resolver: schema ? zodResolver(schema) : undefined,
    defaultValues,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = methods;

  const getColSpanClass = (span?: 1 | 2 | 3 | 4 | "full") => {
    switch (span) {
      case 2:
        return "md:col-span-2";
      case 3:
        return "lg:col-span-3";
      case 4:
        return "xl:col-span-4";
      case "full":
        return "col-span-full";
      default:
        return "col-span-1";
    }
  };

  const getGridColsClass = (cols: number) => {
    switch (cols) {
      case 2:
        return "grid-cols-1 md:grid-cols-2";
      case 3:
        return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
      case 4:
        return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
      default:
        return "grid-cols-1";
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={`space-y-6 ${className}`}>
      {fields.length > 0 && (
        <div className={`grid ${getGridColsClass(columns)} ${gap}`}>
          {fields.map((field) => {
            const error = errors[field.name]?.message as string | undefined;

            return (
              <FormField
                key={String(field.name)}
                label={field.label}
                name={String(field.name)}
                required={field.required}
                error={error}
                hint={field.hint}
                className={getColSpanClass(field.colSpan)}
              >
                {field.type === "select" ? (
                  <Controller
                    control={methods.control}
                    name={field.name}
                    render={({ field: selectField }) => (
                      <SelectInput
                        id={String(field.name)}
                        options={field.options || []}
                        placeholder={field.placeholder}
                        value={selectField.value}
                        onChange={selectField.onChange}
                        onBlur={selectField.onBlur}
                        error={Boolean(error)}
                        disabled={isLoading}
                      />
                    )}
                  />
                ) : field.type === "date" ? (
                  <Controller
                    control={methods.control}
                    name={field.name}
                    render={({ field: dateField }) => (
                      <DatePickerInput
                        id={String(field.name)}
                        placeholder={field.placeholder}
                        value={dateField.value}
                        onChange={dateField.onChange}
                        onBlur={dateField.onBlur}
                        error={Boolean(error)}
                        disabled={isLoading}
                      />
                    )}
                  />
                ) : field.type === "tel" ? (
                  <Controller
                    control={methods.control}
                    name={field.name}
                    render={({ field: phoneField }) => (
                      <PhoneInputField
                        id={String(field.name)}
                        placeholder={field.placeholder}
                        value={phoneField.value}
                        onChange={phoneField.onChange}
                        onBlur={phoneField.onBlur}
                        error={Boolean(error)}
                        disabled={isLoading}
                      />
                    )}
                  />
                ) : field.type === "textarea" ? (
                  <TextareaInput
                    id={String(field.name)}
                    placeholder={field.placeholder}
                    rows={field.rows || 3}
                    error={Boolean(error)}
                    disabled={isLoading}
                    {...register(field.name)}
                  />
                ) : field.type === "password" ? (
                  <PasswordInput
                    id={String(field.name)}
                    placeholder={field.placeholder}
                    icon={field.icon}
                    error={Boolean(error)}
                    disabled={isLoading}
                    {...register(field.name)}
                  />
                ) : (
                  <TextInput
                    id={String(field.name)}
                    type={field.type || "text"}
                    placeholder={field.placeholder}
                    icon={field.icon}
                    rightElement={field.rightElement}
                    error={Boolean(error)}
                    disabled={isLoading}
                    {...register(field.name)}
                  />
                )}
              </FormField>
            );
          })}
        </div>
      )}

      {typeof children === "function" ? children(methods) : children}

      <div className="flex items-center justify-end gap-3 pt-2">
        {cancelButton && (
          <FormButton
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelText}
          </FormButton>
        )}
        <FormButton
          type="submit"
          variant={submitButtonVariant}
          loading={isLoading}
          loadingText={`${submitText}...`}
          className={submitButtonColor}
        >
          {submitText}
        </FormButton>
      </div>
    </form>
  );
}

export default CommonForm;
