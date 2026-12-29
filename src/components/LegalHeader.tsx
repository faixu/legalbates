import React, { useEffect, useRef, useState } from 'react';
import {
  AlignLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  ChevronDown,
  FileSpreadsheet,
  FileX2,
  FolderPlus,
  Hash,
  Lock,
  Maximize2,
  Menu,
  Minimize2,
  Scale,
  ScanLine,
  ScanSearch,
  Scissors,
  ShieldCheck,
  Sparkles,
  Stamp,
  X,
} from 'lucide-react';
import type { WorkspaceToolMode } from '../utils/legalWorkflows';
import {
  HEADER_UTILITY_LINKS,
  LEGAL_MEGA_MENU_COLUMNS,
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
    case 'minimize':
      return <Minimize2 className={className} aria-hidden="true" />;
    case 'scan-search':
      return <ScanSearch className={className} aria-hidden="true" />;
    case 'file-spreadsheet':
      return <FileSpreadsheet className={className} aria-hidden="true" />;
    case 'align-left':
      return <AlignLeft className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'stamp':
      return <Stamp className={className} aria-hidden="true" />;
  }
}

interface LegalHeaderProps {
  currentRoutePath: string;
  toolMode: WorkspaceToolMode;
  onNavigateToRoute: (route: string) => void;
  onSelectHome: () => void;
}

