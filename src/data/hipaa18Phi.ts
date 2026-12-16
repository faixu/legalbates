/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Official HIPAA Safe Harbor De-Identification 18 Identifiers Checklist (45 CFR § 164.514(b)(2)).
 */

export interface HipaaIdentifierItem {
  number: number;
  label: string;
  examples: string;
  autoDetected: boolean;
}

export const HIPAA_SAFE_HARBOR_18_IDENTIFIERS: readonly HipaaIdentifierItem[] = [
  { number: 1, label: 'Names', examples: 'Patient, relative, employer, or household member names', autoDetected: true },
  { number: 2, label: 'Geographic subdivisions smaller than a State', examples: 'Street address, city, county, precinct, or 5-digit ZIP code', autoDetected: false },
  { number: 3, label: 'Dates (except year) directly related to an individual', examples: 'Birth date, admission date, discharge date, death date, ages > 89', autoDetected: true },
  { number: 4, label: 'Telephone numbers', examples: 'Home, mobile, work, or emergency contact voice lines', autoDetected: true },
  { number: 5, label: 'Vehicle identifiers and serial numbers', examples: 'VINs, license plate numbers, or registration tags', autoDetected: false },
  { number: 6, label: 'Fax numbers', examples: 'Clinical or referring office facsimile numbers', autoDetected: true },
  { number: 7, label: 'Device identifiers and serial numbers', examples: 'Implantable device serials or equipment UDI tags', autoDetected: true },
  { number: 8, label: 'Email addresses', examples: 'Patient portal or personal contact email addresses', autoDetected: true },
  { number: 9, label: 'Web Universal Resource Locators (URLs)', examples: 'Patient-specific portal URLs or personal web addresses', autoDetected: false },
  { number: 10, label: 'Social Security numbers', examples: 'Full 9-digit SSNs or unmasked last-four identifiers in PHI', autoDetected: true },
  { number: 11, label: 'Internet Protocol (IP) addresses', examples: 'Telehealth session or patient portal IPv4 / IPv6 logs', autoDetected: false },
  { number: 12, label: 'Medical record numbers (MRNs)', examples: 'Hospital chart IDs, clinic MRNs, or encounter numbers', autoDetected: true },
  { number: 13, label: 'Biometric identifiers', examples: 'Fingerprints, retinal scans, or voiceprints', autoDetected: false },
  { number: 14, label: 'Health plan beneficiary numbers', examples: 'Medicare MBI, Medicaid IDs, or private member policy numbers', autoDetected: true },
  { number: 15, label: 'Full-face photographs and comparable images', examples: 'Patient intake photos or clinical wound images showing faces', autoDetected: false },
  { number: 16, label: 'Account numbers', examples: 'Patient billing accounts, guarantor accounts, or payment card IDs', autoDetected: true },
  { number: 17, label: 'Any other unique identifying number, characteristic, or code', examples: 'Internal tracking barcodes or case-specific codes', autoDetected: false },
  { number: 18, label: 'Certificate or license numbers', examples: 'Driver license numbers, professional licenses, or birth certs', autoDetected: false },
] as const;

export function summarizeHipaaChecklist(checkedNumbers: readonly number[]): {
  totalCount: number;
  checkedCount: number;
  percentComplete: number;
  allVerified: boolean;
} {
  const uniqueChecked = new Set(
    checkedNumbers.filter((n) => Number.isInteger(n) && n >= 1 && n <= 18)
  );
  const totalCount = HIPAA_SAFE_HARBOR_18_IDENTIFIERS.length;
  const checkedCount = uniqueChecked.size;
  return {
    totalCount,
    checkedCount,
    percentComplete: Math.round((checkedCount / totalCount) * 100),
    allVerified: checkedCount === totalCount,
  };
}
