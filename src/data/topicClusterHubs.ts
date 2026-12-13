/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Canonical Pillar Hub definitions for Bates Numbering (/bates-numbering-guide)
 * and PDF Redaction (/pdf-redaction-guide) with 7 differentiated spoke pages each.
 */

export type TopicClusterHubRoute = '/bates-numbering-guide' | '/pdf-redaction-guide';

export interface ClusterSpokeEntry {
  route: string;
  anchorLabel: string;
  intentTier: string;
  targetIntent: string;
  differentiationRole: string;
  whenToUse: string;
}

export interface TopicClusterHubDefinition {
  route: TopicClusterHubRoute;
  eyebrow: string;
  architectureSummary: string;
  ctaLabel: string;
  ctaRoute: string;
  secondaryCtaLabel: string;
  secondaryCtaRoute: string;
  sisterHubLabel: string;
  sisterHubRoute: TopicClusterHubRoute;
  spokes: ClusterSpokeEntry[];
  bestPractices: Array<{
    title: string;
    detail: string;
  }>;
}

export const TOPIC_CLUSTER_HUB_ROUTES: TopicClusterHubRoute[] = [
  '/bates-numbering-guide',
  '/pdf-redaction-guide',
];

export const TOPIC_CLUSTER_HUBS: Record<TopicClusterHubRoute, TopicClusterHubDefinition> = {
  '/bates-numbering-guide': {
    route: '/bates-numbering-guide',
    eyebrow: 'Bates Numbering Topic Cluster · Canonical Hub & Spoke Map',
    architectureSummary:
      'Every Bates-related page on LegalBates serves a distinct litigation intent so general stamping tools, court exhibit presets, discovery batching workflows, and practitioner rules never compete for the same query. Use the differentiation matrix below to launch the exact spoke matching your filing stage.',
    ctaLabel: 'Open Bates Stamp PDF Workspace',
    ctaRoute: '/bates-stamp-pdf',
    secondaryCtaLabel: 'Open 3-PDF Sample Batch Guide',
    secondaryCtaRoute: '/guides/how-to-add-bates-numbers-to-pdf',
    sisterHubLabel: 'Explore PDF Redaction Pillar Hub',
    sisterHubRoute: '/pdf-redaction-guide',
    spokes: [
      {
        route: '/bates-stamp-pdf',
        anchorLabel: 'Bates Stamp PDF Tool',
        intentTier: 'Transactional Utility',
        targetIntent: 'bates stamp pdf online free',
        differentiationRole:
          'Primary browser Bates stamper with custom prefix, suffix, any corner anchor, and white backing pill.',
        whenToUse:
          'You need immediate single- or multi-file stamping with custom styling and fonts.',
      },
      {
        route: '/bates-numbering',
        anchorLabel: 'Sequential Bates Numbering Tool',
        intentTier: 'Transactional Utility',
        targetIntent: 'bates numbering',
        differentiationRole:
          'Pre-configured with PLTF-000001 six-digit sequential discovery numbering and index logging.',
        whenToUse:
          'You want standard 6-digit zero-padded plaintiff or defendant discovery numbering out of the box.',
      },
      {
        route: '/bates-stamp-court-exhibits',
        anchorLabel: 'Court Exhibit Bates Preset (EXH-0001)',
        intentTier: 'Practice Preset',
        targetIntent: 'bates stamp court exhibits online free',
        differentiationRole:
          'Locks EXH- prefix, 4-digit padding, Times-Roman 11pt, and bottom-right placement to clear top CM/ECF stamps.',
        whenToUse:
          'You are filing motion appendices or trial exhibits on federal CM/ECF or state e-filing portals.',
      },
      {
        route: '/discovery-productions',
        anchorLabel: 'Discovery Productions Batch Workflow',
        intentTier: 'Practice Preset',
        targetIntent: 'frcp rule 34 discovery production batching',
        differentiationRole:
          'Configures PROD- prefix with 7-digit padding, multi-file continuous carry-over, and Chain-of-Custody PDF log.',
        whenToUse:
          'You are producing multi-document Rule 34 discovery volumes requiring range tracking across PDFs.',
      },
      {
        route: '/guides/bates-numbering-best-practices',
        anchorLabel: 'Bates Numbering Best Practices',
        intentTier: 'Standards Guide',
        targetIntent: 'bates numbering best practices',
        differentiationRole:
          'Authoritative convention guide covering 6-8 digit padding rules, 36pt margins, and protective legends.',
        whenToUse:
          'You want firm-wide discovery protocol rules before stamping a large litigation production.',
      },
      {
        route: '/guides/bates-numbering-without-adobe-acrobat',
        anchorLabel: 'Bates Numbering Without Adobe Acrobat',
        intentTier: 'Alternative Guide',
        targetIntent: 'adobe bates numbering alternative free',
        differentiationRole:
          'Walkthrough replacing paid Acrobat Pro Bates tools with offline local browser processing.',
        whenToUse:
          'You need to stamp exhibits on Windows, macOS, or Chromebook without an Acrobat license.',
      },
      {
        route: '/guides/how-to-add-bates-numbers-to-pdf',
        anchorLabel: 'How to Add Bates Numbers to PDF',
        intentTier: 'Interactive Tutorial',
        targetIntent: 'how to add bates numbers to pdf',
        differentiationRole:
          'Hands-on tutorial featuring a downloadable 3-PDF DEF- sample batch, footer relocation simulator, and range log.',
        whenToUse:
          'You want to practice continuous numbering across multiple documents using sample files first.',
      },
    ],
    bestPractices: [
      {
        title: 'Standardize Prefix + Zero-Padding Width Before Volume 1',
        detail:
          'Pick a party-specific prefix (PLTF-, DEF-, EXH-) and 6-8 digit padding (PLTF-000001) so Windows Explorer, macOS Finder, and Relativity sort pages lexicographically.',
      },
      {
        title: 'Reserve Bottom-Right 32pt–36pt Clearance for CM/ECF',
        detail:
          'Federal CM/ECF and state e-filing headers stamp across the top margin on submission. Placing Bates labels in bottom-right 32pt–36pt safe margins avoids docket stamp collisions.',
      },
      {
        title: 'Redact Before Stamping — Never Stamp Over Unredacted PII',
        detail:
          'Apply permanent 300-DPI raster redaction first so SSNs and PHI are destroyed before applying crisp vector Bates stamps across the final production set.',
      },
    ],
  },
  '/pdf-redaction-guide': {
    route: '/pdf-redaction-guide',
    eyebrow: 'PDF Redaction Topic Cluster · Canonical Hub & Spoke Map',
    architectureSummary:
      'To avoid keyword overlap between general blackout tools, statutory FRCP Rule 5.2 presets, HIPAA Safe Harbor de-identification, banking workflows, and forensic verification guides, LegalBates separates each redaction use case into a specialized spoke page.',
    ctaLabel: 'Open 300-DPI PDF Redactor',
    ctaRoute: '/redact-pdf',
    secondaryCtaLabel: 'Open Redaction Verification Guide',
    secondaryCtaRoute: '/guides/how-to-check-if-pdf-is-properly-redacted',
    sisterHubLabel: 'Explore Bates Numbering Pillar Hub',
    sisterHubRoute: '/bates-numbering-guide',
    spokes: [
      {
        route: '/redact-pdf',
        anchorLabel: 'Permanent PDF Redaction (300 DPI)',
        intentTier: 'Transactional Utility',
        targetIntent: 'redact pdf',
        differentiationRole:
          'Core general-purpose 300-DPI HTML5 Canvas burn-in redactor destroying underlying vector text streams.',
        whenToUse:
          'You want full manual control plus general PII scanning on contracts, exhibits, or mixed discovery.',
      },
      {
        route: '/redact-text-in-pdf',
        anchorLabel: 'Redact Text in PDF Permanently',
        intentTier: 'Transactional Utility',
        targetIntent: 'redact text in pdf',
        differentiationRole:
          'Focuses on searching and erasing selectable characters instead of unsafe blur filters or black shape overlays.',
        whenToUse:
          'You need to purge specific text strings, SSNs, or addresses from searchable text-based PDFs.',
      },
      {
        route: '/redact-ssn-pii-pdf',
        anchorLabel: 'FRCP 5.2 SSN & PII Redaction Preset',
        intentTier: 'Statutory Preset',
        targetIntent: 'permanent ssn redaction pdf offline',
        differentiationRole:
          'Pre-arms automated US SSN, Aadhaar, phone, and email detection with offline raster flattening for court dockets.',
        whenToUse:
          'You are filing tax returns, W-2s, or financial affidavits publicly under FRCP Rule 5.2.',
      },
      {
        route: '/hipaa-compliant-pdf-redaction',
        anchorLabel: 'HIPAA Safe Harbor PDF Redaction',
        intentTier: 'Healthcare Preset',
        targetIntent: 'hipaa compliant pdf redaction tool free',
        differentiationRole:
          'Targets 45 CFR § 164.514(b)(2) Safe Harbor 18 PHI identifiers including MRNs, dates, and beneficiary numbers.',
        whenToUse:
          'You need healthcare Safe Harbor de-identification with zero cloud BAA exposure.',
      },
      {
        route: '/financial-redaction',
        anchorLabel: 'Financial & Bank Account Redaction',
        intentTier: 'Practice Preset',
        targetIntent: 'redact bank account aba swift iban pdf',
        differentiationRole:
          'Pre-configures financial regex patterns for IBANs, ABA routing codes, SWIFT/BICs, and account digits.',
        whenToUse:
          'You are producing wire ledgers, bank statements, or loan schedules in discovery.',
      },
      {
        route: '/tools/redact-medical-records-pdf',
        anchorLabel: 'Medical Records Redaction Workspace',
        intentTier: 'Dedicated Clinical Tool',
        targetIntent: 'redact medical records pdf',
        differentiationRole:
          'Dedicated medical chart workspace pairing automated PHI scanning with manual review tips for handwritten intake notes.',
        whenToUse:
          'You are preparing hospital discharge summaries or scanned clinic charts for IMEs or litigation.',
      },
      {
        route: '/guides/why-black-boxes-fail-pdf-redaction',
        anchorLabel: 'Why Black Boxes Fail PDF Redaction',
        intentTier: 'Forensic Walkthrough',
        targetIntent: 'how to redact a pdf',
        differentiationRole:
          'Technical breakdown of annotation overlay leaks featuring an interactive mock court exhibit walkthrough.',
        whenToUse:
          'You want proof of why PDF overlays fail Ctrl+A tests and how to inspect exports before filing.',
      },
    ],
    bestPractices: [
      {
        title: 'Never Rely on Annotation Shapes or Reversible Blurs',
        detail:
          'Standard PDF annotation rectangles cover text visually only; Ctrl+A and pdftotext recover hidden characters immediately. Always raster-flatten redacted pages.',
      },
      {
        title: 'Manually Inspect Handwritten Intake Forms & Scanned Margins',
        detail:
          'Regex detection reads embedded text streams only. Review every page preview and draw manual boxes over cursive signatures, scanned DOBs, and faxed margin barcodes.',
      },
      {
        title: 'Strip Document Info & XMP Metadata on Every Redacted Export',
        detail:
          'EHR print drivers and Word exports often store patient or author names in /Author, /Title, and /Metadata XMP streams. Keep XMP sanitization enabled before production.',
      },
    ],
  },
};

export function isTopicClusterHubRoute(route: string): route is TopicClusterHubRoute {
  const clean = (route || '/').replace(/\/+$/, '').toLowerCase();
  return clean === '/bates-numbering-guide' || clean === '/pdf-redaction-guide';
}
