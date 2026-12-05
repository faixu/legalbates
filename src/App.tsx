import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { PageLayout } from './components/PageLayout';
import { HomePage } from './pages/HomePage';
import { BatesStampCourtExhibitsPage } from './pages/BatesStampCourtExhibitsPage';
import { DiscoveryProductionBatesNumberingPage } from './pages/DiscoveryProductionBatesNumberingPage';
import { RedactSsnAndPiiPdfPage } from './pages/RedactSsnAndPiiPdfPage';
import { ConfidentialStampPdfPage } from './pages/ConfidentialStampPdfPage';
import { FinancialDocumentRedactionPage } from './pages/FinancialDocumentRedactionPage';
import { HipaaMedicalRecordsRedactionPage } from './pages/HipaaMedicalRecordsRedactionPage';
import { ParalegalExhibitGeneratorPage } from './pages/ParalegalExhibitGeneratorPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/TermsOfServicePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

function App() {
  return (
    <Routes>
      <Route element={<PageLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/bates-stamp-court-exhibits" element={<BatesStampCourtExhibitsPage />} />
        <Route path="/discovery-production-bates-numbering" element={<DiscoveryProductionBatesNumberingPage />} />
        <Route path="/redact-ssn-and-pii-pdf" element={<RedactSsnAndPiiPdfPage />} />
        <Route path="/confidential-stamp-pdf" element={<ConfidentialStampPdfPage />} />
        <Route path="/financial-document-redaction" element={<FinancialDocumentRedactionPage />} />
        <Route path="/hipaa-medical-records-redaction" element={<HipaaMedicalRecordsRedactionPage />} />
        <Route path="/paralegal-exhibit-generator" element={<ParalegalExhibitGeneratorPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms-of-service" element={<TermsOfServicePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>
    </Routes>
  );
}

export default App;