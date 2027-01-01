// src/features/products/components/form/AttributesIdentifiersCard.tsx
import React, { useState, useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { ProductFormData } from "../../types";
import { FormField, TextInput } from "@/components/form";
import { Palette, Plus, Tag as TagIcon, Loader2 } from "lucide-react";
import { MultiSelect } from "@/components/ui/multi-select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";

interface AttributesIdentifiersCardProps {
  form: UseFormReturn<ProductFormData>;
  tags: any[];
  categories: any[];
  refetchTags?: () => Promise<any> | void;
}

export const AttributesIdentifiersCard: React.FC<AttributesIdentifiersCardProps> = ({
  form,
  tags,
  categories,
  refetchTags,
}) => {
  const { register, watch, setValue } = form;
  const { toast } = useToast();

  const [isTagDialogOpen, setIsTagDialogOpen] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [tagDialogCategory, setTagDialogCategory] = useState<string>("");
  const [isCreatingTag, setIsCreatingTag] = useState(false);

  const selectedCategory = watch("category");
  const rawFormTags = watch("tag");

  // Keep dialog category default in sync with current product category
  useEffect(() => {
    if (selectedCategory && !tagDialogCategory) {
      setTagDialogCategory(String(selectedCategory));
    }
  }, [selectedCategory, tagDialogCategory]);

  // Normalize selected tags to string array for MultiSelect
  const normalizedSelectedTags = React.useMemo(() => {
    if (Array.isArray(rawFormTags)) {
      return rawFormTags.map((t: any) =>
        typeof t === "object" && t?.id ? String(t.id) : String(t)
      );
    }
    if (typeof rawFormTags === "string" && rawFormTags.trim()) {
      try {
        const parsed = JSON.parse(rawFormTags);
        if (Array.isArray(parsed)) {
          return parsed.map((t: any) =>
            typeof t === "object" && t?.id ? String(t.id) : String(t)
          );
        }
      } catch {
        return rawFormTags
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }
    return [];
  }, [rawFormTags]);

  // Options for MultiSelect
  const tagOptions = React.useMemo(() => {
    return (tags || []).map((t: any) => ({
      label: t.tag || t.name || t.tag_name || `Tag #${t.id}`,
      value: String(t.id),
    }));
  }, [tags]);

  const handleTagsChange = (newValues: (string | number)[]) => {
    setValue("tag", newValues as any[], { shouldDirty: true });
  };

  const handleCreateTagDirectly = async () => {
    if (!newTagName.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a tag name.",
        variant: "destructive",
      });
      return;
    }
    if (!tagDialogCategory) {
      toast({
        title: "Validation Error",
        description: "Please select a category for the tag.",
        variant: "destructive",
      });
      return;
    }

    setIsCreatingTag(true);
    try {
      const res = await apiClient.post(ENDPOINTS.PRODUCTS.TAG_CREATE, {
        tag: newTagName.trim(),
        category: tagDialogCategory,
      });

      if (res?.status === 200 || res?.status === 201) {
        toast({
          title: "Tag Added",
          description: `Tag "${newTagName.trim()}" created successfully.`,
        });

        // Trigger refetch so the new tag is in lookups
        if (refetchTags) {
          const updated = await refetchTags();
          const list = updated?.data || [];
          const createdTag = list.find(
            (t: any) =>
              (t.tag || t.name || "").toLowerCase() ===
              newTagName.trim().toLowerCase()
          );
          if (createdTag) {
            setValue(
              "tag",
              [...normalizedSelectedTags, String(createdTag.id)],
              { shouldDirty: true }
            );
          } else if (res.data?.data?.id) {
            setValue(
              "tag",
              [...normalizedSelectedTags, String(res.data.data.id)],
              { shouldDirty: true }
            );
          }
        } else if (res.data?.data?.id) {
          setValue(
            "tag",
            [...normalizedSelectedTags, String(res.data.data.id)],
            { shouldDirty: true }
          );
        }

        setIsTagDialogOpen(false);
        setNewTagName("");
      } else {
        toast({
          title: "Failed",
          description: res.data?.message || "Failed to create tag.",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description:
          err.response?.data?.message || err.message || "Failed to create tag.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingTag(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
        <div className="w-7 h-7 rounded-lg bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
          <Palette className="w-3.5 h-3.5" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Attributes, Tags & Codes
          </h2>
          <p className="text-[11px] text-slate-500">
            Search tags, physical attributes, and external identifiers
          </p>
        </div>
      </div>

      <div className="space-y-3.5">
        {/* ── Search & Discovery Tags Section with Direct Add Button ── */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-slate-700">
              Tags <span className="text-red-500">*</span>
            </Label>
            <span className="text-[11px] text-slate-400 font-medium">
              {normalizedSelectedTags.length} selected
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <MultiSelect
                options={tagOptions}
                value={normalizedSelectedTags}
                onValueChange={handleTagsChange}
                placeholder="Select tags..."
                searchable
                className="w-full bg-slate-50/60 border-slate-200 text-slate-800 text-xs rounded-xl focus:border-orange-500"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => setIsTagDialogOpen(true)}
              className="shrink-0 h-10 w-10 p-0 rounded-xl border border-orange-500 bg-[#f97316] hover:bg-[#ea580c] text-white shadow-xs transition-colors flex items-center justify-center cursor-pointer"
              title="Add New Tag"
            >
              <Plus className="h-5 w-5 text-white" />
            </Button>
          </div>
        </div>

        {/* ── Material & Color ── */}
        <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-100">
          <FormField label="Material / Texture">
            <TextInput
              {...register("material")}
              placeholder="e.g. Aluminum, Memory Foam"
            />
          </FormField>

          <FormField label="Primary Color">
            <TextInput
              {...register("color")}
              placeholder="e.g. Matte Black, Rose Gold"
            />
          </FormField>
        </div>

        {/* ── External Reference & Creator Code ── */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <FormField label="External Ref Code (refpro)">
            <TextInput
              {...register("refpro")}
              placeholder="e.g. REF-WH-1000XM4"
            />
          </FormField>

          <FormField label="Creator Tag (reuser)">
            <TextInput
              {...register("reuser")}
              placeholder="e.g. USER-102"
            />
          </FormField>
        </div>
      </div>

      {/* ── Add Tag Dialog ── */}
      <Dialog open={isTagDialogOpen} onOpenChange={setIsTagDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-white text-slate-900 border border-slate-200 rounded-2xl shadow-xl p-6">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl font-bold text-slate-900">
              Add Tag
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Tag Name Input */}
            <div className="space-y-1.5">
              <Label htmlFor="new-tag-name" className="text-sm font-medium text-slate-800">
                Tag Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="new-tag-name"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                className="w-full bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl h-10 focus-visible:ring-1 focus-visible:ring-orange-500"
                placeholder="Enter Tag Name"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleCreateTagDirectly();
                  }
                }}
              />
            </div>

            {/* Category Select */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-800">
                Category <span className="text-red-500">*</span>
              </Label>
              <Select
                value={tagDialogCategory}
                onValueChange={setTagDialogCategory}
              >
                <SelectTrigger className="w-full bg-white border-slate-200 text-slate-900 rounded-xl h-10">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="bg-white max-h-56">
                  {(categories || [])
                    .slice()
                    .sort((a, b) =>
                      (a.category || a.name || "").localeCompare(
                        b.category || b.name || ""
                      )
                    )
                    .map((cat: any) => (
                      <SelectItem key={cat.id} value={String(cat.id)}>
                        {cat.category || cat.name || cat.category_french || `Category #${cat.id}`}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="mt-6 flex justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsTagDialogOpen(false)}
              className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl h-10 px-5"
              disabled={isCreatingTag}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleCreateTagDirectly}
              className="bg-[#f97316] text-white hover:bg-[#ea580c] border-none rounded-xl h-10 px-5 font-medium shadow-xs"
              disabled={isCreatingTag}
            >
              {isCreatingTag ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Tag"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
