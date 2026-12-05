import React from 'react';
import { PDFMetadata } from '../lib/metadataEngine';

interface MetadataPanelProps {
  metadata: PDFMetadata | null;
  onSanitize: () => void;
  isSanitizing: boolean;
  sanitized: boolean;
}

const METADATA_FIELDS: Array<{ key: keyof PDFMetadata; label: string }> = [
  { key: 'Title', label: 'Title' },
  { key: 'Author', label: 'Author' },
  { key: 'Subject', label: 'Subject' },
  { key: 'Keywords', label: 'Keywords' },
  { key: 'Creator', label: 'Creator' },
  { key: 'Producer', label: 'Producer' },
  { key: 'CreationDate', label: 'Creation Date' },
  { key: 'ModDate', label: 'Modification Date' },
];

export function MetadataPanel({ metadata, onSanitize, isSanitizing, sanitized }: MetadataPanelProps) {
  if (!metadata) {
    return (
      <div className="card animate-slide-up">
        <div className="p-6 text-center text-nordic-500">
          <svg className="mx-auto w-12 h-12 text-nordic-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="mt-3">No metadata found in PDF</p>
        </div>
      </div>
    );
  }

  const hasMetadata = METADATA_FIELDS.some((field) => metadata[field.key]);

  return (
    <div className="card animate-slide-up">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-nordic-900">PDF Metadata</h3>
          {!sanitized && !isSanitizing && (
            <button
              onClick={onSanitize}
              disabled={isSanitizing}
              className="btn-primary text-sm"
            >
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Sanitize Metadata
            </button>
          )}
        </div>

        {sanitized && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
            <svg className="w-5 h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <div>
              <p className="font-medium text-green-800">Metadata Sanitized</p>
              <p className="text-sm text-green-700">All metadata fields have been cleared. The output PDF will contain no identifying information.</p>
            </div>
          </div>
        )}

        {hasMetadata ? (
          <div className="space-y-3">
            {METADATA_FIELDS.map((field) => {
              const value = metadata[field.key];
              if (!value) return null;
              const displayValue = value instanceof Date ? value.toLocaleString() : String(value);
              return (
                <div key={field.key} className="flex items-start gap-4 p-3 bg-nordic-50 border border-nordic-200 rounded-lg">
                  <dt className="font-medium text-nordic-700 min-w-[120px] flex-shrink-0">{field.label}</dt>
                  <dd className="text-nordic-900 font-mono text-sm break-all flex-1">{displayValue}</dd>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-nordic-500">
            <svg className="mx-auto w-12 h-12 text-nordic-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="mt-3">No metadata found in this PDF</p>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-nordic-200">
          <p className="text-xs text-nordic-500">
            <strong>Privacy Note:</strong> Metadata can reveal author names, software used, creation dates, and editing history.
            Sanitization removes all standard metadata fields permanently.
          </p>
        </div>
      </div>
    </div>
  );
}