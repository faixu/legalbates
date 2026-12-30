(function () {
  var fontPreload = document.getElementById('google-fonts-preload');
  if (fontPreload && fontPreload.getAttribute('rel') === 'preload') {
    fontPreload.setAttribute('rel', 'stylesheet');
  }

  var CONSENT_STORAGE_KEY = 'legalbates_cookie_consent_v1';
  var GTM_ID = 'GTM-TQ8VX382';
  var consentApplied = false;

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      window.dataLayer.push(arguments);
    };

  // Default Google Consent Mode v2: block analytics and permanently deny advertising/remarketing
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });

  function hasAcceptedAnalyticsConsent() {
    try {
      var raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      return Boolean(parsed && parsed.version === 1 && parsed.status === 'accepted' && parsed.analytics === true);
    } catch (_err) {
      return false;
    }
  }

  function applyAnalyticsConsentIfGranted() {
    if (consentApplied) return;
    if (!hasAcceptedAnalyticsConsent()) return;

    consentApplied = true;
    window['ga-disable-' + GTM_ID] = false;
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });

    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    var gtmScript = document.createElement('script');
    gtmScript.async = true;
    gtmScript.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(gtmScript);
  }

  window.__legalbatesLoadAnalytics = applyAnalyticsConsentIfGranted;

  // If the visitor already accepted analytics on an earlier visit, apply granted analytics consent
  if (hasAcceptedAnalyticsConsent()) {
    applyAnalyticsConsentIfGranted();
  }
})();
