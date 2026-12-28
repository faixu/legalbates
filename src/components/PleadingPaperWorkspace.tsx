/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Client-side Numbered-Line Pleading Paper Generator workspace for /pleading-paper-generator.
 * Pure vector drawing via pdf-lib with live SVG preview matching output geometry.
 */

import React, { useMemo, useState } from 'react';
import {
  AlignLeft,
  ArrowRight,
  Download,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import {
  DEFAULT_PLEADING_PAPER_CONFIG,
  PLEADING_PAPER_PRESETS,
  buildPleadingPaperFileName,
  clampPleadingPageCount,
  computePleadingPaperLayout,
  generatePleadingPaperPdf,
  splitAttorneyBlockLines,
  type PleadingPaperConfig,
  type PleadingPaperPresetId,
} from '../utils/pleadingPaper';
import type { AuditLogEntry } from '../utils/legalWorkflows';
import { ToolBreadcrumbs } from './InternalLinkingSection';

interface PleadingPaperWorkspaceProps {
  onAppendAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
  onNavigateToRoute: (route: string) => void;
}

export const PLEADING_PAPER_FAQS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: 'Does this generate crisp vector pleading paper suitable for court e-filing?',
    answer:
      'Yes. All rules, line numbers (1–28 or 1–26), caption dividers, and headers are drawn with pure vector pdf-lib paths and Times-Roman fonts—never blurry scanned backgrounds.',
  },
  {
    question: 'What is the difference between California 28-line and Federal court templates?',
    answer:
      'California 28-line pleading paper includes a double vertical margin rule on the left, a single vertical rule on the right, and numbers 1–28 down US Letter pages. Federal/General templates offer single rules with either 26 or 28 numbered lines.',
  },
  {
    question: 'Are my attorney contact details or case caption saved on a server?',
    answer:
      'No. Every template is assembled instantly inside local browser memory via pdf-lib with zero network uploads, zero accounts, and zero stored client data.',
  },
];

