import React from 'react';
import { BatesConfig, BatesPosition } from '../lib/batesEngine';

interface BatesConfigPanelProps {
  config: BatesConfig;
  onConfigChange: (config: Partial<BatesConfig>) => void;
  pageCount: number;
  previewText: string;
}

const POSITIONS: { value: BatesPosition; label: string; icon: React.ReactNode }[] = [
  {
    value: 'top-left',
    label: 'Top Left',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="1.5" />
        <circle cx="7" cy="7" r="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    value: 'top-center',
    label: 'Top Center',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="1.5" />
        <circle cx="12" cy="7" r="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    value: 'top-right',
    label: 'Top Right',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="1.5" />
        <circle cx="17" cy="7" r="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    value: 'bottom-left',
    label: 'Bottom Left',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="1.5" />
        <circle cx="7" cy="17" r="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    value: 'bottom-center',
    label: 'Bottom Center',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="1.5" />
        <circle cx="12" cy="17" r="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    value: 'bottom-right',
    label: 'Bottom Right',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="1.5" />
        <circle cx="17" cy="17" r="2" fill="currentColor" />
      </svg>
    ),
  },
];

export function BatesConfigPanel({ config, onConfigChange, pageCount, previewText }: BatesConfigPanelProps) {
  return (
    <div className="card animate-slide-up">
      <div className="p-6">
        <h3 className="text-lg font-semibold text-nordic-900 mb-6">Bates Configuration</h3>

        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="prefix" className="label-text">Prefix</label>
              <input
                id="prefix"
                type="text"
                value={config.prefix}
                onChange={(e) => onConfigChange({ prefix: e.target.value })}
                className="input-field font-mono"
                placeholder="EXH-"
                maxLength={10}
                aria-describedby="prefix-help"
              />
              <p id="prefix-help" className="mt-1 text-xs text-nordic-500">Text before the number</p>
            </div>
            <div>
              <label htmlFor="suffix" className="label-text">Suffix</label>
              <input
                id="suffix"
                type="text"
                value={config.suffix}
                onChange={(e) => onConfigChange({ suffix: e.target.value })}
                className="input-field font-mono"
                placeholder="(optional)"
                maxLength={10}
                aria-describedby="suffix-help"
              />
              <p id="suffix-help" className="mt-1 text-xs text-nordic-500">Text after the number</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="startNumber" className="label-text">Start Number</label>
              <input
                id="startNumber"
                type="number"
                value={config.startNumber}
                onChange={(e) => onConfigChange({ startNumber: Math.max(1, parseInt(e.target.value) || 1) })}
                className="input-field font-mono"
                min="1"
                max="99999999"
                aria-describedby="start-help"
              />
              <p id="start-help" className="mt-1 text-xs text-nordic-500">First Bates number</p>
            </div>
            <div>
              <label htmlFor="zeroPadding" className="label-text">Zero Padding</label>
              <select
                id="zeroPadding"
                value={config.zeroPadding}
                onChange={(e) => onConfigChange({ zeroPadding: parseInt(e.target.value) })}
                className="input-field font-mono"
                aria-describedby="padding-help"
              >
                {[3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>
                    {n} digits (e.g., {String(1).padStart(n, '0')})
                  </option>
                ))}
              </select>
              <p id="padding-help" className="mt-1 text-xs text-nordic-500">Minimum number width</p>
            </div>
          </div>

          <div>
            <label className="label-text">Font Size</label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="8"
                max="24"
                value={config.fontSize}
                onChange={(e) => onConfigChange({ fontSize: parseInt(e.target.value) })}
                className="flex-1 h-2 bg-nordic-200 rounded-lg appearance-none accent-accent"
                aria-label="Font size"
              />
              <span className="font-mono text-nordic-700 min-w-[3rem] text-right">{config.fontSize}pt</span>
            </div>
          </div>

          <div>
            <label htmlFor="color" className="label-text">Color</label>
            <div className="flex items-center gap-4">
              <input
                id="color"
                type="color"
                value={config.color}
                onChange={(e) => onConfigChange({ color: e.target.value })}
                className="w-10 h-10 rounded-lg border border-nordic-300 cursor-pointer"
                aria-label="Bates stamp color"
              />
              <input
                type="text"
                value={config.color}
                onChange={(e) => onConfigChange({ color: e.target.value })}
                className="input-field font-mono text-nordic-900"
                maxLength={7}
                pattern="#[0-9a-fA-F]{6}"
                aria-label="Hex color value"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Position</label>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Stamp position">
              {POSITIONS.map((pos) => (
                <button
                  key={pos.value}
                  type="button"
                  role="radio"
                  aria-checked={config.position === pos.value}
                  onClick={() => onConfigChange({ position: pos.value })}
                  className={`relative p-3 rounded-lg border-2 transition-all duration-150 flex flex-col items-center gap-2 ${
                    config.position === pos.value
                      ? 'border-accent bg-accent/5'
                      : 'border-nordic-200 hover:border-nordic-300'
                  }`}
                >
                  <span className={`text-nordic-600 ${config.position === pos.value ? 'text-accent' : ''}`}>
                    {pos.icon}
                  </span>
                  <span className="text-xs font-medium text-nordic-700">{pos.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-nordic-200">
            <p className="text-sm text-nordic-600">
              Preview: <span className="font-mono font-medium text-accent">{previewText}</span>
              {pageCount > 1 && (
                <span className="text-nordic-500 ml-2">
                  through{' '}
                  <span className="font-mono font-medium text-accent">
                    {previewText.replace(
                      String(config.startNumber).padStart(config.zeroPadding, '0'),
                      String(config.startNumber + pageCount - 1).padStart(config.zeroPadding, '0')
                    )}
                  </span>
                </span>
              )}
            </p>
            <p className="mt-1 text-xs text-nordic-500">
              Will apply to all {pageCount} page{pageCount !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}