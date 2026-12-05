import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface SEOProps {
  title: string;
  description: string;
  canonicalPath: string;
  structuredData?: object;
  noIndex?: boolean;
}

const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://legalbates.com';

export function SEO({
  title,
  description,
  canonicalPath,
  structuredData,
  noIndex = false,
}: SEOProps) {
  const location = useLocation();
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;

  useEffect(() => {
    document.title = title;

    const updateMeta = (name: string, content: string, property = false) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let meta = document.querySelector<HTMLMetaElement>(selector);
      if (!meta) {
        meta = document.createElement('meta');
        if (property) meta.setAttribute('property', name);
        else meta.setAttribute('name', name);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    updateMeta('description', description);
    updateMeta('robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    updateMeta('og:title', title, true);
    updateMeta('og:description', description, true);
    updateMeta('og:url', canonicalUrl, true);
    updateMeta('og:type', 'website', true);
    updateMeta('twitter:card', 'summary_large_image', true);
    updateMeta('twitter:title', title, true);
    updateMeta('twitter:description', description, true);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    if (structuredData) {
      let script = document.querySelector<HTMLScriptElement>('#page-structured-data');
      if (!script) {
        script = document.createElement('script');
        script.id = 'page-structured-data';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(structuredData);
    }
  }, [title, description, canonicalUrl, structuredData, noIndex]);

  return null;
}

interface FAQItem {
  question: string;
  answer: string;
}

export function generateFAQStructuredData(faqs: FAQItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function generateSoftwareApplicationStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'LegalBates',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Cloud',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
    description: 'Zero-upload legal PDF utility for Bates stamping, permanent redaction, and metadata sanitization. All processing runs client-side in browser RAM.',
    url: SITE_URL,
    featureList: [
      'Bates Numbering with Live Preview',
      'Permanent 200-DPI Flattened Redaction',
      'Metadata Sanitization',
      'PII Auto-Detection (SSN, Phone, Email)',
      'Custom Keyword Redaction',
      'Zero-Upload Privacy Guarantee',
    ],
  };
}