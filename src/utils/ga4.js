const GA_MEASUREMENT_ID = 'G-ERRCX7Y8BY';

export const trackEvent = (eventName, eventParams = {}) => {
  if (window.gtag) {
    window.gtag('event', eventName, {
      ...eventParams,
      timestamp: new Date().toISOString()
    });
    
    // Also log to console for debugging
    console.log(`📊 GA4 Event: ${eventName}`, eventParams);
  } else {
    console.warn('GA4 not loaded. Event not tracked:', eventName);
  }
};

// Track page views
export const trackPageView = (pagePath) => {
  if (window.gtag) {
    window.gtag('event', 'page_view', {
      page_path: pagePath,
      page_location: window.location.origin + pagePath
    });
  }
};