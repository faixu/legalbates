/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * ForensicBenchmarkSection.tsx
 * Nordic Editorial light-mode component presenting reproducible browser-RAM
 * lab benchmarks, forensic verification protocols, and FRCP Rule 34 discovery standards.
 */

import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  FileCheck2,
  Lock,
  Network,
  Scale,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import {
  BROWSER_RAM_LAB_BENCHMARKS,
  FORENSIC_VERIFICATION_PROTOCOL,
  RULE_34_PRODUCTION_STANDARDS,
} from '../data/peopleFirstBenchmarks';

interface ForensicBenchmarkSectionProps {
  className?: string;
  initialTab?: 'benchmarks' | 'forensics' | 'rule34';
}

export const ForensicBenchmarkSection: React.FC<ForensicBenchmarkSectionProps> = ({
  className = '',
  initialTab = 'benchmarks',
}) => {
  const [activeTab, setActiveTab] = useState<'benchmarks' | 'forensics' | 'rule34'>(initialTab);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopyCommand = (command: string, index: number) => {
    navigator.clipboard?.writeText(command);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2500);
  };

  return (
    <section
      data-testid="forensic-benchmark-section"
      aria-label="Reproducible Browser-RAM Lab Benchmarks & Forensic Verification"
      className={`bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden ${className}`}
    >
      {/* Section Header */}
      <div className="border-b border-slate-200 bg-slate-50/75 p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-[#1D4ED8] text-xs font-semibold uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Empirical Discovery Lab Research</span>
          </div>
          <span className="text-xs font-mono text-slate-700 bg-white border border-slate-200 px-2.5 py-1 rounded">
            Chromium V8 • WebKit • Firefox
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
          Reproducible Browser-RAM Benchmarks &amp; Forensic Verification
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
          Google Search Central prioritizes first-hand research and empirical evidence. Below are our
          measured client-side memory profiles across standard discovery batches, alongside step-by-step
          protocols for independent IT verification.
        </p>

        {/* Tab Switcher */}
        <div
          role="tablist"
          aria-label="Benchmark and Verification Views"
          className="flex flex-wrap items-center gap-2 mt-5 pt-2 border-t border-slate-200"
        >
          <button
            role="tab"
            aria-selected={activeTab === 'benchmarks'}
            onClick={() => setActiveTab('benchmarks')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'benchmarks'
                ? 'bg-[#0F172A] text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:text-[#1D4ED8] hover:border-blue-300'
            }`}
          >
            <Activity className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Memory Benchmarks (RAM &amp; Speed)</span>
          </button>

          <button
            role="tab"
            aria-selected={activeTab === 'forensics'}
            onClick={() => setActiveTab('forensics')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'forensics'
                ? 'bg-[#0F172A] text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:text-[#1D4ED8] hover:border-blue-300'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Forensic DevTools Verification (4 Steps)</span>
          </button>

          <button
            role="tab"
            aria-selected={activeTab === 'rule34'}
            onClick={() => setActiveTab('rule34')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'rule34'
                ? 'bg-[#0F172A] text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:text-[#1D4ED8] hover:border-blue-300'
            }`}
          >
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            <span>FRCP Rule 34 &amp; CM/ECF Guidelines</span>
          </button>
        </div>
      </div>

      {/* Tab 1: Memory Benchmarks */}
      {activeTab === 'benchmarks' && (
        <div data-testid="benchmark-table-view" className="p-6 space-y-6">
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <th className="py-3 px-4 font-semibold">Discovery Batch</th>
                  <th className="py-3 px-3 font-semibold text-center">Pages</th>
                  <th className="py-3 px-3 font-semibold text-right">Chromium RAM</th>
                  <th className="py-3 px-3 font-semibold text-right">Safari RAM</th>
                  <th className="py-3 px-3 font-semibold text-right">Firefox RAM</th>
                  <th className="py-3 px-3 font-semibold text-right">Avg Time</th>
                  <th className="py-3 px-3 font-semibold text-center">Network Upload</th>
                  <th className="py-3 px-4 font-semibold">PDF Text Stream Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {BROWSER_RAM_LAB_BENCHMARKS.map((row) => (
                  <tr key={row.batchName} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-[#0F172A]">
                      <div>{row.batchName}</div>
                      <div className="text-[11px] text-slate-600 font-normal">{row.documentType}</div>
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-semibold text-slate-700">
                      {row.pageCount}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">
                      {row.chromiumPeakRamMb.toFixed(1)} MB
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">
                      {row.safariPeakRamMb.toFixed(1)} MB
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">
                      {row.firefoxPeakRamMb.toFixed(1)} MB
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-blue-700">
                      {row.avgProcessTimeSec.toFixed(2)}s
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#047857] text-[11px] font-semibold">
                        <Lock className="w-3 h-3" aria-hidden="true" />
                        0 Bytes
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <span className="font-medium text-slate-700">{row.textStreamDestruction}</span>
                      <div className="text-[10px] text-slate-600 uppercase tracking-tight">{row.complianceScope}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>
                <strong>Methodology:</strong> Benchmarks measured using Chromium Performance API (<code>performance.memory.usedJSHeapSize</code>) and Chrome Task Manager tab memory delta across 10 repeated passes.
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-600 shrink-0">Updated Dec 18, 2026</span>
          </div>
        </div>
      )}

      {/* Tab 2: Forensic Verification Protocol */}
      {activeTab === 'forensics' && (
        <div data-testid="forensics-steps-view" className="p-6 space-y-4">
          <p className="text-xs text-slate-600">
            Law firms and compliance auditors do not need to take our word for zero-upload privacy. Follow these 4 verifiable steps on your local workstation to inspect browser isolation:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FORENSIC_VERIFICATION_PROTOCOL.map((step, idx) => (
              <div
                key={step.stepNumber}
                className="bg-slate-50/60 border border-slate-200 rounded-xl p-4 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#0F172A] text-white text-[11px] font-bold">
                      {step.stepNumber}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-700">Forensic Check</span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">{step.stepTitle}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{step.instruction}</p>
                </div>

                {step.commandOrFilter && (
                  <div className="bg-slate-900 rounded-lg p-2.5 flex items-center justify-between gap-2 font-mono text-[11px] text-slate-200">
                    <span className="truncate">{step.commandOrFilter}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyCommand(step.commandOrFilter!, idx)}
                      title="Copy inspection filter"
                      className="p-1 hover:text-white transition-colors shrink-0"
                    >
                      {copiedIndex === idx ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                )}

                <div className="border-t border-slate-200/80 pt-2.5 text-[11px] space-y-1">
                  <div className="text-emerald-700 font-medium">
                    ✓ Observed: {step.expectedObservation}
                  </div>
                  <div className="text-slate-600">
                    <strong>Why it matters:</strong> {step.failureSignificance}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: FRCP Rule 34 & E-Discovery Standards */}
      {activeTab === 'rule34' && (
        <div data-testid="rule34-standards-view" className="p-6 space-y-4">
          <p className="text-xs text-slate-600">
            Litigation productions require strict adherence to the Federal Rules of Civil Procedure and local court standing orders. Here is how LegalBates aligns with Rule 34 and Rule 5.2:
          </p>

          <div className="space-y-3">
            {RULE_34_PRODUCTION_STANDARDS.map((std) => (
              <div
                key={std.standardId}
                className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
                  <h3 className="text-xs font-bold text-[#0F172A]">{std.ruleCitation}</h3>
                </div>
                <div className="text-xs text-slate-600 pl-6 space-y-1">
                  <p>
                    <strong>Practitioner Requirement:</strong> {std.practitionerRequirement}
                  </p>
                  <p className="text-slate-700">
                    <strong>LegalBates Engine:</strong> {std.legalBatesImplementation}
                  </p>
                  <p className="text-blue-800 bg-blue-50/60 p-2 rounded border border-blue-100 text-[11px]">
                    <strong>Paralegal Tip:</strong> {std.auditVerificationTip}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
