import React, { useState, useEffect } from "react";
import {
  Image as ImageIcon,
  Edit3,
  X,
  Upload,
  Trash2,
  Eye,
} from "lucide-react";
import { IMAGE } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import * as Action from "@/store/action/introbanner";
import { bindActionCreators } from "redux";
import { useDispatch } from "react-redux";

interface IntroImage {
  id?: number;
  image_url: string;
  image_file?: File | null;
  is_active: boolean;
}

interface IntroImageManagerProps {
  customTrigger?: (openPopup: () => void, currentImage: IntroImage) => React.ReactNode;
}

const IntroImageManager: React.FC<IntroImageManagerProps> = ({ customTrigger }) => {
  const { toast } = useToast();
  const dispatch = useDispatch();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [save, setSave] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { intro_banner_update, intro_banner_data } = bindActionCreators(
    Action,
    dispatch
  );
  const [currentImage, setCurrentImage] = useState<IntroImage>({
    image_url: "",
    image_file: null,
    is_active: true,
  });
  const [tempImage, setTempImage] = useState<IntroImage>({
    image_url: "",
    image_file: null,
    is_active: true,
  });
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    fetchIntroImage();
  }, []);

  useEffect(() => {
    if (isPopupOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isPopupOpen]);

  // Fetch current intro image
  const fetchIntroImage = async () => {
    try {
      const response = await intro_banner_data();
      if (response.status === 200) {
        const imageData: IntroImage = {
          id: response?.data?.data?.id,
          image_url: IMAGE + response?.data?.data?.banner,
          image_file: null,
          is_active: response?.data.is_active,
        };
        setCurrentImage(imageData);
        setTempImage(imageData);
        setPreviewUrl(IMAGE + response?.data?.data?.banner);
      }
    } catch (error) {
      console.error("Error fetching intro image:", error);
    }
  };
  // Handle file selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid File",
          description: "Please select an image file",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Image size should be less than 2MB",
          variant: "destructive",
        });
        return;
      }

      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setTempImage({
        ...tempImage,
        image_file: file,
      });
    }
  };

  // Handle drag and drop
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setTempImage({
        ...tempImage,
        image_file: file,
      });
    }
  };

  // Remove image
  const handleRemoveImage = () => {
    setPreviewUrl("");
    setTempImage({
      ...tempImage,
      image_file: null,
      image_url: "",
    });
  };

  // Update intro image
  const updateIntroImage = async () => {
    if (!tempImage.image_file && !tempImage.image_url) {
      toast({
        title: "No Image Selected",
        description: "Please select an image before saving",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();

      if (tempImage.image_file) {
        formData.append("banner", tempImage.image_file);
      }

      if (currentImage.id) {
        formData.append("id", currentImage.id.toString());
      }

      const response = await intro_banner_update(formData);

      //   const result = await response.json();

      if (response.status === 200) {
        // setCurrentImage({
        //   ...tempImage,
        //   image_url: result.data?.image_url || previewUrl,
        // });
        setIsPopupOpen(false);
        toast({
          title: "Success",
          description: "Introduction image updated successfully!",
        });

        // Refresh data
        fetchIntroImage();
      } else {
        throw new Error(response.message || "Failed to update image");
      }
    } catch (error) {
      console.error("Error updating intro image:", error);
      toast({
        title: "Error",
        description: "Failed to update image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const closePopup = () => {
    setIsPopupOpen(false);
    setTempImage(currentImage);
    setPreviewUrl(currentImage.image_url);
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closePopup();
    }
  };

  const hasChanges = tempImage.image_file !== null;

  return (
    <>
      {/* Header Display - Compact or Custom Trigger */}
      {customTrigger ? (
        customTrigger(() => setIsPopupOpen(true), currentImage)
      ) : (
        <div
          className="flex items-center space-x-2 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg px-3 py-2 cursor-pointer hover:from-purple-100 hover:to-pink-100 transition-all border border-purple-200 shadow-sm"
          onClick={() => setIsPopupOpen(true)}
        >
          <ImageIcon className="h-4 w-4 text-purple-600" />
          <div className="flex items-center space-x-2 text-sm">
            <span className="font-medium text-gray-700">
              {currentImage.image_url ? "Intro Image Set" : "No Intro Image"}
            </span>
          </div>
          <Edit3 className="h-3 w-3 text-gray-500" />
        </div>
      )}

      {/* Popup Modal */}
      {isPopupOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4"
          onClick={handleOverlayClick}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-pink-50">
              <div>
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                  <ImageIcon className="h-6 w-6 text-purple-600 mr-2" />
                  Introduction Screen Image
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Manage the image shown after splash screen
                </p>
              </div>
              <button
                onClick={closePopup}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Info Banner */}
              <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded-r-lg">
                <div className="flex items-start">
                  <ImageIcon className="h-5 w-5 text-purple-600 mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      Introduction Image Guidelines
                    </p>
                    <ul className="text-xs text-gray-600 mt-2 space-y-1 list-disc list-inside">
                      <li>Recommended size: 1080x1920px (9:16 aspect ratio)</li>
                      <li>Maximum file size: 2MB</li>
                      <li>Supported formats: JPG, PNG, WebP</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Current Image Preview */}
              {previewUrl ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700">
                      {hasChanges ? "New Image Preview" : "Current Image"}
                    </label>
                    <button
                      onClick={handleRemoveImage}
                      className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Remove
                    </button>
                  </div>
                  <div className="relative w-full aspect-[9/16] max-h-[500px] bg-gray-100 rounded-xl overflow-hidden border-2 border-gray-200">
                    <img
                      src={previewUrl}
                      alt="Introduction preview"
                      className="w-full h-full object-contain"
                    />
                    {hasChanges && (
                      <div className="absolute top-3 right-3">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-semibold shadow-lg">
                          New
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Upload Area */
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-gray-700">
                    Upload Introduction Image
                  </label>
                  <div
                    className={`relative border-2 border-dashed rounded-xl p-8 transition-all ${isDragging
                      ? "border-purple-500 bg-purple-50"
                      : "border-gray-300 hover:border-gray-400"
                      }`}
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <input
                      type="file"
                      id="intro-image-input"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="intro-image-input"
                      className="flex flex-col items-center justify-center cursor-pointer"
                    >
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mb-4">
                        <Upload className="h-8 w-8 text-purple-600" />
                      </div>
                      <p className="text-base font-semibold text-gray-700 mb-2">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-sm text-gray-500">
                        PNG, JPG or WebP (max. 2MB)
                      </p>
                    </label>
                  </div>
                </div>
              )}

              {/* Change Image Button (when image exists) */}
              {previewUrl && (
                <div className="flex justify-center">
                  <label
                    htmlFor="intro-image-change"
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-purple-600 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Change Image
                  </label>
                  <input
                    type="file"
                    id="intro-image-change"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex space-x-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
              <button
                onClick={closePopup}
                className="flex-1 px-5 py-2.5 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                onClick={updateIntroImage}
                disabled={isLoading || (!hasChanges && !tempImage.image_url)}
                className="flex-1 px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin h-4 w-4 mr-2"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Saving...
                  </span>
                ) : (
                  <>
                    <ImageIcon className="inline h-4 w-4 mr-2" />
                    Save Image
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default IntroImageManager;
