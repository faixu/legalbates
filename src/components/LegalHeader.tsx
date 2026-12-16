import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChevronDown,
  ClipboardList,
  Code2,
  Crop,
  FileCode2,
  FileOutput,
  FileSearch,
  FileSpreadsheet,
  FileText,
  FileType,
  FileX2,
  FolderPlus,
  GitCompare,
  Hash,
  Image,
  ImageDown,
  Images,
  Languages,
  Layers,
  LayoutGrid,
  Lock,
  Maximize2,
  Menu,
  Minimize2,
  PenLine,
  PenTool,
  Presentation,
  RotateCw,
  Scale,
  ScanLine,
  ScanText,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
  Stamp,
  Trash2,
  Unlock,
  Wrench,
  X,
} from 'lucide-react';
import type { WorkspaceToolMode } from '../utils/legalWorkflows';
import type {
  GenericPdfToolCategory,
  GenericPdfToolRoute,
} from '../data/genericPdfToolsCatalog';
import {
  GENERIC_PDF_MEGA_MENU_COLUMNS,
  HEADER_UTILITY_LINKS,
  LEGAL_MEGA_MENU_COLUMNS,
  filterGenericPdfMenuColumns,
  isAnyGenericPdfToolRouteActive,
  isAnyLegalToolRouteActive,
  isMegaMenuItemActive,
  normalizeMenuPath,
  type MegaMenuIconKey,
} from '../data/legalToolsMenu';

export function renderMegaMenuIcon(icon: MegaMenuIconKey, className = 'w-4 h-4') {
  switch (icon) {
    case 'hash':
      return <Hash className={className} aria-hidden="true" />;
    case 'scan':
      return <ScanLine className={className} aria-hidden="true" />;
    case 'file-x':
      return <FileX2 className={className} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'folder':
      return <FolderPlus className={className} aria-hidden="true" />;
    case 'scissors':
      return <Scissors className={className} aria-hidden="true" />;
    case 'expand':
      return <Maximize2 className={className} aria-hidden="true" />;
    case 'camera':
      return <Camera className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'stamp':
      return <Stamp className={className} aria-hidden="true" />;
  }
}

function renderGenericPdfToolIcon(route: GenericPdfToolRoute, className = 'w-3.5 h-3.5') {
  switch (route) {
    case '/merge-pdf':
      return <Layers className={className} aria-hidden="true" />;
    case '/split-pdf':
      return <Scissors className={className} aria-hidden="true" />;
    case '/remove-pdf-pages':
      return <Trash2 className={className} aria-hidden="true" />;
    case '/extract-pdf-pages':
      return <FileOutput className={className} aria-hidden="true" />;
    case '/organize-pdf':
      return <LayoutGrid className={className} aria-hidden="true" />;
    case '/rotate-pdf':
      return <RotateCw className={className} aria-hidden="true" />;
    case '/crop-pdf':
      return <Crop className={className} aria-hidden="true" />;
    case '/resize-pdf':
      return <Maximize2 className={className} aria-hidden="true" />;
    case '/compress-pdf':
      return <Minimize2 className={className} aria-hidden="true" />;
    case '/repair-pdf':
      return <Wrench className={className} aria-hidden="true" />;
    case '/ocr':
      return <ScanText className={className} aria-hidden="true" />;
    case '/ocr-pdf':
      return <FileSearch className={className} aria-hidden="true" />;
    case '/scan-to-pdf':
      return <Camera className={className} aria-hidden="true" />;
    case '/jpg-to-pdf':
      return <Image className={className} aria-hidden="true" />;
    case '/images-to-pdf':
      return <Images className={className} aria-hidden="true" />;
    case '/word-to-pdf':
      return <FileText className={className} aria-hidden="true" />;
    case '/powerpoint-to-pdf':
      return <Presentation className={className} aria-hidden="true" />;
    case '/excel-to-pdf':
      return <FileSpreadsheet className={className} aria-hidden="true" />;
    case '/html-to-pdf':
      return <Code2 className={className} aria-hidden="true" />;
    case '/pdf-to-jpg':
      return <ImageDown className={className} aria-hidden="true" />;
    case '/pdf-to-word':
      return <FileType className={className} aria-hidden="true" />;
    case '/pdf-to-powerpoint':
      return <Presentation className={className} aria-hidden="true" />;
    case '/pdf-to-excel':
      return <FileSpreadsheet className={className} aria-hidden="true" />;
    case '/pdf-to-pdfa':
      return <Archive className={className} aria-hidden="true" />;
    case '/pdf-to-markdown':
      return <FileCode2 className={className} aria-hidden="true" />;
    case '/add-page-numbers-pdf':
      return <Hash className={className} aria-hidden="true" />;
    case '/watermark-pdf':
      return <Stamp className={className} aria-hidden="true" />;
    case '/edit-pdf':
      return <PenLine className={className} aria-hidden="true" />;
    case '/pdf-forms':
      return <ClipboardList className={className} aria-hidden="true" />;
    case '/sign-pdf':
      return <PenTool className={className} aria-hidden="true" />;
    case '/unlock-pdf':
      return <Unlock className={className} aria-hidden="true" />;
    case '/protect-pdf':
      return <Lock className={className} aria-hidden="true" />;
    case '/compare-pdf':
      return <GitCompare className={className} aria-hidden="true" />;
    case '/translate-pdf':
      return <Languages className={className} aria-hidden="true" />;
  }
}

