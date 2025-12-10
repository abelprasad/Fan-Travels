"use client";

import { useState } from "react";
import { createPost, uploadPostPhoto, fetchMyStats } from "../../lib/api";

interface PostCreateProps {
  siteId: number;
  onPostCreated?: () => void;
}

export default function PostCreate({ siteId, onPostCreated }: PostCreateProps) {
  const [caption, setCaption] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Filter for images only
    const imageFiles = files.filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length === 0) {
      setError("Please select valid image files");
      return;
    }

    setSelectedFiles(imageFiles);
    setError("");

    // Create previews
    const newPreviews = imageFiles.map((file) => URL.createObjectURL(file));
    setPreviews(newPreviews);
  };

  const handleRemoveFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    const newPreviews = previews.filter((_, i) => i !== index);

    // Revoke old preview URL
    URL.revokeObjectURL(previews[index]);

    setSelectedFiles(newFiles);
    setPreviews(newPreviews);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() && selectedFiles.length === 0) {
      setError("Please add a caption or photo");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      // Create the post first
      const result = await createPost({
        site_id: siteId,
        caption: caption.trim() || null,
        photos: selectedFiles.length,
      });

      // Upload photos if any
      if (selectedFiles.length > 0) {
        await Promise.all(
          selectedFiles.map((file) => uploadPostPhoto(result.post_id, file))
        );
      }

      // Clear form
      setCaption("");
      setSelectedFiles([]);
      previews.forEach((url) => URL.revokeObjectURL(url));
      setPreviews([]);

      // Notify parent
      if (onPostCreated) {
        onPostCreated();
      }
      try {
        const freshStats = await fetchMyStats();
        window.dispatchEvent(
          new CustomEvent("gamification:updated", {
            detail: freshStats,
          })
        );
      } catch (err) {
        console.error("Failed to refresh gamification stats", err);
        // not critical – post still succeeded
      }


    } catch (err) {
      console.error("Failed to create post:", err);
      setError("Failed to create post. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
      <form onSubmit={handleSubmit}>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Share your experience..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
          disabled={submitting}
        />

        {previews.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {previews.map((preview, index) => (
              <div key={index} className="relative group">
                <img
                  src={preview}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveFile(index)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  disabled={submitting}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="mt-2 text-sm text-red-600">{error}</div>
        )}

        <div className="mt-3 flex items-center justify-between">
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
              disabled={submitting}
            />
            <span className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
              📷 Add Photos
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || (!caption.trim() && selectedFiles.length === 0)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? "Posting..." : "Post"}
          </button>
        </div>
      </form>
    </div>
  );
}
