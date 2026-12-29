"use client";

import { useEffect } from 'react';
import { trackEvent } from '../../lib/analytics';

// Short label for where a link sits. A container can name itself with
// data-link-location (e.g. "navbar", "sticky_bar") when its markup has no
// landmark element to go by.
const getLinkLocation = (link) => {
    const labeled = link.closest('[data-link-location]');
    if (labeled) return labeled.dataset.linkLocation;

    if (link.closest('footer')) return 'footer';
    if (link.closest('#contact')) return 'contact';
    // The header holding the page's h1: homepage hero and city page intros
    if (link.closest('header')?.querySelector('h1')) return 'hero';
    if (link.closest('nav')) return 'navbar';
    if (link.closest('section, article, main')) return 'page_body';
    return 'other';
};

// One delegated listener covers every tel: and mailto: link on the site.
export default function ContactClickTracker() {
    useEffect(() => {
        const handleClick = (event) => {
            const link = event.target.closest?.('a[href]');
            if (!link) return;

            const href = link.getAttribute('href');
            const eventName = href.startsWith('tel:')
                ? 'phone_click'
                : href.startsWith('mailto:')
                    ? 'email_click'
                    : null;
            if (!eventName) return;

            trackEvent(eventName, {
                // Drop any ?subject=/&body= so message text is never sent
                link_url: href.split('?')[0],
                link_location: getLinkLocation(link),
            });
        };

        document.addEventListener('click', handleClick, true);
        return () => document.removeEventListener('click', handleClick, true);
    }, []);

    return null;
}