export const PleadingPaperWorkspace: React.FC<PleadingPaperWorkspaceProps> = ({
  onAppendAuditLog,
  onNavigateToRoute,
}) => {
  const [config, setConfig] = useState<PleadingPaperConfig>(DEFAULT_PLEADING_PAPER_CONFIG);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const layout = useMemo(() => computePleadingPaperLayout(config), [config]);
  const attorneyLines = useMemo(() => splitAttorneyBlockLines(config), [config]);
  const pageCount = clampPleadingPageCount(config.pageCount);
  const hasCaption =
    Boolean(config.plaintiff.trim()) ||
    Boolean(config.defendant.trim()) ||
    Boolean(config.caseNumber.trim()) ||
    Boolean(config.documentTitle.trim());

  const handlePresetChange = (presetId: PleadingPaperPresetId) => {
    const preset = PLEADING_PAPER_PRESETS.find((p) => p.id === presetId);
    setConfig((prev) => ({
      ...prev,
      presetId,
      courtName:
        preset &&
        PLEADING_PAPER_PRESETS.some((p) => p.defaultCourtName === prev.courtName)
          ? preset.defaultCourtName
          : prev.courtName,
    }));
  };

  const handleDownload = async () => {
    setErrorMessage(null);
    setIsGenerating(true);
    try {
      const pdfBytes = await generatePleadingPaperPdf(config);
      const fileName = buildPleadingPaperFileName(config);
      const blob = new Blob([pdfBytes.slice().buffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      onAppendAuditLog({
        operation: 'PDF Utility',
        fileName,
        pageCount,
        summary: `Generated ${pageCount}-page vector ${config.presetId.toUpperCase()} pleading paper PDF locally.`,
        metadataStripped: true,
        executionMode: 'Zero-Upload Browser (WASM)',
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate pleading paper PDF locally.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const updateField = <K extends keyof PleadingPaperConfig>(
    key: K,
    value: PleadingPaperConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <section
      aria-label="Numbered-Line Pleading Paper Generator"
      className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-12"
    >
      <ToolBreadcrumbs route="/pleading-paper-generator" onNavigate={onNavigateToRoute} />

      <div className="mt-5 mb-7 max-w-3xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 mb-2">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>100% Local Browser RAM · Pure Vector pdf-lib · Zero Uploads</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900">
          Numbered-Line Pleading Paper Generator
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-zinc-600 leading-relaxed">
          Generate crisp California 28-line and Federal 26- or 28-line US Letter pleading paper PDFs
          with optional attorney headers, case captions, and footers directly inside your browser.
          Every line and rule is drawn as pure vector geometry via{' '}
          <code className="font-mono text-zinc-800 text-[13px]">pdf-lib</code> with zero external
          assets or server uploads.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Form Controls */}
        <div className="lg:col-span-6 space-y-5">
          {/* Presets */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Court &amp; Format Preset
            </h2>
            <div
              role="radiogroup"
              aria-label="Pleading paper format preset"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2"
            >
              {PLEADING_PAPER_PRESETS.map((preset) => {
                const active = config.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handlePresetChange(preset.id)}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600/20'
                        : 'border-zinc-200 bg-white hover:border-zinc-300'
                    }`}
                  >
                    <span
                      className={`block text-xs font-semibold ${
                        active ? 'text-blue-900' : 'text-zinc-900'
                      }`}
                    >
                      {preset.shortLabel}
                    </span>
                    <span className="mt-1 block text-[11px] text-zinc-600 whitespace-nowrap">
                      {preset.lineCount} lines · {preset.doubleLeftRule ? 'Double' : 'Single'} rule
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Caption Fields */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
              Attorney Block &amp; Court Caption (Optional)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="pp-attorney" className="block text-[11px] font-medium text-zinc-700 mb-1">
                  Attorney / Firm Name
                </label>
                <input
                  id="pp-attorney"
                  type="text"
                  value={config.attorneyName}
                  onChange={(e) => updateField('attorneyName', e.target.value)}
                  placeholder="Jane Doe, Esq."
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
              <div>
                <label htmlFor="pp-bar" className="block text-[11px] font-medium text-zinc-700 mb-1">
                  State Bar Number
                </label>
                <input
                  id="pp-bar"
                  type="text"
                  value={config.barNumber}
                  onChange={(e) => updateField('barNumber', e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="pp-address" className="block text-[11px] font-medium text-zinc-700 mb-1">
                Address (multiline)
              </label>
              <textarea
                id="pp-address"
                rows={2}
                value={config.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder={'100 Main Street, Suite 400\nSan Francisco, CA 94105'}
                className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="pp-phone" className="block text-[11px] font-medium text-zinc-700 mb-1">
                  Phone
                </label>
                <input
                  id="pp-phone"
                  type="text"
                  value={config.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="(415) 555-0100"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
              <div>
                <label htmlFor="pp-email" className="block text-[11px] font-medium text-zinc-700 mb-1">
                  Email
                </label>
                <input
                  id="pp-email"
                  type="email"
                  value={config.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="counsel@firm.example"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-100 space-y-3">
              <div>
                <label htmlFor="pp-court" className="block text-[11px] font-medium text-zinc-700 mb-1">
                  Court Name
                </label>
                <input
                  id="pp-court"
                  type="text"
                  value={config.courtName}
                  onChange={(e) => updateField('courtName', e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
              <div>
                <label htmlFor="pp-county" className="block text-[11px] font-medium text-zinc-700 mb-1">
                  County / District
                </label>
                <input
                  id="pp-county"
                  type="text"
                  value={config.countyOrDistrict}
                  onChange={(e) => updateField('countyOrDistrict', e.target.value)}
                  placeholder="COUNTY OF LOS ANGELES"
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pp-plaintiff" className="block text-[11px] font-medium text-zinc-700 mb-1">
                    Plaintiff
                  </label>
                  <input
                    id="pp-plaintiff"
                    type="text"
                    value={config.plaintiff}
                    onChange={(e) => updateField('plaintiff', e.target.value)}
                    placeholder="Acme Corp."
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="pp-defendant" className="block text-[11px] font-medium text-zinc-700 mb-1">
                    Defendant
                  </label>
                  <input
                    id="pp-defendant"
                    type="text"
                    value={config.defendant}
                    onChange={(e) => updateField('defendant', e.target.value)}
                    placeholder="Beta LLC"
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pp-case" className="block text-[11px] font-medium text-zinc-700 mb-1">
                    Case Number
                  </label>
                  <input
                    id="pp-case"
                    type="text"
                    value={config.caseNumber}
                    onChange={(e) => updateField('caseNumber', e.target.value)}
                    placeholder="26-CV-00412"
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="pp-title" className="block text-[11px] font-medium text-zinc-700 mb-1">
                    Document Title
                  </label>
                  <input
                    id="pp-title"
                    type="text"
                    value={config.documentTitle}
                    onChange={(e) => updateField('documentTitle', e.target.value)}
                    placeholder="Motion to Compel"
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="pp-footer" className="block text-[11px] font-medium text-zinc-700 mb-1">
                    Footer Title
                  </label>
                  <input
                    id="pp-footer"
                    type="text"
                    value={config.footerTitle}
                    onChange={(e) => updateField('footerTitle', e.target.value)}
                    placeholder="Defaults to Document Title"
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="pp-pages" className="block text-[11px] font-medium text-zinc-700 mb-1">
                    Pages (1–25)
                  </label>
                  <input
                    id="pp-pages"
                    type="number"
                    min={1}
                    max={25}
                    value={config.pageCount}
                    onChange={(e) =>
                      updateField('pageCount', clampPleadingPageCount(Number(e.target.value)))
                    }
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {errorMessage && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {errorMessage}
              </p>
            )}

            <button
              type="button"
              onClick={() => void handleDownload()}
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>
                {isGenerating
                  ? 'Generating Vector PDF...'
                  : `Download Pleading Paper PDF (${pageCount} page${pageCount === 1 ? '' : 's'})`}
              </span>
            </button>
          </div>
        </div>

        {/* Right: Live Vector Preview + FAQs */}
        <aside className="lg:col-span-6 space-y-5">
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-900 inline-flex items-center gap-2">
                <AlignLeft className="w-4 h-4 text-blue-700" aria-hidden="true" />
                Live Page 1 Preview
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Vector US Letter
              </span>
            </div>

            <div className="rounded-xl bg-zinc-100/80 border border-zinc-200 p-4 flex justify-center">
              <svg
                viewBox={`0 0 ${layout.pageWidthPt} ${layout.pageHeightPt}`}
                role="img"
                aria-label={`Live preview of ${layout.lineCount}-line pleading paper`}
                className="w-full max-w-[420px] bg-white border border-zinc-300 shadow-xs rounded-[2px]"
              >
                {/* Left rule(s) */}
                <line
                  x1={layout.leftRuleOuterX}
                  y1={layout.ruleTopFromTopPt}
                  x2={layout.leftRuleOuterX}
                  y2={layout.ruleBottomFromTopPt}
                  stroke="#334155"
                  strokeWidth={0.9}
                />
                {layout.leftRuleInnerX !== null && (
                  <line
                    x1={layout.leftRuleInnerX}
                    y1={layout.ruleTopFromTopPt}
                    x2={layout.leftRuleInnerX}
                    y2={layout.ruleBottomFromTopPt}
                    stroke="#334155"
                    strokeWidth={0.9}
                  />
                )}
                {/* Right rule */}
                <line
                  x1={layout.rightRuleX}
                  y1={layout.ruleTopFromTopPt}
                  x2={layout.rightRuleX}
                  y2={layout.ruleBottomFromTopPt}
                  stroke="#334155"
                  strokeWidth={0.9}
                />

                {/* Line numbers */}
                {layout.lineBaselinesFromTopPt.map((baselineY, idx) => (
                  <g key={idx}>
                    <text
                      x={layout.lineNumberRightX}
                      y={baselineY}
                      textAnchor="end"
                      fontSize="10"
                      fontFamily="Times New Roman, serif"
                      fill="#52525b"
                    >
                      {idx + 1}
                    </text>
                    <line
                      x1={layout.contentLeftX}
                      y1={baselineY + 3}
                      x2={layout.contentRightX}
                      y2={baselineY + 3}
                      stroke="#f4f4f5"
                      strokeWidth={0.75}
                    />
                  </g>
                ))}

                {/* Attorney block */}
                {attorneyLines.map((line, idx) => (
                  <text
                    key={`att-${idx}`}
                    x={layout.contentLeftX}
                    y={layout.lineBaselinesFromTopPt[idx]}
                    fontSize="10.5"
                    fontFamily="Times New Roman, serif"
                    fill="#18181b"
                  >
                    {line.slice(0, 44)}
                  </text>
                ))}

                {/* Court name & county */}
                {config.courtName.trim() && (
                  <text
                    x={(layout.contentLeftX + layout.contentRightX) / 2}
                    y={layout.lineBaselinesFromTopPt[7]}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="Times New Roman, serif"
                    fill="#18181b"
                  >
                    {config.courtName.trim()}
                  </text>
                )}
                {config.countyOrDistrict.trim() && (
                  <text
                    x={(layout.contentLeftX + layout.contentRightX) / 2}
                    y={layout.lineBaselinesFromTopPt[8]}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="bold"
                    fontFamily="Times New Roman, serif"
                    fill="#18181b"
                  >
                    {config.countyOrDistrict.trim()}
                  </text>
                )}

                {/* Caption box */}
                {hasCaption && (
                  <g>
                    <line
                      x1={layout.captionDividerX}
                      y1={layout.lineBaselinesFromTopPt[10] - 14}
                      x2={layout.captionDividerX}
                      y2={layout.lineBaselinesFromTopPt[17] + 8}
                      stroke="#334155"
                      strokeWidth={0.9}
                    />
                    <line
                      x1={layout.contentLeftX}
                      y1={layout.lineBaselinesFromTopPt[17] + 8}
                      x2={layout.captionDividerX}
                      y2={layout.lineBaselinesFromTopPt[17] + 8}
                      stroke="#334155"
                      strokeWidth={0.9}
                    />
                    {config.plaintiff.trim() && (
                      <>
                        <text
                          x={layout.contentLeftX}
                          y={layout.lineBaselinesFromTopPt[10]}
                          fontSize="10.5"
                          fontWeight="bold"
                          fontFamily="Times New Roman, serif"
                          fill="#18181b"
                        >
                          {config.plaintiff.trim().toUpperCase().slice(0, 32)}
                        </text>
                        <text
                          x={layout.contentLeftX + 18}
                          y={layout.lineBaselinesFromTopPt[11]}
                          fontSize="10.5"
                          fontFamily="Times New Roman, serif"
                          fill="#18181b"
                        >
                          Plaintiff,
                        </text>
                      </>
                    )}
                    <text
                      x={layout.contentLeftX + 18}
                      y={layout.lineBaselinesFromTopPt[13]}
                      fontSize="10.5"
                      fontFamily="Times New Roman, serif"
                      fill="#18181b"
                    >
                      vs.
                    </text>
                    {config.defendant.trim() && (
                      <>
                        <text
                          x={layout.contentLeftX}
                          y={layout.lineBaselinesFromTopPt[15]}
                          fontSize="10.5"
                          fontWeight="bold"
                          fontFamily="Times New Roman, serif"
                          fill="#18181b"
                        >
                          {config.defendant.trim().toUpperCase().slice(0, 32)}
                        </text>
                        <text
                          x={layout.contentLeftX + 18}
                          y={layout.lineBaselinesFromTopPt[16]}
                          fontSize="10.5"
                          fontFamily="Times New Roman, serif"
                          fill="#18181b"
                        >
                          Defendant.
                        </text>
                      </>
                    )}
                    {config.caseNumber.trim() && (
                      <text
                        x={layout.captionDividerX + 12}
                        y={layout.lineBaselinesFromTopPt[10]}
                        fontSize="10.5"
                        fontWeight="bold"
                        fontFamily="Times New Roman, serif"
                        fill="#18181b"
                      >
                        {`Case No.: ${config.caseNumber.trim()}`.slice(0, 30)}
                      </text>
                    )}
                    {config.documentTitle.trim() && (
                      <text
                        x={layout.captionDividerX + 12}
                        y={layout.lineBaselinesFromTopPt[12]}
                        fontSize="10.5"
                        fontWeight="bold"
                        fontFamily="Times New Roman, serif"
                        fill="#18181b"
                      >
                        {config.documentTitle.trim().toUpperCase().slice(0, 30)}
                      </text>
                    )}
                  </g>
                )}

                {/* Footer */}
                <line
                  x1={layout.leftRuleOuterX}
                  y1={layout.footerRuleFromTopPt}
                  x2={layout.rightRuleX}
                  y2={layout.footerRuleFromTopPt}
                  stroke="#334155"
                  strokeWidth={0.75}
                />
                {(config.footerTitle || config.documentTitle).trim() && (
                  <text
                    x={layout.contentLeftX}
                    y={layout.footerRuleFromTopPt + 15}
                    fontSize="8.5"
                    fontFamily="Times New Roman, serif"
                    fill="#52525b"
                  >
                    {(config.footerTitle || config.documentTitle).trim().toUpperCase().slice(0, 56)}
                  </text>
                )}
                <text
                  x={layout.contentRightX}
                  y={layout.footerRuleFromTopPt + 15}
                  textAnchor="end"
                  fontSize="8.5"
                  fontFamily="Times New Roman, serif"
                  fill="#52525b"
                >
                  {`Page 1 of ${pageCount}`}
                </text>
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-zinc-600">
              <span>Output: <code className="font-mono text-zinc-800">{buildPleadingPaperFileName(config)}</code></span>
              <a
                href="/exhibit-sticker-pdf"
                title="Exhibit Sticker PDF Tool"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateToRoute('/exhibit-sticker-pdf');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 text-blue-700 hover:underline underline-offset-2"
              >
                <span>Add Exhibit Stickers</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* 3 Concise FAQs */}
          <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-zinc-900 mb-3">Frequently Asked Questions</h2>
            <div className="divide-y divide-zinc-100">
              {PLEADING_PAPER_FAQS.map((faq) => (
                <details key={faq.question} className="group py-3 first:pt-0 last:pb-0">
                  <summary className="list-none flex items-start justify-between gap-3 cursor-pointer text-xs font-semibold text-zinc-900 hover:text-blue-700">
                    <span>{faq.question}</span>
                    <span className="text-zinc-400 group-open:rotate-45 transition-transform shrink-0 text-sm leading-none">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-xs text-zinc-600 leading-relaxed">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
