import React, { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Upload, Trash2 } from 'lucide-react';
import { IMAGE } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";

const ImageUploadBox = ({
  index,
  type,
  imageData, // can be string (URL) or File
  handleImageChange,
  onImageRemove,
  required,
  disabled
}) => {
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast(); // Initialize toast hook

  // Convert File or string to previewable URL
  useEffect(() => {
    if (!imageData) {
      setPreview(null);
      return;
    }

    if (typeof imageData === 'string') {
      setPreview(IMAGE + imageData);
    } else if (imageData instanceof File) {
      const objectUrl = URL.createObjectURL(imageData);
      setPreview(objectUrl);

      // Revoke the object URL on cleanup
      return () => URL.revokeObjectURL(objectUrl);
    }
  }, [imageData]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    if (file) {
      // Calculate file size in MB (file.size is in bytes)
      const fileSizeInMB = file.size / (1024 * 1024);
      
      // Validate file size - must be 1MB or less
      if (fileSizeInMB > 1) {
        toast({
          title: "File Too Large",
          description: `Image size must be less than 1MB. Selected file is ${fileSizeInMB.toFixed(2)}MB.`,
          variant: "destructive",
        });
        
        // Clear the file input so same file can be reselected
        if (inputRef.current) {
          inputRef.current.value = '';
        }
        
        return; // Don't proceed with upload
      }
      
      // File size is valid, proceed with upload
      handleImageChange(e, type); // updates parent state with File
    }
  };

  const handleDelete = () => {
    onImageRemove(type); // Parent sets image to null
    setPreview(null);

    // Clear file input so same file can be reselected
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center relative">
      <Input
        id={`image-${index}`}
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onChange}
        // required={required}
        disabled={disabled}
      />

      <label htmlFor={`image-${index}`} className="cursor-pointer">
        <div className="flex flex-col items-center">
          {preview ? (
            <>
              <img
                src={preview}
                alt="Preview"
                className="w-32 h-32 object-contain rounded mb-2"
              />
              <span className="text-sm text-gray-500">Change Image</span>
            </>
          ) : (
            <>
              <Upload className="w-8 h-8 text-gray-400 mb-2" />
              <span className="text-sm text-gray-500">Upload Image</span>
            </>
          )}
        </div>
      </label>

      {preview && !disabled && (
        <button
          type="button"
          onClick={handleDelete}
          className="absolute top-2 right-2 bg-white rounded-full p-1 shadow"
          title="Remove image"
        >
          <Trash2 className="w-4 h-4 text-red-500" />
        </button>
      )}
    </div>
  );
};

export default ImageUploadBox;
