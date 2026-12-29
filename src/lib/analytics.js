import { sendGAEvent } from '@next/third-parties/google';

// Sends a GA4 event. Does nothing when GA isn't loaded (dev, ad blockers).
// Never pass visitor details (name, email, phone, message) in params.
export function trackEvent(name, params = {}) {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;

    try {
        sendGAEvent('event', name, { ...params, page_path: window.location.pathname });
    } catch {
        // Analytics must never break the page
    }
}