export const LegalHeader: React.FC<LegalHeaderProps> = ({
  currentRoutePath,
  toolMode,
  onNavigateToRoute,
  onSelectHome,
}) => {
  const [legalMenuOpen, setLegalMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuScrollState, setMenuScrollState] = useState({
    top: 0,
    thumbHeightPct: 65,
    canScroll: false,
  });
  const navContainerRef = useRef<HTMLElement | null>(null);
  const menuScrollerRef = useRef<HTMLDivElement | null>(null);
  const menuTrackRef = useRef<HTMLDivElement | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);

  const syncMenuScrollState = () => {
    const el = menuScrollerRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);
    const canScroll = maxScroll > 2;
    const thumbHeightPct = canScroll
      ? Math.max(20, Math.min(92, (clientHeight / scrollHeight) * 100))
      : 100;
    const maxThumbTop = 100 - thumbHeightPct;
    const top = canScroll ? (scrollTop / maxScroll) * maxThumbTop : 0;
    setMenuScrollState({ top, thumbHeightPct, canScroll });
  };

  useEffect(() => {
    if (!legalMenuOpen) return;
    const rafId = window.requestAnimationFrame(syncMenuScrollState);
    window.addEventListener('resize', syncMenuScrollState);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncMenuScrollState);
    };
  }, [legalMenuOpen]);

  const handleTrackClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const el = menuScrollerRef.current;
    const track = menuTrackRef.current;
    if (!el || !track || event.target !== track) return;
    const rect = track.getBoundingClientRect();
    const clickRatio = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    el.scrollTo({
      top: clickRatio * (el.scrollHeight - el.clientHeight),
      behavior: 'smooth',
    });
  };

  const handleThumbPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const el = menuScrollerRef.current;
    const track = menuTrackRef.current;
    if (!el || !track) return;
    const startY = event.clientY;
    const startScrollTop = el.scrollTop;
    const maxScroll = el.scrollHeight - el.clientHeight;
    const trackHeight = track.getBoundingClientRect().height;
    const thumbHeightPx = (menuScrollState.thumbHeightPct / 100) * trackHeight;
    const usableTrack = Math.max(1, trackHeight - thumbHeightPx);

    const handleMove = (moveEvent: PointerEvent) => {
      const deltaY = moveEvent.clientY - startY;
      el.scrollTop = startScrollTop + (deltaY / usableTrack) * maxScroll;
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const cleanRoute = normalizeMenuPath(currentRoutePath);
  const isGuidesActive = cleanRoute === '/guides' || cleanRoute.startsWith('/guides/');
  const isToolsMenuActive = isAnyLegalToolRouteActive(cleanRoute, toolMode);
  const isBatesActive = cleanRoute === '/bates-numbering' || cleanRoute === '/bates-stamp-pdf';
  const isRedactActive = cleanRoute === '/redact-pdf';
  const isExhibitsActive = cleanRoute === '/exhibit-sticker-pdf';

  const clearHoverCloseTimer = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const closeAllDropdowns = () => {
    clearHoverCloseTimer();
    setLegalMenuOpen(false);
  };

  const openLegalMenu = () => {
    clearHoverCloseTimer();
    setLegalMenuOpen((prev) => {
      if (!prev) {
        hoverOpenedAtRef.current = Date.now();
      }
      return true;
    });
  };

  const handleLegalTriggerClick = () => {
    clearHoverCloseTimer();
    setLegalMenuOpen((prev) => {
      if (prev && Date.now() - hoverOpenedAtRef.current < 350) {
        hoverOpenedAtRef.current = 0;
        return true;
      }
      hoverOpenedAtRef.current = 0;
      return !prev;
    });
  };

  const scheduleCloseLegalMenu = () => {
    clearHoverCloseTimer();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setLegalMenuOpen(false);
    }, 180);
  };

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        setLegalMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLegalMenuOpen(false);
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
    setLegalMenuOpen(false);
    setMobileMenuOpen(false);
    onNavigateToRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-[55] bg-white/95 backdrop-blur-md border-b border-zinc-200/90">
      {/* Subtle backdrop scrim while desktop Legal Tools mega-menu is open */}
      {legalMenuOpen && (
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
              onMouseEnter={openLegalMenu}
              onMouseLeave={scheduleCloseLegalMenu}
            >
              <button
                type="button"
                aria-expanded={legalMenuOpen}
                aria-haspopup="true"
                aria-controls="legal-tools-mega-menu"
                onClick={handleLegalTriggerClick}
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
                  onMouseEnter={openLegalMenu}
                  onMouseLeave={scheduleCloseLegalMenu}
                  className="absolute left-0 top-full pt-3 z-50 w-[min(92vw,780px)]"
                >
                  <div className="bg-white rounded-2xl ring-1 ring-zinc-950/[0.08] shadow-[0_24px_60px_-15px_rgba(9,9,11,0.16),0_4px_16px_-4px_rgba(9,9,11,0.06)] overflow-hidden flex flex-col max-h-[min(calc(100vh-5.5rem),540px)] animate-mega-menu">
                    {/* Top Header Strip */}
                    <div className="shrink-0 px-6 py-3.5 bg-gradient-to-b from-zinc-50/90 to-white border-b border-zinc-200/80 flex items-center justify-between gap-4">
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

                    {/* Scrollable Columns + Always-Visible Interactive Scrollbar */}
                    <div className="relative flex-1 min-h-0 flex">
                      <div
                        ref={menuScrollerRef}
                        onScroll={syncMenuScrollState}
                        className="flex-1 min-h-0 overflow-y-auto overscroll-contain pl-6 pr-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                      >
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

                      {menuScrollState.canScroll && (
                        <div
                          ref={menuTrackRef}
                          role="scrollbar"
                          aria-label="Scroll Legal Tools list"
                          aria-orientation="vertical"
                          aria-controls="legal-tools-mega-menu"
                          aria-valuenow={Math.round(menuScrollState.top)}
                          aria-valuemin={0}
                          aria-valuemax={Math.round(100 - menuScrollState.thumbHeightPct)}
                          onClick={handleTrackClick}
                          className="absolute right-2 top-3 bottom-3 w-2 rounded-full bg-zinc-100 border border-zinc-200/80 cursor-pointer"
                        >
                          <div
                            onPointerDown={handleThumbPointerDown}
                            className="absolute left-0 right-0 rounded-full bg-zinc-400 hover:bg-zinc-500 active:bg-zinc-600 transition-colors cursor-grab active:cursor-grabbing"
                            style={{
                              top: `${menuScrollState.top}%`,
                              height: `${menuScrollState.thumbHeightPct}%`,
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Footer Strip */}
                    <div className="shrink-0 px-6 py-3 bg-zinc-50/90 border-t border-zinc-200/80 flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-2 text-zinc-500 min-w-0">
                        <Lock className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          Free zero-upload local processing · Built for court &amp; e-discovery compliance
                        </span>
                      </div>
                      <a
                        href="/bates-numbering"
                        title="Free Bates Numbering Tool"
                        onClick={(e) => {
                          e.preventDefault();
                          handleRouteClick('/bates-numbering');
                        }}
                        className="group inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Open Bates Numbering Tool</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Direct Legal Workflow Links */}
            <a
              href="/bates-numbering"
              title="Free Bates Numbering Tool"
              onClick={(e) => {
                e.preventDefault();
                handleRouteClick('/bates-numbering');
              }}
              aria-current={isBatesActive ? 'page' : undefined}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isBatesActive
                  ? 'text-blue-700 bg-blue-50/80'
                  : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100/80'
              }`}
            >
              Bates Numbering
            </a>

            <a
              href="/redact-pdf"
              title="Permanent PDF Redaction Tool"
              onClick={(e) => {
                e.preventDefault();
                handleRouteClick('/redact-pdf');
              }}
              aria-current={isRedactActive ? 'page' : undefined}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isRedactActive
                  ? 'text-blue-700 bg-blue-50/80'
                  : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100/80'
              }`}
            >
              Redaction
            </a>

            <a
              href="/exhibit-sticker-pdf"
              title="PDF Exhibit Sticker Tool"
              onClick={(e) => {
                e.preventDefault();
                handleRouteClick('/exhibit-sticker-pdf');
              }}
              aria-current={isExhibitsActive ? 'page' : undefined}
              className={`hidden xl:inline-flex px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isExhibitsActive
                  ? 'text-blue-700 bg-blue-50/80'
                  : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100/80'
              }`}
            >
              Exhibits
            </a>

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

