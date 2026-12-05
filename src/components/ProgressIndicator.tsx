import React from 'react';

interface ProgressIndicatorProps {
  stage: 'idle' | 'loading' | 'processing' | 'saving' | 'complete' | 'error';
  progress: number;
  message: string;
  details?: string;
  onRetry?: () => void;
  onDownload?: () => void;
  fileName?: string;
}

export function ProgressIndicator({
  stage,
  progress,
  message,
  details,
  onRetry,
  onDownload,
  fileName,
}: ProgressIndicatorProps) {
  const getStageConfig = () => {
    switch (stage) {
      case 'loading':
        return { color: 'text-accent', bg: 'bg-accent/10', icon: 'loader' };
      case 'processing':
        return { color: 'text-accent', bg: 'bg-accent/10', icon: 'processor' };
      case 'saving':
        return { color: 'text-accent', bg: 'bg-accent/10', icon: 'saver' };
      case 'complete':
        return { color: 'text-green-600', bg: 'bg-green-50', icon: 'check' };
      case 'error':
        return { color: 'text-red-600', bg: 'bg-red-50', icon: 'error' };
      default:
        return { color: 'text-nordic-500', bg: 'bg-nordic-100', icon: 'idle' };
    }
  };

  const config = getStageConfig();

  const Icons: Record<string, React.ReactElement> = {
    loader: (
      <svg className="animate-spin w-6 h-6" fill="none" viewBox="0 0 24 24" aria-hidden="true">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
    ),
    processor: (
      <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" strokeWidth="2" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h8M8 14h8" />
      </svg>
    ),
    saver: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
      </svg>
    ),
    check: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    error: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    idle: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    ),
  };

  if (stage === 'idle') {
    return null;
  }

  return (
    <div className="card animate-fade-in" role="status" aria-live="polite">
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center ${config.bg}`}>
            {Icons[config.icon]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className={`font-medium ${config.color}`}>{message}</p>
              {stage === 'complete' && fileName && (
                <span className="text-xs text-nordic-500 font-mono">{fileName}</span>
              )}
            </div>
            {details && <p className="mt-1 text-sm text-nordic-500">{details}</p>}

            {(stage === 'loading' || stage === 'processing' || stage === 'saving') && (
              <div className="mt-4">
                <div className="progress-bar" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                  <div className="progress-bar-fill" style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
                </div>
                <p className="mt-1 text-xs text-nordic-500 text-right">{Math.round(progress)}%</p>
              </div>
            )}

            {(stage === 'complete' || stage === 'error') && (
              <div className="mt-4 flex flex-wrap gap-3">
                {stage === 'complete' && onDownload && (
                  <button onClick={onDownload} className="btn-primary">
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download PDF
                  </button>
                )}
                {stage === 'error' && onRetry && (
                  <button onClick={onRetry} className="btn-secondary">
                    <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Try Again
                  </button>
                )}
                {(stage === 'complete' || stage === 'error') && (
                  <button onClick={() => window.location.reload()} className="btn-ghost">
                    Process Another File
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}