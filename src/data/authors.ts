/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Centralized E-E-A-T editorial authorship, technical review team profiles,
 * verification policy, and official government (.gov) statutory source URLs.
 * Credentials reflect verifiable software engineering & legal-tech domain
 * expertise without fabricated attorney licenses or bar numbers.
 */

export interface EditorialProfile {
  id: string;
  schemaId: string;
  name: string;
  role: string;
  shortRole: string;
  credentials: string;
  bio: string;
  profileUrl: string;
  sameAs: string[];
}

export const OFFICIAL_STATUTORY_URLS = {
  FRCP_RULE_5_2:
    'https://www.uscourts.gov/rules-policies/current-rules-practice-procedure/federal-rules-civil-procedure',
  FRE_RULE_901_902:
    'https://www.uscourts.gov/rules-policies/current-rules-practice-procedure/federal-rules-evidence',
  HIPAA_SAFE_HARBOR:
    'https://www.hhs.gov/hipaa/for-professionals/privacy/special-topics/de-identification/index.html',
  ABA_RULE_1_6:
    'https://www.americanbar.org/groups/professional_responsibility/publications/model_rules_of_professional_conduct/rule_1_6_confidentiality_of_information/',
} as const;

export const EDITORIAL_DATES = {
  publishedIso: '2026-12-07',
  updatedIso: '2026-12-14',
  updatedLabel: 'December 14, 2026',
  reviewedIso: '2026-12-10',
  reviewedLabel: 'December 10, 2026',
} as const;

export const PRIMARY_AUTHOR: EditorialProfile = {
  id: 'faisal-hassan-dar',
  schemaId: 'https://www.legalbates.com/#lead-engineer',
  name: 'Faisal Hassan Dar',
  role: 'Lead Legal PDF Systems Engineer — LegalBates Editorial Team',
  shortRole: 'Lead Legal PDF Systems Engineer',
  credentials:
    'Architect of LegalBates client-side pdf-lib, pdfjs-dist, and HTML5 Canvas processing pipeline; specializes in FRCP Rule 5.2 raster burn-in redaction, Rule 34 continuous Bates pagination, and PDF/XMP container sanitization.',
  bio: 'Faisal Hassan Dar leads engineering and technical documentation for LegalBates, focusing on zero-upload browser PDF manipulation, cryptographic-free local RAM isolation, and verifiable text-stream destruction.',
  profileUrl: '/about',
  sameAs: [
    'https://github.com/faixu',
    'https://github.com/faixu/legal-pdf-tools',
  ],
};

export const TECHNICAL_REVIEWER: EditorialProfile = {
  id: 'legalbates-review-team',
  schemaId: 'https://www.legalbates.com/#editorial-review-team',
  name: 'LegalBates Technical & Workflow Review Team',
  role: 'Security, eDiscovery & Redaction Verification QA',
  shortRole: 'Technical & Workflow Review QA',
  credentials:
    'Automated and manual QA group verifying Ctrl+A / Ctrl+F / pdftotext UTF-8 text-layer elimination, Document Info / XMP packet clearing, and primary .gov statutory citation accuracy.',
  bio: 'Every LegalBates guide, hub, and comparison matrix undergoes pre-publication technical verification against live pdf-lib binary fixtures and official U.S. Courts and HHS regulatory documentation.',
  profileUrl: '/about',
  sameAs: ['https://www.legalbates.com/about'],
};

export const EDITORIAL_REVIEW_POLICY = {
  heading: 'Editorial Review & Technical Accuracy Policy',
  summary:
    'All technical guides, statutory summaries, and tool benchmarks on LegalBates are authored by PDF systems engineers and cross-checked against primary government sources (uscourts.gov and hhs.gov) plus automated binary PDF regression tests before publication.',
  standards: [
    'Verifiable Engine Claims: Every technical claim regarding raster burn-in, XMP XML deletion, or continuous Bates range tracking is backed by unit and container inspection tests.',
    'Primary Statutory Anchoring: References to FRCP Rule 5.2, FRE 901/902, and HIPAA Safe Harbor 45 CFR § 164.514 link directly to official U.S. Courts and HHS guidance.',
    'Clear Legal-Utility Boundary: LegalBates publishes software workflow documentation and engineering benchmarks—not attorney-client legal advice. Confirm local court e-filing rules with licensed counsel.',
  ],
} as const;