interface CategoryAccentStyle {
  iconBox: string;
  activeIconBox: string;
  headerAccent: string;
  rowHover: string;
}

function getCategoryAccentStyle(category: GenericPdfToolCategory): CategoryAccentStyle {
  switch (category) {
    case 'Organize & Pages':
      return {
        iconBox:
          'bg-blue-50/90 text-blue-600 ring-1 ring-blue-600/10 group-hover:bg-blue-600 group-hover:text-white group-hover:ring-blue-600',
        activeIconBox: 'bg-blue-600 text-white ring-1 ring-blue-600',
        headerAccent: 'text-blue-600',
        rowHover: 'hover:bg-blue-50/55',
      };
    case 'Optimize & Repair':
      return {
        iconBox:
          'bg-emerald-50/90 text-emerald-700 ring-1 ring-emerald-700/10 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600',
        activeIconBox: 'bg-emerald-600 text-white ring-1 ring-emerald-600',
        headerAccent: 'text-emerald-700',
        rowHover: 'hover:bg-emerald-50/55',
      };
    case 'Convert to PDF':
      return {
        iconBox:
          'bg-amber-50/95 text-amber-700 ring-1 ring-amber-700/10 group-hover:bg-amber-600 group-hover:text-white group-hover:ring-amber-600',
        activeIconBox: 'bg-amber-600 text-white ring-1 ring-amber-600',
        headerAccent: 'text-amber-700',
        rowHover: 'hover:bg-amber-50/55',
      };
    case 'Convert from PDF':
      return {
        iconBox:
          'bg-indigo-50/90 text-indigo-600 ring-1 ring-indigo-600/10 group-hover:bg-indigo-600 group-hover:text-white group-hover:ring-indigo-600',
        activeIconBox: 'bg-indigo-600 text-white ring-1 ring-indigo-600',
        headerAccent: 'text-indigo-600',
        rowHover: 'hover:bg-indigo-50/55',
      };
    case 'Edit, Sign & Security':
      return {
        iconBox:
          'bg-zinc-100 text-zinc-700 ring-1 ring-zinc-900/10 group-hover:bg-zinc-900 group-hover:text-white group-hover:ring-zinc-900',
        activeIconBox: 'bg-zinc-900 text-white ring-1 ring-zinc-900',
        headerAccent: 'text-zinc-800',
        rowHover: 'hover:bg-zinc-100/80',
      };
  }
}

function renderCategoryHeaderIcon(category: GenericPdfToolCategory) {
  const cls = 'w-3.5 h-3.5 shrink-0';
  switch (category) {
    case 'Organize & Pages':
      return <Layers className={cls} aria-hidden="true" />;
    case 'Optimize & Repair':
      return <Wrench className={cls} aria-hidden="true" />;
    case 'Convert to PDF':
      return <FileText className={cls} aria-hidden="true" />;
    case 'Convert from PDF':
      return <FileOutput className={cls} aria-hidden="true" />;
    case 'Edit, Sign & Security':
      return <ShieldCheck className={cls} aria-hidden="true" />;
  }
}

interface LegalHeaderProps {
  currentRoutePath: string;
  toolMode: WorkspaceToolMode;
  onNavigateToRoute: (route: string) => void;
  onSelectHome: () => void;
}

type ActiveDropdown = 'legal' | 'pdf' | null;

