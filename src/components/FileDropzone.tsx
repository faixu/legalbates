import React, { useCallback, useRef, useState } from 'react';

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  acceptedTypes?: string[];
  maxSizeMB?: number;
  disabled?: boolean;
  currentFile?: File | null;
  onClear?: () => void;
}

export function FileDropzone({
  onFileSelect,
  acceptedTypes = ['application/pdf'],
  maxSizeMB = 50,
  disabled = false,
  currentFile,
  onClear,
}: FileDropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): boolean => {
    if (!acceptedTypes.includes(file.type)) {
      setError('Please select a PDF file.');
      return false;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size must be less than ${maxSizeMB} MB.`);
      return false;
    }
    setError(null);
    return true;
  }, [acceptedTypes, maxSizeMB]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragActive(false);
      if (disabled) return;

      const file = e.dataTransfer.files[0];
      if (file && validateFile(file)) {
        onFileSelect(file);
      }
    },
    [disabled, onFileSelect, validateFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragActive(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  }, []);

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && validateFile(file)) {
        onFileSelect(file);
      }
      e.target.value = '';
    },
    [onFileSelect, validateFile]
  );

  const handleClear = useCallback(() => {
    onClear?.();
  }, [onClear]);

  if (currentFile) {
    return (
      <div className="card animate-fade-in">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 flex-shrink-0 bg-legal-100 rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-legal-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                  />
                </svg>
              </div>
              <div>
                <p className="font-medium text-legal-900 truncate max-w-md">{currentFile.name}</p>
                <p className="text-sm text-legal-500">
                  {(currentFile.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled}
              className="btn-ghost text-red-600 hover:text-red-700 hover:bg-red-50"
              aria-label="Remove file"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
              <span className="sr-only">Remove file</span>
            </button>
          </div>
          {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div
        className={`p-8 text-center border-2 border-dashed rounded-lg transition-all duration-200 ${
          isDragActive ? 'dropzone-active' : 'border-legal-300 hover:border-legal-400'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => {
          if (!disabled) fileInputRef.current?.click();
        }}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        aria-label="Drop zone for PDF files"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes.join(',')}
          onChange={handleFileSelect}
          className="sr-only"
          disabled={disabled}
          aria-label="Select PDF file"
        />
        <svg
          className="mx-auto w-12 h-12 text-legal-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
        <p className="mt-4 text-legal-700">
          <span className="font-medium text-royal-600">Click or drag &amp; drop</span> a PDF file here
        </p>
        <p className="mt-1 text-sm text-legal-600">
          Up to {maxSizeMB} MB &bull; PDF only &bull; Processed locally in your browser
        </p>
        {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}
      </div>
    </div>
  );
}