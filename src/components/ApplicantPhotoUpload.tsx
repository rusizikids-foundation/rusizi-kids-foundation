import React, { useRef, useState } from 'react';
import { Camera, CheckCircle2, Trash2, Upload, User } from 'lucide-react';

interface ApplicantPhotoUploadProps {
  value?: string;
  onChange: (compressedDataUrl: string) => void;
  label?: string;
  helperText?: string;
}

const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Compress uploaded image in browser: max 500px width, 0.75 JPEG quality
function compressApplicantPhoto(file: File): Promise<{ dataUrl: string; width: number; height: number; sizeKb: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      if (!src) {
        reject(new Error('Could not read selected file.'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const origW = img.naturalWidth || img.width;
        const origH = img.naturalHeight || img.height;
        if (!origW || !origH) {
          reject(new Error('Invalid image dimensions.'));
          return;
        }

        const MAX_WIDTH = 500;
        let targetW = origW;
        let targetH = origH;
        if (origW > MAX_WIDTH) {
          targetW = MAX_WIDTH;
          targetH = Math.max(1, Math.round((origH * MAX_WIDTH) / origW));
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }

        // Fill clean background so transparent PNG/WebP encodes nicely as JPEG
        ctx.fillStyle = '#1D120D';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
        const approxBytes = Math.round((dataUrl.length * 3) / 4);
        resolve({
          dataUrl,
          width: targetW,
          height: targetH,
          sizeKb: Math.max(1, Math.round(approxBytes / 1024)),
        });
      };
      img.onerror = () => reject(new Error('Could not load the selected image.'));
      img.src = src;
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export const ApplicantPhotoUpload: React.FC<ApplicantPhotoUploadProps> = ({
  value,
  onChange,
  label = 'Upload Photo of Child / Applicant',
  helperText = 'Optional portrait photo (JPG, PNG, or WebP). Automatically optimized for fast upload.',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ width: number; height: number; sizeKb: number } | null>(null);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setError('Please choose a JPG, PNG, or WebP image.');
      e.target.value = '';
      return;
    }

    setError(null);
    setIsCompressing(true);
    try {
      const result = await compressApplicantPhoto(file);
      setMeta({ width: result.width, height: result.height, sizeKb: result.sizeKb });
      onChange(result.dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setIsCompressing(false);
      e.target.value = '';
    }
  };

  const handleRemove = () => {
    setMeta(null);
    setError(null);
    onChange('');
  };

  return (
    <div className="rounded-xl border border-[#D9A62E]/30 bg-[#120B08] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#F9F5F0]">
            {label}
          </label>
          <p className="text-[11px] text-[#A89585] mt-0.5">{helperText}</p>
        </div>
        {value && (
          <button
            type="button"
            onClick={handleRemove}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-300 hover:text-red-200 px-2.5 py-1 rounded-lg border border-red-500/30 bg-red-950/30 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            <span>Remove</span>
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        {/* Instant Preview Frame */}
        <div className="w-24 h-24 rounded-xl border-2 border-dashed border-[#D9A62E]/45 bg-[#1D120D] flex items-center justify-center overflow-hidden shrink-0">
          {value ? (
            <img
              src={value}
              alt="Applicant preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-[#A89585] p-2 text-center">
              <User className="w-7 h-7 text-[#D9A62E]/60 mb-1" />
              <span className="text-[10px]">No Photo</span>
            </div>
          )}
        </div>

        {/* Upload Action Area */}
        <div className="flex-1 w-full space-y-2 text-center sm:text-left">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelected}
            className="hidden"
          />
          <button
            type="button"
            disabled={isCompressing}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#D9A62E]/50 bg-[#281912] hover:bg-[#362218] text-xs font-bold text-[#F2C14E] transition-colors disabled:opacity-60"
          >
            {value ? <Camera className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
            <span>
              {isCompressing
                ? 'Optimizing Photo...'
                : value
                ? 'Change Applicant Photo'
                : 'Choose Photo (JPG, PNG, WebP)'}
            </span>
          </button>

          {value && (
            <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[11px] text-[#25D366] font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                Photo attached &amp; ready
                {meta ? ` (${meta.width}×${meta.height}px · ${meta.sizeKb} KB)` : ''}
              </span>
            </div>
          )}

          {error && (
            <p className="text-[11px] text-red-300 font-medium">{error}</p>
          )}
        </div>
      </div>
    </div>
  );
};