export const LegalHeader: React.FC<LegalHeaderProps> = ({
  currentRoutePath,
  toolMode,
  onNavigateToRoute,
  onSelectHome,
}) => {
  const [openDropdown, setOpenDropdown] = useState<ActiveDropdown>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobilePdfToolsOpen, setMobilePdfToolsOpen] = useState(false);
  const [pdfSearchQuery, setPdfSearchQuery] = useState('');
  const [mobilePdfSearchQuery, setMobilePdfSearchQuery] = useState('');
  const navContainerRef = useRef<HTMLElement | null>(null);
  const pdfSearchInputRef = useRef<HTMLInputElement | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);
  const suppressLeaveUntilRef = useRef<number>(0);

  const cleanRoute = normalizeMenuPath(currentRoutePath);
  const isGuidesActive = cleanRoute === '/guides' || cleanRoute.startsWith('/guides/');
  const isToolsMenuActive = isAnyLegalToolRouteActive(cleanRoute, toolMode);
  const isPdfToolsMenuActive = isAnyGenericPdfToolRouteActive(cleanRoute);

  const filteredPdfColumns = useMemo(
    () => filterGenericPdfMenuColumns(GENERIC_PDF_MEGA_MENU_COLUMNS, pdfSearchQuery),
    [pdfSearchQuery]
  );

  const filteredPdfItems = useMemo(
    () =>
      filteredPdfColumns.flatMap((col) =>
        col.items.map((item) => ({ category: col.category, item }))
      ),
    [filteredPdfColumns]
  );

  const filteredPdfCount = filteredPdfItems.length;

  const filteredMobilePdfColumns = useMemo(
    () => filterGenericPdfMenuColumns(GENERIC_PDF_MEGA_MENU_COLUMNS, mobilePdfSearchQuery),
    [mobilePdfSearchQuery]
  );

  const isPdfSearching = pdfSearchQuery.trim().length > 0;

  const clearHoverCloseTimer = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const closeAllDropdowns = () => {
    clearHoverCloseTimer();
    setOpenDropdown(null);
    setPdfSearchQuery('');
  };

  const openMenu = (menu: Exclude<ActiveDropdown, null>, viaButtonSwitch = false) => {
    clearHoverCloseTimer();
    if (viaButtonSwitch) {
      suppressLeaveUntilRef.current = Date.now() + 450;
    }
    setOpenDropdown((prev) => {
      if (prev !== menu) {
        hoverOpenedAtRef.current = Date.now();
        if (menu !== 'pdf') {
          setPdfSearchQuery('');
        }
      }
      return menu;
    });
  };

  const handleTriggerClick = (menu: Exclude<ActiveDropdown, null>) => {
    clearHoverCloseTimer();
    setOpenDropdown((prev) => {
      if (prev === menu && Date.now() - hoverOpenedAtRef.current < 350) {
        hoverOpenedAtRef.current = 0;
        return menu;
      }
      hoverOpenedAtRef.current = 0;
      if (prev === menu) {
        setPdfSearchQuery('');
        return null;
      }
      if (menu !== 'pdf') {
        setPdfSearchQuery('');
      }
      return menu;
    });
  };

  const scheduleCloseMenus = (sourceMenu: Exclude<ActiveDropdown, null>) => {
    clearHoverCloseTimer();
    if (Date.now() < suppressLeaveUntilRef.current) {
      return;
    }
    if (
      sourceMenu === 'pdf' &&
      (pdfSearchQuery.trim().length > 0 ||
        document.activeElement === pdfSearchInputRef.current)
    ) {
      return;
    }
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setOpenDropdown((prev) => {
        if (prev !== sourceMenu) {
          return prev;
        }
        setPdfSearchQuery('');
        return null;
      });
    }, 180);
  };

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
        setPdfSearchQuery('');
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setPdfSearchQuery('');
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      clearHoverCloseTimer();
    };
  }, []);

  const handleRouteClick = (route: string) => {
    setOpenDropdown(null);
    setPdfSearchQuery('');
    setMobilePdfSearchQuery('');
    setMobileMenuOpen(false);
    onNavigateToRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && isPdfSearching && filteredPdfItems.length > 0) {
      event.preventDefault();
      handleRouteClick(filteredPdfItems[0].item.route);
    }
  };

  const legalMenuOpen = openDropdown === 'legal';
  const pdfMenuOpen = openDropdown === 'pdf';

  return (
    <header className="sticky top-0 z-[55] bg-white/95 backdrop-blur-md border-b border-zinc-200/90">
      {/* Subtle backdrop scrim while a desktop mega-menu is open */}
      {(legalMenuOpen || pdfMenuOpen) && (
        <div
          aria-hidden="true"
          onClick={closeAllDropdowns}
          className="hidden md:block fixed inset-x-0 top-16 bottom-0 z-40 bg-zinc-950/[0.12] backdrop-blur-[1.5px] animate-mega-backdrop"
        />
      )}

      <div className="relative z-50 max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Left: Brand Wordmark + Primary Nav Links */}
        <div className="flex items-center gap-7 min-w-0">
          <a
            href="/"
            title="LegalBates Home"
            aria-label="LegalBates Home"
            onClick={(e) => {
              e.preventDefault();
              closeAllDropdowns();
              setMobileMenuOpen(false);
              onSelectHome();
            }}
            className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4 stroke-[2]" aria-hidden="true" />
            </span>
            <span>LegalBates</span>
          </a>

          {/* Primary Nav Links (Desktop) */}
          <nav
            ref={navContainerRef}
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-1"
          >
            {/* Dropdown 1: Legal Tools Mega-Menu */}
            <div
              className="relative"
              onMouseEnter={() => openMenu('legal')}
              onMouseLeave={() => scheduleCloseMenus('legal')}
            >
              <button
                type="button"
                aria-expanded={legalMenuOpen}
                aria-haspopup="true"
                aria-controls="legal-tools-mega-menu"
                onClick={() => handleTriggerClick('legal')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 ${
                  legalMenuOpen || isToolsMenuActive
                    ? 'text-blue-700 bg-blue-50/80'
                    : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100/80'
                }`}
              >
                <span>Legal Tools</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    legalMenuOpen ? 'rotate-180 text-blue-700' : 'text-zinc-400'
                  }`}
                  aria-hidden="true"
                />
              </button>

              {legalMenuOpen && (
                <div
                  id="legal-tools-mega-menu"
                  role="region"
                  aria-label="Legal Tools Directory"
                  onMouseEnter={() => openMenu('legal')}
                  onMouseLeave={() => scheduleCloseMenus('legal')}
                  className="absolute left-0 top-full pt-3 z-50 w-[min(92vw,780px)]"
                >
                  <div className="bg-white rounded-2xl ring-1 ring-zinc-950/[0.08] shadow-[0_24px_60px_-15px_rgba(9,9,11,0.16),0_4px_16px_-4px_rgba(9,9,11,0.06)] overflow-hidden animate-mega-menu">
                    {/* Top Header Strip */}
                    <div className="px-6 py-3.5 bg-gradient-to-b from-zinc-50/90 to-white border-b border-zinc-200/80 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-sm font-semibold text-zinc-950 tracking-tight">
                          Legal &amp; Discovery Suite
                        </span>
                        <span className="text-zinc-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-zinc-500">
                          Court-ready workflows for litigation teams
                        </span>
                      </div>
                      <span className="text-xs text-zinc-400 tabular-nums whitespace-nowrap shrink-0">
                        {LEGAL_MEGA_MENU_COLUMNS.reduce((sum, col) => sum + col.items.length, 0)} tools
                      </span>
                    </div>

                    {/* Columns */}
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                      {LEGAL_MEGA_MENU_COLUMNS.map((column) => (
                        <div key={column.id} className="space-y-3">
                          <div className="flex items-center justify-between px-2">
                            <p className="text-xs font-semibold tracking-tight text-zinc-900">
                              {column.id === 'discovery-redaction'
                                ? 'Discovery & Redaction'
                                : 'Court Filing & Exhibits'}
                            </p>
                            <span className="text-[11px] text-zinc-400 tabular-nums">
                              {column.items.length}
                            </span>
                          </div>
                          <ul className="space-y-1">
                            {column.items.map((item) => {
                              const isActive = isMegaMenuItemActive(
                                item,
                                cleanRoute,
                                toolMode
                              );
                              return (
                                <li key={item.id}>
                                  <a
                                    href={item.route}
                                    title={item.title}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      handleRouteClick(item.route);
                                    }}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={`group flex items-center justify-between gap-3 p-2.5 rounded-xl transition-all duration-150 ${
                                      isActive
                                        ? 'bg-blue-50/75 ring-1 ring-blue-200/80'
                                        : 'hover:bg-zinc-50/90'
                                    }`}
                                  >
                                    <div className="flex items-start gap-3 min-w-0">
                                      <span
                                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-all duration-150 ${
                                          isActive
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'bg-blue-50/90 text-blue-700 ring-1 ring-blue-600/10 group-hover:bg-blue-600 group-hover:text-white group-hover:ring-blue-600'
                                        }`}
                                      >
                                        {renderMegaMenuIcon(item.icon, 'w-4 h-4')}
                                      </span>
                                      <div className="min-w-0">
                                        <span className="block text-[13.5px] font-semibold text-zinc-950 leading-snug group-hover:text-blue-700 transition-colors">
                                          {item.title}
                                        </span>
                                        <span className="block text-xs text-zinc-500 mt-0.5 leading-snug">
                                          {item.description}
                                        </span>
                                      </div>
                                    </div>

                                    <ArrowUpRight
                                      className={`w-4 h-4 shrink-0 transition-all duration-150 ${
                                        isActive
                                          ? 'text-blue-600 opacity-100'
                                          : 'text-zinc-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-blue-600'
                                      }`}
                                      aria-hidden="true"
                                    />
                                  </a>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>

                    {/* Footer Strip */}
                    <div className="px-6 py-3 bg-zinc-50/90 border-t border-zinc-200/80 flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-2 text-zinc-500 min-w-0">
                        <Lock className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          Free zero-upload local processing · Built for court &amp; e-discovery compliance
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openMenu('pdf', true)}
                        className="group inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Explore 34 PDF Tools</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Dropdown 2: Stylish All PDF Tools Mega-Menu (34 Tools) */}
            <div
              className="relative"
              onMouseEnter={() => openMenu('pdf')}
              onMouseLeave={() => scheduleCloseMenus('pdf')}
            >
              <button
                type="button"
                aria-expanded={pdfMenuOpen}
                aria-haspopup="true"
                aria-controls="generic-pdf-tools-mega-menu"
                onClick={() => handleTriggerClick('pdf')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 ${
                  pdfMenuOpen || isPdfToolsMenuActive
                    ? 'text-blue-700 bg-blue-50/80'
                    : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100/80'
                }`}
              >
                <span>PDF Tools</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    pdfMenuOpen ? 'rotate-180 text-blue-700' : 'text-zinc-400'
                  }`}
                  aria-hidden="true"
                />
              </button>

              {pdfMenuOpen && (
                <div
                  id="generic-pdf-tools-mega-menu"
                  role="region"
                  aria-label="PDF Tools Directory"
                  onMouseEnter={() => openMenu('pdf')}
                  onMouseLeave={() => scheduleCloseMenus('pdf')}
                  className="fixed left-1/2 -translate-x-1/2 top-16 pt-3 z-50 w-[min(96vw,1240px)]"
                >
                  <div className="bg-white rounded-2xl ring-1 ring-zinc-950/[0.08] shadow-[0_24px_60px_-15px_rgba(9,9,11,0.16),0_4px_16px_-4px_rgba(9,9,11,0.06)] overflow-hidden animate-mega-menu">
                    {/* Top Editorial Header + Live Search Filter */}
                    <div className="px-6 py-3.5 bg-gradient-to-b from-zinc-50/95 to-white border-b border-zinc-200/80 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-sm font-semibold text-zinc-950 tracking-tight whitespace-nowrap">
                          PDF Tools
                        </span>
                        <span className="text-zinc-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs text-zinc-500 whitespace-nowrap">
                          {isPdfSearching ? (
                            <>
                              <span className="tabular-nums font-medium text-zinc-800">
                                {filteredPdfCount}
                              </span>{' '}
                              {filteredPdfCount === 1 ? 'match' : 'matches'} of{' '}
                              <span className="tabular-nums">34</span>
                            </>
                          ) : (
                            <>
                              <span className="tabular-nums">34</span> browser-native utilities
                            </>
                          )}
                        </span>
                      </div>

                      {/* Functional Quick Filter Input */}
                      <div className="relative w-full sm:w-72">
                        <Search
                          className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          ref={pdfSearchInputRef}
                          type="text"
                          value={pdfSearchQuery}
                          onChange={(e) => setPdfSearchQuery(e.target.value)}
                          onKeyDown={handleSearchKeyDown}
                          aria-label="Filter PDF tools"
                          placeholder="Find a tool (Merge, Word, OCR…)"
                          className="w-full h-9 pl-8.5 pr-8 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-900 placeholder:text-zinc-400 transition-all focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                        />
                        {isPdfSearching && (
                          <button
                            type="button"
                            onClick={() => {
                              setPdfSearchQuery('');
                              pdfSearchInputRef.current?.focus();
                            }}
                            aria-label="Clear tool filter"
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-md text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <X className="w-3 h-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Main Grid / Filtered Results */}
                    {filteredPdfItems.length === 0 ? (
                      <div className="px-6 py-12 text-center">
                        <div className="w-10 h-10 rounded-xl bg-zinc-100 text-zinc-500 flex items-center justify-center mx-auto mb-3">
                          <Search className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <p className="text-sm font-medium text-zinc-900">
                          No PDF tools match &ldquo;{pdfSearchQuery.trim()}&rdquo;
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                          Try searching by format or action such as Word, JPG, Compress, or Sign.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setPdfSearchQuery('');
                            pdfSearchInputRef.current?.focus();
                          }}
                          className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors cursor-pointer"
                        >
                          Clear search
                        </button>
                      </div>
                    ) : isPdfSearching ? (
                      /* Balanced 3-Column Filtered Search Results View */
                      <div className="p-6 max-h-[60vh] overflow-y-auto">
                        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {filteredPdfItems.map(({ category, item }) => {
                            const accent = getCategoryAccentStyle(category);
                            const isActive = cleanRoute === item.route;
                            const cleanSubtitle = item.subtitle.replace(/`/g, '');
                            return (
                              <li key={item.route}>
                                <a
                                  href={item.route}
                                  title={item.title}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleRouteClick(item.route);
                                  }}
                                  aria-current={isActive ? 'page' : undefined}
                                  className={`group h-full flex items-start justify-between gap-3 p-3.5 rounded-xl border transition-all duration-150 ${
                                    isActive
                                      ? 'border-blue-200 bg-blue-50/70'
                                      : `border-zinc-200/80 bg-white ${accent.rowHover} hover:border-zinc-300`
                                  }`}
                                >
                                  <div className="flex items-start gap-3 min-w-0">
                                    <span
                                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-all duration-150 ${
                                        isActive ? accent.activeIconBox : accent.iconBox
                                      }`}
                                    >
                                      {renderGenericPdfToolIcon(item.route, 'w-4 h-4')}
                                    </span>
                                    <div className="min-w-0">
                                      <span className="block text-[13.5px] font-semibold text-zinc-950 leading-snug truncate">
                                        {item.label}
                                      </span>
                                      <span className="block text-[11px] text-zinc-400 mt-0.5">
                                        {category}
                                      </span>
                                      <span className="block text-xs text-zinc-600 mt-1 leading-relaxed overflow-hidden line-clamp-2">
                                        {cleanSubtitle}
                                      </span>
                                    </div>
                                  </div>
                                  <ArrowUpRight
                                    className="w-4 h-4 text-zinc-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-blue-600 transition-all duration-150 shrink-0 mt-0.5"
                                    aria-hidden="true"
                                  />
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ) : (
                      /* Default 5-Column Editorial Mega-Menu */
                      <div className="grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-zinc-100">
                        {filteredPdfColumns.map((col) => {
                          const accent = getCategoryAccentStyle(col.category);
                          return (
                            <div
                              key={col.category}
                              className="px-3.5 py-5 first:lg:pl-5 last:lg:pr-5 min-w-0 flex flex-col"
                            >
                              <div className="flex items-center justify-between gap-2 px-2 pb-3 mb-1.5 border-b border-zinc-100">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className={accent.headerAccent}>
                                    {renderCategoryHeaderIcon(col.category)}
                                  </span>
                                  <p className="text-[12px] font-semibold tracking-tight text-zinc-900 truncate">
                                    {col.category}
                                  </p>
                                </div>
                                <span className="text-[11px] font-medium text-zinc-400 tabular-nums shrink-0">
                                  {col.items.length}
                                </span>
                              </div>

                              <ul className="space-y-0.5">
                                {col.items.map((item) => {
                                  const isActive = cleanRoute === item.route;
                                  return (
                                    <li key={item.route}>
                                      <a
                                        href={item.route}
                                        title={item.title}
                                        onClick={(e) => {
                                          e.preventDefault();
                                          handleRouteClick(item.route);
                                        }}
                                        aria-current={isActive ? 'page' : undefined}
                                        className={`group flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-xl text-[13px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 ${
                                          isActive
                                            ? 'bg-blue-50/85 text-blue-700 font-semibold ring-1 ring-blue-200/80'
                                            : `font-medium text-zinc-700 hover:text-zinc-950 ${accent.rowHover}`
                                        }`}
                                      >
                                        <span className="flex items-center gap-2 min-w-0">
                                          <span
                                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all duration-150 ${
                                              isActive ? accent.activeIconBox : accent.iconBox
                                            }`}
                                          >
                                            {renderGenericPdfToolIcon(item.route, 'w-3.5 h-3.5')}
                                          </span>
                                          <span className="truncate">{item.label}</span>
                                        </span>

                                        <ArrowUpRight
                                          className={`w-3.5 h-3.5 shrink-0 transition-all duration-150 ${
                                            isActive
                                              ? 'text-blue-600 opacity-100'
                                              : 'text-zinc-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-zinc-700'
                                          }`}
                                          aria-hidden="true"
                                        />
                                      </a>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Sleek Editorial Footer Strip */}
                    <div className="px-6 py-3 bg-zinc-50/90 border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-2 text-zinc-500 min-w-0">
                        <Lock className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          Free zero-upload local processing · Files stay strictly in browser RAM
                        </span>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <button
                          type="button"
                          onClick={() => openMenu('legal', true)}
                          className="font-medium text-zinc-600 hover:text-zinc-950 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Switch to Legal Tools
                        </button>
                        <span className="h-3.5 w-px bg-zinc-200" aria-hidden="true" />
                        <a
                          href="/tools"
                          title="All Legal and General PDF Tools"
                          onClick={(e) => {
                            e.preventDefault();
                            handleRouteClick('/tools');
                          }}
                          className="group inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
                        >
                          <span>Full directory</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Guides Link */}
            <a
              href="/guides"
              title="Legal PDF Guides"
              onClick={(e) => {
                e.preventDefault();
                handleRouteClick('/guides');
              }}
              aria-current={isGuidesActive ? 'page' : undefined}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isGuidesActive
                  ? 'text-blue-700 bg-blue-50/80'
                  : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100/80'
              }`}
            >
              Guides
            </a>
          </nav>
        </div>

        {/* Right: Utility Links + Contact CTA + Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <nav
            aria-label="Utility Navigation"
            className="hidden lg:flex items-center gap-1 mr-1"
          >
            {HEADER_UTILITY_LINKS.map((item) => {
              const isActive = cleanRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={item.route}
                  title={item.title}
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteClick(item.route);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-2.5 py-1.5 rounded-lg text-sm transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'font-semibold text-zinc-950 bg-zinc-100'
                      : 'font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <a
            href="/contact"
            title="Contact LegalBates"
            onClick={(e) => {
              e.preventDefault();
              handleRouteClick('/contact');
            }}
            className="hidden sm:inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg px-4 py-2 transition-colors whitespace-nowrap shrink-0"
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle Navigation Menu"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-zinc-200 bg-white px-4 py-5 space-y-5 max-h-[82vh] overflow-y-auto shadow-xl animate-mega-menu"
        >
          {/* Mobile Accordion for All 34 Generic PDF Tools */}
          <div className="rounded-2xl border border-zinc-200/90 bg-zinc-50/60 overflow-hidden">
            <button
              type="button"
              aria-expanded={mobilePdfToolsOpen}
              onClick={() => setMobilePdfToolsOpen((prev) => !prev)}
              className="w-full min-h-[48px] flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-100/70 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span className="block text-sm font-semibold text-zinc-950 leading-tight">
                    PDF Tools
                  </span>
                  <span className="block text-xs text-zinc-500 mt-0.5">
                    34 browser-native utilities
                  </span>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-zinc-500 transition-transform duration-150 shrink-0 ${
                  mobilePdfToolsOpen ? 'rotate-180 text-blue-700' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {mobilePdfToolsOpen && (
              <div className="px-3.5 pb-4 pt-2 space-y-4 bg-white border-t border-zinc-200/80">
                {/* Mobile Search Filter */}
                <div className="relative">
                  <Search
                    className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={mobilePdfSearchQuery}
                    onChange={(e) => setMobilePdfSearchQuery(e.target.value)}
                    aria-label="Filter PDF tools on mobile"
                    placeholder="Find a PDF tool…"
                    className="w-full h-10 pl-8.5 pr-8 rounded-xl border border-zinc-200 bg-zinc-50/50 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                  />
                  {mobilePdfSearchQuery.trim().length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMobilePdfSearchQuery('')}
                      aria-label="Clear mobile tool filter"
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md text-zinc-400 hover:text-zinc-700 flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {filteredMobilePdfColumns.length === 0 ? (
                  <div className="py-4 text-center text-xs text-zinc-500">
                    No tools match &ldquo;{mobilePdfSearchQuery.trim()}&rdquo;.
                  </div>
                ) : (
                  filteredMobilePdfColumns.map((col) => {
                    const accent = getCategoryAccentStyle(col.category);
                    return (
                      <div key={col.category} className="space-y-2">
                        <div className="flex items-center justify-between px-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className={accent.headerAccent}>
                              {renderCategoryHeaderIcon(col.category)}
                            </span>
                            <p className="text-xs font-semibold text-zinc-900 tracking-tight">
                              {col.category}
                            </p>
                          </div>
                          <span className="text-[11px] text-zinc-400 tabular-nums">
                            {col.items.length}
                          </span>
                        </div>
                        <ul className="grid grid-cols-2 gap-1.5">
                          {col.items.map((item) => {
                            const isActive = cleanRoute === item.route;
                            return (
                              <li key={item.route}>
                                <a
                                  href={item.route}
                                  title={item.title}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleRouteClick(item.route);
                                  }}
                                  aria-current={isActive ? 'page' : undefined}
                                  className={`group min-h-[44px] flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs transition-colors ${
                                    isActive
                                      ? 'border-blue-200 bg-blue-50/80 text-blue-700 font-semibold'
                                      : 'border-zinc-200/80 bg-white text-zinc-800 font-medium hover:bg-zinc-50'
                                  }`}
                                >
                                  <span
                                    className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                                      isActive ? accent.activeIconBox : accent.iconBox
                                    }`}
                                  >
                                    {renderGenericPdfToolIcon(item.route, 'w-3.5 h-3.5')}
                                  </span>
                                  <span className="truncate">{item.shortLabel}</span>
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {LEGAL_MEGA_MENU_COLUMNS.map((column) => (
            <div key={column.id} className="space-y-2.5">
              <p className="text-xs font-semibold tracking-tight text-zinc-900 px-1">
                {column.id === 'discovery-redaction'
                  ? 'Discovery & Redaction'
                  : 'Court Filing & Exhibits'}
              </p>
              <ul className="space-y-1.5">
                {column.items.map((item) => {
                  const isActive = isMegaMenuItemActive(item, cleanRoute, toolMode);
                  return (
                    <li key={item.id}>
                      <a
                        href={item.route}
                        title={item.title}
                        onClick={(e) => {
                          e.preventDefault();
                          handleRouteClick(item.route);
                        }}
                        className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-colors ${
                          isActive
                            ? 'border-blue-200 bg-blue-50/50'
                            : 'border-zinc-200/80 bg-white hover:bg-zinc-50'
                        }`}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isActive
                                ? 'bg-blue-600 text-white'
                                : 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/10'
                            }`}
                          >
                            {renderMegaMenuIcon(item.icon, 'w-4 h-4')}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-sm font-semibold text-zinc-950 leading-snug">
                              {item.title}
                            </span>
                            <span className="block text-xs text-zinc-600 mt-0.5 leading-snug">
                              {item.description}
                            </span>
                          </div>
                        </div>
                        <ArrowUpRight
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-blue-600' : 'text-zinc-400'
                          }`}
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div className="pt-4 border-t border-zinc-200 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <a
                href="/guides"
                title="Legal PDF Guides"
                onClick={(e) => {
                  e.preventDefault();
                  handleRouteClick('/guides');
                }}
                className="px-3 py-2.5 rounded-xl border border-zinc-200 text-sm font-medium text-zinc-800 text-center hover:bg-zinc-50"
              >
                Guides
              </a>
              {HEADER_UTILITY_LINKS.filter((item) => item.route !== '/sitemap').map((item) => (
                <a
                  key={item.route}
                  href={item.route}
                  title={item.title}
                  onClick={(e) => {
                    e.preventDefault();
                    handleRouteClick(item.route);
                  }}
                  className="px-3 py-2.5 rounded-xl border border-zinc-200 text-sm font-medium text-zinc-800 text-center hover:bg-zinc-50"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <a
              href="/contact"
              title="Contact LegalBates"
              onClick={(e) => {
                e.preventDefault();
                handleRouteClick('/contact');
              }}
              className="w-full inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl px-4 py-2.5 transition-colors"
            >
              Contact
            </a>
          </div>
        </div>
      )}
    </header>
  );
};

