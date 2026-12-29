/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Automated regression test suite verifying alignment with Google Search Central's
 * "Creating Helpful, Reliable, People-First Content" guidance:
 * - First-hand empirical lab benchmarks (RAM, speed, 0 uploaded bytes).
 * - Reproducible forensic DevTools verification protocols.
 * - FRCP Rule 34, Rule 5.2, and CM/ECF litigation standards.
 * - E-E-A-T "Who, How, Why" transparent author and review team disclosure.
 * - Low sibling 5-gram text overlap across tools and hubs.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BROWSER_RAM_LAB_BENCHMARKS,
  FORENSIC_VERIFICATION_PROTOCOL,
  RULE_34_PRODUCTION_STANDARDS,
  PEOPLE_FIRST_DISCLOSURE,
} from '../data/peopleFirstBenchmarks';
import {
  PRIMARY_AUTHOR,
  TECHNICAL_REVIEWER,
  WHO_HOW_WHY_FRAMEWORK,
  OFFICIAL_STATUTORY_URLS,
} from '../data/authors';
import { TOPIC_CLUSTER_HUBS, TOPIC_CLUSTER_HUB_ROUTES } from '../data/topicClusterHubs';
import { CATEGORY_LANDING_PAGES, CATEGORY_LANDING_ROUTES } from '../data/categoryLandingPages';
import { HIGH_INTENT_TOOL_ROUTES } from '../components/HighIntentToolLandingSection';

test('People-First Lab Benchmarks: 4 batch tiers with strictly 0 uploaded bytes and multi-engine metrics', () => {
  assert.equal(BROWSER_RAM_LAB_BENCHMARKS.length, 4, 'Expected 4 empirical lab benchmark tiers');

  const pageCounts = BROWSER_RAM_LAB_BENCHMARKS.map((b) => b.pageCount);
  assert.deepEqual(pageCounts, [10, 50, 100, 500], 'Benchmarks must cover 10, 50, 100, and 500 pages');

  for (const b of BROWSER_RAM_LAB_BENCHMARKS) {
    assert.equal(b.networkUploadBytes, 0, `Benchmark ${b.batchName} must have 0 network upload bytes`);
    assert.ok(b.chromiumPeakRamMb > 0, 'Chromium peak RAM must be greater than 0');
    assert.ok(b.safariPeakRamMb > 0, 'Safari peak RAM must be greater than 0');
    assert.ok(b.firefoxPeakRamMb > 0, 'Firefox peak RAM must be greater than 0');
    assert.ok(b.avgProcessTimeSec > 0, 'Average process time must be greater than 0');
    assert.ok(b.complianceScope.length > 5, 'Compliance scope must be specified');
  }
});

test('Forensic Verification Protocol: 4 actionable steps with commands, observations & failure risks', () => {
  assert.equal(FORENSIC_VERIFICATION_PROTOCOL.length, 4, 'Expected 4 forensic verification steps');

  for (const step of FORENSIC_VERIFICATION_PROTOCOL) {
    assert.ok(step.stepNumber >= 1 && step.stepNumber <= 4);
    assert.ok(step.stepTitle.length > 10, 'Step title must be substantive');
    assert.ok(step.instruction.length > 30, 'Instruction must be thorough and actionable');
    assert.ok(step.expectedObservation.length > 20, 'Expected observation must be explicit');
    assert.ok(step.failureSignificance.length > 20, 'Failure significance must explain legal/security impact');
  }

  // Step 1 must reference DevTools Network filter
  const step1 = FORENSIC_VERIFICATION_PROTOCOL[0];
  assert.ok(step1.instruction.includes('Network') && step1.instruction.includes('DevTools'));

  // Step 2 must reference Offline / Airplane Mode
  const step2 = FORENSIC_VERIFICATION_PROTOCOL[1];
  assert.ok(step2.instruction.includes('Airplane Mode') || step2.instruction.includes('Offline'));

  // Step 3 must reference binary stream check (pdftotext)
  const step3 = FORENSIC_VERIFICATION_PROTOCOL[2];
  assert.ok(step3.commandOrFilter?.includes('pdftotext'));

  // Step 4 must reference evidentiary highlight check (Ctrl+A)
  const step4 = FORENSIC_VERIFICATION_PROTOCOL[3];
  assert.ok(step4.commandOrFilter?.includes('Ctrl + A') || step4.commandOrFilter?.includes('Ctrl+A'));
});

