import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Tag } from "lucide-react";
import DataTable, { DataTableColumn } from "@/components/table";
import DeleteCell from "@/components/DeleteCell";
import { useTags } from "../hooks/useTags";
import { TagDialog, TagFormData } from "../components/TagDialog";

interface TagsManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const TagsManagement: React.FC<TagsManagementProps> = ({ permissions, userRole }) => {
  const {
    tags,
    tagCount,
    isLoading,
    categories,
    loadTagsData,
    refetch,
    createTag,
    updateTag,
    deleteTagApi,
    isCreating,
    isUpdating,
  } = useTags();

  const [save, setSave] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [productDeletePopup, setProductDeletePopup] = useState(false);
  const [productDeleteId, setProductDeleteId] = useState<any>(null);
  const [selectedTag, setSelectedTag] = useState<any>(null);

  const handleEdit = (item: any) => {
    setIsEditMode(true);
    setSelectedTag({
      tag: item.tag || "",
      category: item.category ? String(item.category) : "",
      id: item.id,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: any) => {
    setProductDeletePopup(true);
    setProductDeleteId(id);
  };

  const handleOpenAdd = () => {
    setIsEditMode(false);
    setSelectedTag(null);
    setIsDialogOpen(true);
  };

  const handleSave = async (data: TagFormData) => {
    try {
      if (isEditMode) {
        await updateTag({
          id: data.id,
          tag: data.tag,
          category: data.category,
        });
      } else {
        await createTag({
          tag: data.tag,
          category: data.category,
        });
      }
      setIsDialogOpen(false);
    } catch {
      // Toast handled by useTags hook
    }
  };

  const columns: DataTableColumn[] = [
    {
      header: "Category",
      key: "category",
      align: "left",
      render: (item: any) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700">
          {item.category_name || item.category || "-"}
        </span>
      ),
    },
    {
      header: "Tag",
      key: "tag",
      align: "left",
      render: (item: any) => (
        <span className="font-semibold text-slate-900">{item.tag || "-"}</span>
      ),
    },
  ];

  const actions = [
    (userRole === "admin" ||
      (userRole === "subadmin" && permissions?.update)) && {
      icon: Edit,
      label: "Edit Tag",
      onClick: (item: any) => handleEdit(item),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
    (userRole === "admin" ||
      (userRole === "subadmin" && permissions?.delete)) && {
      icon: Trash2,
      label: "Delete Tag",
      onClick: (item: any) => handleDelete(item.id),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 rounded-lg transition-colors border border-red-200/80 shadow-2xs",
    },
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <DeleteCell
        item={productDeleteId}
        apiLink={deleteTagApi}
        setSave={setSave}
        save={save}
        open={productDeletePopup}
        setOpen={setProductDeletePopup}
        content="Do you want to delete this tag?"
      />

      {/* ── Single Clean Upper Heading with Action Button ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Product Tags</h1>
            <p className="text-xs text-slate-500 mt-0.5">Manage search and filtering tags for products</p>
          </div>
        </div>

        {permissions?.create && (
          <Button
            onClick={handleOpenAdd}
            className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Tag
          </Button>
        )}
      </div>

      {/* ── Modular Create/Update Dialog ── */}
      <TagDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedTag}
        categories={categories}
        onSubmit={handleSave}
        isSubmitting={isCreating || isUpdating}
      />

      {/* ── Perfectly Aligned Common DataTable with Category Filter ── */}
      <DataTable
        data={tags}
        columns={columns}
        filters={[
          {
            key: "category",
            label: "Category",
            options: categories.map((cat: any) => ({
              label: cat.category || cat.category_french,
              value: String(cat.id),
            })),
            filterFn: (item: any, value: any) => {
              if (!value || value === "all") return true;
              if (String(item.category) === String(value)) return true;
              if (String(item.category_id) === String(value)) return true;
              const matchedCat = categories.find((c: any) => String(c.id) === String(value));
              if (matchedCat) {
                if (
                  item.category_name === matchedCat.category ||
                  item.category_name === matchedCat.category_french ||
                  item.category === matchedCat.category ||
                  item.category === matchedCat.category_french
                ) {
                  return true;
                }
              }
              return false;
            },
          },
        ]}
        searchPlaceholder="Search Tags..."
        searchFields={["tag"]}
        actions={actions}
        onRefresh={() => refetch()}
        loading={isLoading}
        isLoadApi={true}
        itemsPerPage={10}
        onDataLoad={loadTagsData}
        totalRecords={tagCount}
        searchDebounceTime={500}
      />
    </div>
  );
};

export default TagsManagement;
