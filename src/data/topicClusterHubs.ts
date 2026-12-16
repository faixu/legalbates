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
    eyebrow: 'Bates Numbering Practice Hub · Complete Workflow Guide',
    architectureSummary:
      'Every Bates numbering tool and guide on LegalBates is tailored to a specific litigation stage—from quick single-file stamping and court exhibit presets to multi-document Rule 34 discovery batches. Use the workflow matrix below to open the tool or reference guide that matches your filing.',
    ctaLabel: 'Open Bates Numbering Tool',
    ctaRoute: '/bates-numbering',
    secondaryCtaLabel: 'Open 3-PDF Sample Batch Guide',
    secondaryCtaRoute: '/guides/how-to-add-bates-numbers-to-pdf',
    sisterHubLabel: 'Explore PDF Redaction Practice Hub',
    sisterHubRoute: '/pdf-redaction-guide',
    spokes: [
      {
        route: '/bates-numbering',
        anchorLabel: 'Bates Numbering Tool & Bates Stamp PDF',
        intentTier: 'Canonical Hub Tool',
        targetIntent: '6-digit sequential discovery & Bates stamping',
        differentiationRole:
          'Canonical LegalBates Bates stamping and sequential discovery workspace with PLTF-000001 defaults, continuous multi-file batching, and Chain-of-Custody logs.',
        whenToUse:
          'You want to add Bates labels, apply sequential discovery numbering, or stamp any single or multi-PDF production.',
      },
      {
        route: '/bates-stamp-pdf',
        anchorLabel: 'Single-File Corner Bates Stamper',
        intentTier: 'Interactive Tool',
        targetIntent: 'Custom corner styling & white backing pill',
        differentiationRole:
          'Focused browser Bates stamper with custom prefix, suffix, any corner anchor, and white backing pill.',
        whenToUse:
          'You want custom corner placement or white-backing contrast styling on an exhibit PDF.',
      },
      {
        route: '/bates-stamp-court-exhibits',
        anchorLabel: 'Court Exhibit Bates Preset (EXH-0001)',
        intentTier: 'Practice Preset',
        targetIntent: 'Court exhibit & CM/ECF filing',
        differentiationRole:
          'Locks EXH- prefix, 4-digit padding, Times-Roman 11pt, and bottom-right placement to clear top CM/ECF stamps.',
        whenToUse:
          'You are filing motion appendices or trial exhibits on federal CM/ECF or state e-filing portals.',
      },
      {
        route: '/discovery-productions',
        anchorLabel: 'Discovery Productions Batch Workflow',
        intentTier: 'Practice Preset',
        targetIntent: 'FRCP Rule 34 multi-file batching',
        differentiationRole:
          'Configures PROD- prefix with 7-digit padding, multi-file continuous carry-over, and Chain-of-Custody PDF log.',
        whenToUse:
          'You are producing multi-document Rule 34 discovery volumes requiring range tracking across PDFs.',
      },
      {
        route: '/guides/bates-numbering-best-practices',
        anchorLabel: 'Bates Numbering Best Practices',
        intentTier: 'Standards Guide',
        targetIntent: 'Firm-wide formatting & margin rules',
        differentiationRole:
          'Authoritative convention guide covering 6-8 digit padding rules, 36pt margins, and protective legends.',
        whenToUse:
          'You want firm-wide discovery protocol rules before stamping a large litigation production.',
      },
      {
        route: '/guides/bates-numbering-without-adobe-acrobat',
        anchorLabel: 'Bates Numbering Without Adobe Acrobat',
        intentTier: 'Workflow Guide',
        targetIntent: 'Browser stamping without desktop licenses',
        differentiationRole:
          'Walkthrough replacing paid Acrobat Pro Bates tools with offline local browser processing.',
        whenToUse:
          'You need to stamp exhibits on Windows, macOS, or Chromebook without an Acrobat license.',
      },
      {
        route: '/guides/how-to-add-bates-numbers-to-pdf',
        anchorLabel: 'How to Add Bates Numbers to PDF',
        intentTier: 'Interactive Tutorial',
        targetIntent: 'Step-by-step practice with sample files',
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
    eyebrow: 'PDF Redaction Practice Hub · Complete Workflow Guide',
    architectureSummary:
      'Different filings require different redaction presets—from general contract blackouts and FRCP Rule 5.2 PII screening to HIPAA Safe Harbor medical records and financial statements. Use the matrix below to launch the redaction workspace or verification guide suited to your document.',
    ctaLabel: 'Open 300-DPI PDF Redactor',
    ctaRoute: '/redact-pdf',
    secondaryCtaLabel: 'Open Redaction Verification Guide',
    secondaryCtaRoute: '/guides/how-to-check-if-pdf-is-properly-redacted',
    sisterHubLabel: 'Explore Bates Numbering Practice Hub',
    sisterHubRoute: '/bates-numbering-guide',
    spokes: [
      {
        route: '/redact-pdf',
        anchorLabel: 'Permanent PDF Redaction (300 DPI)',
        intentTier: 'Interactive Tool',
        targetIntent: 'General 300-DPI burn-in redaction',
        differentiationRole:
          'Core general-purpose 300-DPI HTML5 Canvas burn-in redactor destroying underlying vector text streams.',
        whenToUse:
          'You want full manual control plus general PII scanning on contracts, exhibits, or mixed discovery.',
      },
      {
        route: '/redact-text-in-pdf',
        anchorLabel: 'Redact Text in PDF Permanently',
        intentTier: 'Interactive Tool',
        targetIntent: 'Removing selectable PDF text',
        differentiationRole:
          'Focuses on searching and erasing selectable characters instead of unsafe blur filters or black shape overlays.',
        whenToUse:
          'You need to purge specific text strings, SSNs, or addresses from searchable text-based PDFs.',
      },
      {
        route: '/redact-ssn-pii-pdf',
        anchorLabel: 'FRCP 5.2 SSN & PII Redaction Preset',
        intentTier: 'Statutory Preset',
        targetIntent: 'FRCP Rule 5.2 SSN & personal data',
        differentiationRole:
          'Pre-arms automated US SSN, Aadhaar, phone, and email detection with offline raster flattening for court dockets.',
        whenToUse:
          'You are filing tax returns, W-2s, or financial affidavits publicly under FRCP Rule 5.2.',
      },
      {
        route: '/hipaa-compliant-pdf-redaction',
        anchorLabel: 'HIPAA Safe Harbor PDF Redaction',
        intentTier: 'Healthcare Preset',
        targetIntent: 'HIPAA Safe Harbor 18 PHI identifiers',
        differentiationRole:
          'Targets 45 CFR § 164.514(b)(2) Safe Harbor 18 PHI identifiers including MRNs, dates, and beneficiary numbers.',
        whenToUse:
          'You need healthcare Safe Harbor de-identification with zero cloud BAA exposure.',
      },
      {
        route: '/financial-redaction',
        anchorLabel: 'Financial & Bank Account Redaction',
        intentTier: 'Practice Preset',
        targetIntent: 'Bank statements, routing & account numbers',
        differentiationRole:
          'Pre-configures financial regex patterns for IBANs, ABA routing codes, SWIFT/BICs, and account digits.',
        whenToUse:
          'You are producing wire ledgers, bank statements, or loan schedules in discovery.',
      },
      {
        route: '/tools/redact-medical-records-pdf',
        anchorLabel: 'Medical Records Redaction Workspace',
        intentTier: 'Dedicated Clinical Tool',
        targetIntent: 'Hospital charts & scanned clinic notes',
        differentiationRole:
          'Dedicated medical chart workspace pairing automated PHI scanning with manual review tips for handwritten intake notes.',
        whenToUse:
          'You are preparing hospital discharge summaries or scanned clinic charts for IMEs or litigation.',
      },
      {
        route: '/guides/why-black-boxes-fail-pdf-redaction',
        anchorLabel: 'Why Black Boxes Fail PDF Redaction',
        intentTier: 'Forensic Walkthrough',
        targetIntent: 'Inspecting & preventing redaction leaks',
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
