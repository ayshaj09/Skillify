import { useState } from 'react';
import { Upload, FileText, X, Loader2 } from 'lucide-react';
import { uploadLessonPdf } from '../api/uploads';

export default function LessonPdfField({ pdfKey, pdfUrl, pdfFileName, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const result = await uploadLessonPdf(file);
      onChange({ pdfKey: result.key, pdfUrl: '', pdfFileName: result.fileName });
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const clearUpload = () => onChange({ pdfKey: '', pdfFileName: '' });

  if (pdfKey) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-lg border-2 border-neutral-900 bg-emerald-100 px-3 py-1.5 text-sm">
        <span className="flex min-w-0 items-center gap-1.5 font-semibold text-emerald-900">
          <FileText className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{pdfFileName || 'Uploaded PDF'}</span>
        </span>
        <button
          type="button"
          onClick={clearUpload}
          className="shrink-0 text-emerald-800 hover:text-emerald-950"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <input
          value={pdfUrl}
          onChange={(e) => onChange({ pdfUrl: e.target.value })}
          placeholder="PDF URL (optional)"
          className="flex-1 rounded-lg border-2 border-neutral-900 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
        />
        <label className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border-2 border-dashed border-neutral-900 bg-amber-50 px-3 py-1.5 text-xs font-bold text-neutral-900 transition hover:bg-amber-100">
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          {uploading ? 'Uploading...' : 'Upload PDF'}
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleFile}
            disabled={uploading}
          />
        </label>
      </div>
      {error && <p className="mt-1 text-xs font-semibold text-orange-600">{error}</p>}
    </div>
  );
}
