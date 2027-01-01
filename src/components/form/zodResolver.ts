import { FieldValues, Resolver } from "react-hook-form";
import { ZodType } from "zod";

/**
 * Clean, lightweight Zod resolver for react-hook-form without package resolution glitches.
 */
export const zodResolver = <T extends FieldValues>(
  schema: ZodType<any>
): Resolver<T> => {
  return async (values) => {
    const result = await schema.safeParseAsync(values);

    if (result.success) {
      return {
        values: result.data,
        errors: {},
      };
    }

    const errors: Record<string, any> = {};
    for (const issue of result.error.issues) {
      const fieldName = issue.path.join(".") || (issue.path[0] ? String(issue.path[0]) : "root");
      if (!errors[fieldName]) {
        errors[fieldName] = {
          type: issue.code,
          message: issue.message,
        };
      }
    }

    return {
      values: {},
      errors,
    };
  };
};

export default zodResolver;