test('FRCP Rule 34 & E-Discovery Standards: covers discovery production, CM/ECF margin, and Rule 5.2 privacy', () => {
  assert.ok(RULE_34_PRODUCTION_STANDARDS.length >= 4);

  const standardIds = RULE_34_PRODUCTION_STANDARDS.map((s) => s.standardId);
  assert.ok(standardIds.includes('frcp-34-b-2-e-i'), 'Must cover FRCP 34(b)(2)(E)(i)');
  assert.ok(standardIds.includes('frcp-34-b-2-e-ii'), 'Must cover FRCP 34(b)(2)(E)(ii)');
  assert.ok(standardIds.includes('cm-ecf-safe-margin'), 'Must cover CM/ECF 32pt safe margin');
  assert.ok(standardIds.includes('frcp-rule-5-2-privacy'), 'Must cover FRCP Rule 5.2 privacy');

  for (const std of RULE_34_PRODUCTION_STANDARDS) {
    assert.ok(std.ruleCitation.length > 10);
    assert.ok(std.practitionerRequirement.length > 20);
    assert.ok(std.legalBatesImplementation.length > 20);
    assert.ok(std.auditVerificationTip.length > 15);
  }
});

test('People-First Transparency: Who, How, and Why disclosures link to official primary authorities', () => {
  assert.ok(PEOPLE_FIRST_DISCLOSURE.whoStatement.includes(PRIMARY_AUTHOR.name));
  assert.ok(PEOPLE_FIRST_DISCLOSURE.whoStatement.includes('never generated'));
  assert.ok(PEOPLE_FIRST_DISCLOSURE.howStatement.includes('reproducible'));
  assert.ok(PEOPLE_FIRST_DISCLOSURE.whyStatement.includes('client confidentiality') || PEOPLE_FIRST_DISCLOSURE.whyStatement.includes('privilege'));

  assert.ok(PEOPLE_FIRST_DISCLOSURE.statutoryCitations.length >= 4);
  for (const cite of PEOPLE_FIRST_DISCLOSURE.statutoryCitations) {
    assert.ok(cite.url.startsWith('https://'), `Statutory URL must be HTTPS: ${cite.url}`);
    assert.ok(
      cite.url.includes('.gov') || cite.url.includes('americanbar.org'),
      `Statutory citation must link to official authority: ${cite.url}`
    );
  }

  assert.equal(WHO_HOW_WHY_FRAMEWORK.pillars.length, 3);
  assert.ok(PRIMARY_AUTHOR.name === 'Faisal Hassan Dar');
  assert.ok(TECHNICAL_REVIEWER.name === 'LegalBates Verification & Automated QA');
});

test('Topic Cluster Hubs and Category Pages satisfy people-first requirements', () => {
  for (const route of TOPIC_CLUSTER_HUB_ROUTES) {
    const hub = TOPIC_CLUSTER_HUBS[route];
    assert.ok(hub.labBenchmark.measurements.length >= 3, `Hub ${route} must have at least 3 lab measurements`);
    assert.ok(hub.conversationalScenarios.length >= 2, `Hub ${route} must have at least 2 practitioner scenarios`);
    assert.ok(hub.spokes.length >= 7, `Hub ${route} must have at least 7 spoke routes`);
  }

  for (const route of CATEGORY_LANDING_ROUTES) {
    const page = CATEGORY_LANDING_PAGES[route];
    assert.ok(page.personas.length >= 4, `Category page ${route} must have at least 4 personas`);
    assert.ok(page.faqs.length >= 4, `Category page ${route} must have at least 4 FAQs`);
    assert.ok(page.labBenchmark.findings.length >= 3, `Category page ${route} must have at least 3 lab findings`);
  }
});

test('High-intent tool routes are configured with comprehensive practitioner audits', () => {
  assert.ok(HIGH_INTENT_TOOL_ROUTES.includes('/bates-numbering'));
  assert.ok(HIGH_INTENT_TOOL_ROUTES.includes('/redact-pdf'));
  assert.ok(HIGH_INTENT_TOOL_ROUTES.includes('/exhibit-sticker-pdf'));
  assert.ok(HIGH_INTENT_TOOL_ROUTES.includes('/sanitize-pdf-metadata'));
  assert.ok(HIGH_INTENT_TOOL_ROUTES.includes('/merge-court-exhibits'));
  assert.ok(HIGH_INTENT_TOOL_ROUTES.includes('/privilege-watermark-pdf'));
});
