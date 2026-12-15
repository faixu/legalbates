(function () {
  var CATALOG = [
    { title: 'Bates Stamp PDF Tool', url: '/bates-stamp-pdf', category: 'Core Tool', keywords: 'bates stamp number prefix suffix pagination litigation pdf' },
    { title: 'Automatic Bates Numbering Online', url: '/bates-numbering', category: 'Core Tool', keywords: 'bates numbering sequential pltf zero padded discovery' },
    { title: 'Permanent PDF Redaction (300 DPI)', url: '/redact-pdf', category: 'Core Tool', keywords: 'redact blackout permanent 300 dpi flatten raster ssn pii' },
    { title: 'PDF Metadata & XMP Sanitizer', url: '/sanitize-pdf-metadata', category: 'Core Tool', keywords: 'metadata xmp strip remove author creator pieceinfo exif scrub' },
    { title: 'Court Exhibit Stamp & Defendant Stickers', url: '/court-exhibits', category: 'Legal Preset', keywords: 'court exhibit sticker defendant plaintiff stamp tab slip sheet' },
    { title: 'Merge Court Exhibits with Slip-Sheets', url: '/merge-court-exhibits', category: 'Core Tool', keywords: 'merge combine exhibits binder toc bookmarks slip sheets' },
    { title: 'Redact Medical Records PDF (HIPAA Safe Harbor)', url: '/tools/redact-medical-records-pdf', category: 'Healthcare Preset', keywords: 'hipaa medical records phi safe harbor 18 identifiers patient chart' },
    { title: 'Redact Bank Statements & Financial PDFs', url: '/financial-redaction', category: 'Financial Preset', keywords: 'bank statement financial routing iban swift account redact' },
    { title: 'FRCP Rule 5.2 SSN & PII Redaction', url: '/redact-ssn-pii-pdf', category: 'Legal Preset', keywords: 'ssn pii frcp rule 5.2 social security tax return redact' },
    { title: 'Repair Corrupted & Malformed PDF Structure', url: '/repair-pdf', category: 'PDF Utility', keywords: 'repair corrupted malformed xref eof broken pdf fix' },
    { title: 'Discovery Productions Batch Workflow', url: '/discovery-productions', category: 'Legal Preset', keywords: 'discovery production batch rule 34 chain of custody certificate' },
    { title: 'Split Discovery PDF by Bates Range', url: '/split-discovery-pdf', category: 'Core Tool', keywords: 'split divide discovery exhibit bates range bookmarks' },
    { title: 'Privilege Watermark PDF (Confidential / AEO)', url: '/privilege-watermark-pdf', category: 'Core Tool', keywords: 'watermark confidential attorneys eyes only aeo protective order' },
    { title: 'Normalize PDF Margins to US Letter', url: '/normalize-pdf-margins', category: 'Core Tool', keywords: 'normalize margins us letter landscape portrait resize' },
    { title: 'Evidence Photo Prep & EXIF Stripper', url: '/evidence-photo-prep', category: 'Core Tool', keywords: 'evidence photo exif gps strip image to pdf court' },
    { title: 'OCR PDF (Local Browser Text Layer)', url: '/ocr-pdf', category: 'PDF Utility', keywords: 'ocr searchable text scan tesseract browser local' },
    { title: 'Merge PDF Files Locally', url: '/merge-pdf', category: 'PDF Utility', keywords: 'merge join combine pdf files' },
    { title: 'Split PDF Pages', url: '/split-pdf', category: 'PDF Utility', keywords: 'split extract pages pdf' },
    { title: 'Compress PDF Locally', url: '/compress-pdf', category: 'PDF Utility', keywords: 'compress shrink reduce pdf file size cm ecf limit' },
    { title: 'Flatten PDF Forms & Annotations', url: '/flatten-pdf', category: 'PDF Utility', keywords: 'flatten form fields annotations signatures pdf' },
    { title: 'Bates Numbering Practice Hub', url: '/bates-numbering-guide', category: 'Practice Hub', keywords: 'bates guide hub workflow matrix how to' },
    { title: 'PDF Redaction Practice Hub', url: '/pdf-redaction-guide', category: 'Practice Hub', keywords: 'redaction guide hub hipaa frcp workflow matrix' },
    { title: 'All Legal PDF Practice Guides', url: '/guides', category: 'Guides', keywords: 'guides tutorials best practices documentation' },
    { title: '31 Legal PDF How-To Questions & Answers', url: '/guides/legal-pdf-how-to-questions', category: 'Guide', keywords: 'faq questions answers how to bates redact metadata' },
    { title: 'Why Black Boxes Fail in PDF Redaction', url: '/guides/why-black-boxes-fail-pdf-redaction', category: 'Guide', keywords: 'black box overlay leak ctrl a copy paste redaction fail' },
    { title: 'How to Add Bates Numbers to PDF', url: '/guides/how-to-add-bates-numbers-to-pdf', category: 'Guide', keywords: 'tutorial sample batch add bates numbers pdf' },
    { title: 'LegalBates vs. Adobe Acrobat Pro', url: '/compare/legalbates-vs-adobe-acrobat', category: 'Comparison', keywords: 'compare adobe acrobat pro alternative free' },
    { title: 'Compare All Legal PDF Tools Matrix', url: '/compare/all-tools', category: 'Comparison', keywords: 'compare smallpdf ilovepdf foxit xodo logikcull everlaw adobe' },
    { title: '2026 Client-Side PDF Security Report', url: '/research/state-of-client-side-pdf-security-2026', category: 'Research', keywords: 'research report security 2026 client side browser ram' },
    { title: 'About LegalBates', url: '/about', category: 'Company', keywords: 'about faisal architecture privacy verification github' },
    { title: 'Contact Support & Engineering', url: '/contact', category: 'Company', keywords: 'contact support email bug report security disclosure' },
    { title: 'HTML Sitemap (All Tools & Guides)', url: '/sitemap', category: 'Directory', keywords: 'sitemap directory all pages routes list' }
  ];

  var input = document.getElementById('tool-search');
  var resultsEl = document.getElementById('search-results');
  var statusEl = document.getElementById('search-status');
  var form = document.getElementById('tool-finder-form');
  if (!input || !resultsEl || !statusEl) return;

  function renderResults(query) {
    var trimmed = (query || '').trim().toLowerCase();
    resultsEl.innerHTML = '';
    if (!trimmed) {
      resultsEl.hidden = true;
      statusEl.textContent = 'Type a workflow, rule, or tool name (for example: Bates, HIPAA, bank statement, repair, or Adobe).';
      return;
    }

    var tokens = trimmed.split(/\s+/).filter(Boolean);
    var matches = CATALOG.filter(function (item) {
      var haystack = (item.title + ' ' + item.category + ' ' + item.keywords + ' ' + item.url).toLowerCase();
      return tokens.every(function (t) {
        return haystack.indexOf(t) !== -1;
      });
    }).slice(0, 8);

    resultsEl.hidden = false;
    if (matches.length === 0) {
      statusEl.textContent = 'No matching tool or guide found for "' + query.trim() + '". Try browsing the HTML Sitemap.';
      var empty = document.createElement('p');
      empty.className = 'finder-empty';
      empty.textContent = 'No direct matches. Try broader terms like "bates", "redact", "metadata", or "exhibit".';
      resultsEl.appendChild(empty);
      return;
    }

    statusEl.textContent = 'Showing ' + matches.length + ' matching LegalBates ' + (matches.length === 1 ? 'page' : 'pages') + '.';
    var list = document.createElement('ul');
    list.className = 'finder-list';
    matches.forEach(function (item) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = item.url;
      a.title = item.title;
      a.className = 'finder-link';

      var titleSpan = document.createElement('span');
      titleSpan.className = 'finder-title';
      titleSpan.textContent = item.title;

      var metaSpan = document.createElement('span');
      metaSpan.className = 'finder-meta';
      metaSpan.textContent = item.category + ' · ' + item.url;

      a.appendChild(titleSpan);
      a.appendChild(metaSpan);
      li.appendChild(a);
      list.appendChild(li);
    });
    resultsEl.appendChild(list);
  }

  input.addEventListener('input', function () {
    renderResults(input.value);
  });

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      renderResults(input.value);
      var firstLink = resultsEl.querySelector('a.finder-link');
      if (firstLink) {
        window.location.href = firstLink.getAttribute('href') || '/';
      }
    });
  }
})();
