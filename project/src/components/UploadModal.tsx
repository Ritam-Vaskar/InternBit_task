import { useState } from 'react';
import { Upload, X, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { uploadImage, validateImageAspectRatio } from '../utils/storage';

interface UploadModalProps {
  onClose: () => void;
  onImagesUploaded: (imageUrls: string[]) => void;
}

export default function UploadModal({ onClose, onImagesUploaded }: UploadModalProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const files = Array.from(e.target.files || []);

    if (files.length < 3) {
      setError('Please select at least 3 images');
      return;
    }

    if (files.length > 10) {
      setError('Maximum 10 images allowed');
      return;
    }

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        setError('All files must be images');
        return;
      }

      const isSquare = await validateImageAspectRatio(file);
      if (!isSquare) {
        setError(`Image "${file.name}" must be square (1:1 aspect ratio)`);
        return;
      }
    }

    setSelectedFiles(files);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    setError('');

    try {
      const uploadPromises = selectedFiles.map((file) => uploadImage(file));
      const imageUrls = await Promise.all(uploadPromises);
      onImagesUploaded(imageUrls);
      onClose();
    } catch (err: any) {
      const msg = err instanceof Error ? err.message : 'Failed to upload images. Please try again.';
      setError(msg);
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center mr-4">
            <ImageIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Upload Custom Images
            </h2>
            <p className="text-sm text-gray-600">Square images (1:1 ratio) only</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
              disabled={uploading}
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center"
            >
              <Upload className="w-12 h-12 text-gray-400 mb-2" />
              <p className="text-gray-600 font-medium">
                Click to upload images
              </p>
              <p className="text-sm text-gray-500 mt-1">
                3-10 square images required
              </p>
            </label>
          </div>

          {selectedFiles.length > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-800 font-medium">
                {selectedFiles.length} images selected
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedFiles.map((file, index) => (
                  <span
                    key={index}
                    className="text-xs bg-white px-2 py-1 rounded border border-green-300 text-gray-700"
                  >
                    {file.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
              <AlertCircle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              disabled={uploading}
            >
              Cancel
            </button>
            <button
              onClick={handleUpload}
              disabled={selectedFiles.length === 0 || uploading}
              className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 text-white py-3 rounded-lg font-semibold hover:from-green-600 hover:to-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {uploading ? 'Uploading...' : 'Upload & Start'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
