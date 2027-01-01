// src/features/products/hooks/useProductExcel.ts
import { useState, useCallback } from "react";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";

export const useProductExcel = () => {
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Export Products to Excel
  const exportProducts = useCallback(
    async (filters: Record<string, any> = {}) => {
      setIsExporting(true);
      try {
        const payload: Record<string, any> = {};

        // Forward active filter parameters if provided
        if (filters.category && filters.category !== "all") {
          payload.category = filters.category;
        }
        if (filters.subcategory && filters.subcategory !== "all") {
          payload.subcategory = filters.subcategory;
        }
        if (filters.status && filters.status !== "all") {
          payload.status = filters.status;
        }
        if (filters.product_verification && filters.product_verification !== "all") {
          payload.product_verification = filters.product_verification;
        }
        if (filters.shipping_via && filters.shipping_via !== "all") {
          payload.shipping_via = filters.shipping_via;
        }
        if (filters.search_key) {
          payload.search_key = filters.search_key;
        }

        const response = await apiClient.post(
          ENDPOINTS.PRODUCTS.EXPORT_LIST,
          payload,
          { responseType: "blob" }
        );

        if (response.data) {
          const blob = new Blob([response.data], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          });
          const downloadUrl = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = downloadUrl;
          const timestamp = new Date().toISOString().slice(0, 10);
          link.setAttribute("download", `products_export_${timestamp}.xlsx`);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(downloadUrl);

          toast({
            title: "Export Successful",
            description: "Product catalog has been downloaded as an Excel file.",
          });
        }
      } catch (error: any) {
        console.error("Export error:", error);
        toast({
          title: "Export Failed",
          description:
            error?.response?.data?.message ||
            error?.message ||
            "Failed to export products. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsExporting(false);
      }
    },
    [toast]
  );

  // 2. Upload Excel File for Validation Preview
  const uploadBulkFile = useCallback(
    async (file: File) => {
      setIsUploading(true);
      try {
        const formData = new FormData();
        formData.append("excel_file", file);

        const response = await apiClient.post(
          ENDPOINTS.PRODUCTS.BULK_UPLOAD,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        return response.data;
      } catch (error: any) {
        console.error("Bulk upload error:", error);
        toast({
          title: "Upload Failed",
          description:
            error?.response?.data?.message ||
            error?.message ||
            "Failed to parse and validate Excel file.",
          variant: "destructive",
        });
        throw error;
      } finally {
        setIsUploading(false);
      }
    },
    [toast]
  );

  // 3. Finalize and Submit Validated Bulk Upload
  const submitBulkImport = useCallback(
    async (link: string) => {
      setIsSubmitting(true);
      try {
        const response = await apiClient.post(
          ENDPOINTS.PRODUCTS.BULK_UPLOAD_SUBMIT,
          { link }
        );

        toast({
          title: "Import Completed",
          description:
            response.data?.message ||
            "Products imported successfully into the directory.",
        });

        return response.data;
      } catch (error: any) {
        console.error("Bulk submit error:", error);
        toast({
          title: "Import Submission Failed",
          description:
            error?.response?.data?.message ||
            error?.message ||
            "Failed to finalize product import.",
          variant: "destructive",
        });
        throw error;
      } finally {
        setIsSubmitting(false);
      }
    },
    [toast]
  );

  return {
    exportProducts,
    uploadBulkFile,
    submitBulkImport,
    isExporting,
    isUploading,
    isSubmitting,
  };
};

export default useProductExcel;
