(function () {
  var fontPreload = document.getElementById('google-fonts-preload');
  if (fontPreload && fontPreload.getAttribute('rel') === 'preload') {
    fontPreload.setAttribute('rel', 'stylesheet');
  }

  var CONSENT_STORAGE_KEY = 'legalbates_cookie_consent_v1';
  var GTM_ID = 'GTM-WKK282MZ';
  var analyticsLoaded = false;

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

  function loadAnalyticsIfConsented() {
    if (analyticsLoaded) return;
    if (!hasAcceptedAnalyticsConsent()) return;

    analyticsLoaded = true;
    window['ga-disable-' + GTM_ID] = false;
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.gtag('js', new Date());

    if (!document.querySelector('script[src*="googletagmanager.com/gtm.js?id=' + GTM_ID + '"]')) {
      var gtm = document.createElement('script');
      gtm.async = true;
      gtm.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
      document.body.appendChild(gtm);
    }
  }

  window.__legalbatesLoadAnalytics = loadAnalyticsIfConsented;

  // If the visitor already accepted analytics on an earlier visit, defer loading until after paint/idle
  if (hasAcceptedAnalyticsConsent()) {
    window.addEventListener('load', function () {
      window.setTimeout(function () {
        if ('requestIdleCallback' in window) {
          window.requestIdleCallback(loadAnalyticsIfConsented, { timeout: 2500 });
        } else {
          loadAnalyticsIfConsented();
        }
      }, 1500);
    });
  }
})();
