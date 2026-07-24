import { useState } from 'react';
import { ImagePlus, X, Loader2 } from 'lucide-react';
import { uploadCourseThumbnail } from '../api/uploads';

export default function ThumbnailUploadField({ thumbnailUrl, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const result = await uploadCourseThumbnail(file);
      onChange({ thumbnailKey: result.key, thumbnailUrl: result.url });
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const clearThumbnail = () => onChange({ thumbnailKey: '', thumbnailUrl: '' });

  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-neutral-700">
        Course Thumbnail (optional)
      </label>
      {thumbnailUrl ? (
        <div className="relative h-32 w-full max-w-xs overflow-hidden rounded-xl border-2 border-neutral-900">
          <img src={thumbnailUrl} alt="Course thumbnail preview" className="h-full w-full object-cover" />
          <button
            type="button"
            onClick={clearThumbnail}
            className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-neutral-900 bg-white text-neutral-900 transition hover:bg-neutral-900 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label className="flex h-32 w-full max-w-xs cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-neutral-900 bg-amber-50 text-neutral-900 transition hover:bg-amber-100">
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <ImagePlus className="h-6 w-6" />
          )}
          <span className="text-xs font-bold">{uploading ? 'Uploading...' : 'Upload image'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFile}
            disabled={uploading}
          />
        </label>
      )}
      {error && <p className="mt-1 text-xs font-semibold text-orange-600">{error}</p>}
    </div>
  );
}
