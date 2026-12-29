import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  COOKIE_CONSENT_EVENT,
  COOKIE_INVENTORY,
  ConsentDecision,
  applyCookieConsentDecision,
  readCookieConsent,
} from '../utils/cookieConsent';

interface CookieConsentBannerProps {
  onNavigate: (route: string) => void;
  openDetailsSignal?: number;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onNavigate,
  openDetailsSignal = 0,
}) => {
  const [decision, setDecision] = useState<ConsentDecision>(() => readCookieConsent());
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    const syncDecision = () => {
      setDecision(readCookieConsent());
    };
    window.addEventListener(COOKIE_CONSENT_EVENT, syncDecision);
    window.addEventListener('storage', syncDecision);
    return () => {
      window.removeEventListener(COOKIE_CONSENT_EVENT, syncDecision);
      window.removeEventListener('storage', syncDecision);
    };
  }, []);

  useEffect(() => {
    if (openDetailsSignal > 0) {
      setDetailsOpen(true);
    }
  }, [openDetailsSignal]);

  useEffect(() => {
    if (!detailsOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDetailsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [detailsOpen]);

  const handleDecision = (next: 'accepted' | 'declined') => {
    applyCookieConsentDecision(next);
    setDecision(next);
    setDetailsOpen(false);
  };

  const handleOpenPrivacy = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setDetailsOpen(false);
    onNavigate('/privacy');
  };

  const statusLabel =
    decision === 'accepted'
      ? 'Analytics accepted'
      : decision === 'declined'
      ? 'Analytics declined'
      : 'Not yet decided (analytics blocked)';

  return (
    <>
      {decision === 'pending' && !detailsOpen && (
        <aside
          role="region"
          aria-label="Cookie consent"
          data-testid="cookie-consent-banner"
          className="fixed bottom-3 inset-x-3 sm:bottom-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[min(960px,calc(100vw-2rem))] z-50 rounded-xl border border-zinc-200 bg-white/95 backdrop-blur-sm shadow-lg"
        >
          <div className="px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-6">
            <p className="text-xs sm:text-[13px] leading-relaxed text-zinc-700">
              <strong className="font-semibold text-zinc-950">LegalBates</strong> processes PDFs
              strictly in local browser memory. We use opt-in Google Analytics for aggregate site
              metrics and first-party storage for your preferences; see our Privacy Policy for
              third-party Google AdSense cookie disclosures. Analytics fires only after you accept.{' '}
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => setDetailsOpen(true)}
                  className="font-medium text-blue-700 hover:text-blue-800 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 rounded-sm cursor-pointer"
                >
                  Cookie details
                </button>
                <span aria-hidden="true" className="text-zinc-400">
                  ·
                </span>
                <a
                  href="/privacy"
                  title="Read LegalBates Privacy Policy"
                  onClick={handleOpenPrivacy}
                  className="font-medium text-blue-700 hover:text-blue-800 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 rounded-sm"
                >
                  Privacy policy
                </a>
              </span>
            </p>

            <div className="flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleDecision('declined')}
                className="min-h-10 sm:min-h-9 px-3.5 py-2 text-xs font-semibold text-zinc-700 bg-white border border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-1 cursor-pointer"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => handleDecision('accepted')}
                className="min-h-10 sm:min-h-9 px-4 py-2 text-xs font-semibold text-white bg-zinc-950 hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 cursor-pointer"
              >
                Accept
              </button>
            </div>
          </div>
        </aside>
      )}

      {detailsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-details-heading"
          data-testid="cookie-details-modal"
          className="fixed inset-0 z-50 bg-zinc-950/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setDetailsOpen(false);
            }
          }}
        >
          <div className="bg-white border border-zinc-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 sm:px-6 border-b border-zinc-200 flex items-start justify-between gap-4">
              <div>
                <h2
                  id="cookie-details-heading"
                  className="text-base font-semibold text-zinc-950 tracking-tight"
                >
                  Cookie &amp; First-Party Storage Details
                </h2>
                <p className="text-xs text-zinc-600 mt-1">
                  Current status: <span className="font-medium text-zinc-900">{statusLabel}</span>
                </p>
              </div>
              <button
                type="button"
                aria-label="Close cookie details"
                onClick={() => setDetailsOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-4 sm:px-6 overflow-y-auto space-y-4">
              <p className="text-xs sm:text-[13px] text-zinc-700 leading-relaxed">
                Your PDF documents and evidence photos always stay inside local browser memory and
                are never uploaded or shared with analytics or advertising services. Google
                Analytics fires only after you click Accept; third-party Google AdSense cookie
                disclosures and opt-out links are detailed in our Privacy Policy.
              </p>

              <div className="border border-zinc-200 rounded-xl overflow-hidden">
                <div className="divide-y divide-zinc-200">
                  {COOKIE_INVENTORY.map((item) => (
                    <div key={item.id} className="p-3.5 sm:p-4 bg-white">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <span className="font-mono text-xs font-semibold text-zinc-950">
                          {item.name}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          {item.category} · {item.storageType} · {item.retention}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">{item.purpose}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 sm:px-6 border-t border-zinc-200 bg-zinc-50 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <a
                href="/privacy"
                title="Read full LegalBates Privacy Policy"
                onClick={handleOpenPrivacy}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm self-start sm:self-auto"
              >
                Read full Privacy policy
              </a>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleDecision('declined')}
                  className="min-h-10 sm:min-h-9 px-3.5 py-2 text-xs font-semibold text-zinc-700 bg-white border border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 cursor-pointer"
                >
                  Decline analytics
                </button>
                <button
                  type="button"
                  onClick={() => handleDecision('accepted')}
                  className="min-h-10 sm:min-h-9 px-4 py-2 text-xs font-semibold text-white bg-zinc-950 hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
                >
                  Accept analytics
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
