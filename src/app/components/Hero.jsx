'use client';

import React, { useState, useEffect } from 'react';
import { getImageProps } from 'next/image';
import HeroText from './HeroText';
import Container from './Container';

// First frame of each hero video. Rendered through <picture> so the browser
// downloads only the poster for its viewport (two priority <Image>s toggled
// with CSS would both download on every device).
const posterProps = { alt: '', fill: true, priority: true, fetchPriority: 'high', sizes: '100vw' };
const { props: mobilePoster } = getImageProps({ ...posterProps, src: '/images/hero_poster_mobile.webp' });
const { props: desktopPoster } = getImageProps({ ...posterProps, src: '/images/hero_poster_desktop.webp' });

const Hero = () => {
    const [videoLoaded, setVideoLoaded] = useState(false);
    const [isMobile, setIsMobile] = useState(null);
    const [pageLoaded, setPageLoaded] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Visitors who prefer reduced motion keep the still poster
    useEffect(() => {
        const query = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReducedMotion(query.matches);
        update();
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);

    // Start the video download only after the page has loaded so the
    // multi-MB file doesn't compete with text, fonts, and CSS
    useEffect(() => {
        if (document.readyState === 'complete') {
            setPageLoaded(true);
            return;
        }
        const onLoad = () => setPageLoaded(true);
        window.addEventListener('load', onLoad);
        return () => window.removeEventListener('load', onLoad);
    }, []);

    // null until the first client-side measurement so we never start
    // downloading the wrong video on desktop
    const videoSrc = !pageLoaded || isMobile === null || reducedMotion
        ? null
        : isMobile
            ? '/images/hero_video.mp4'
            : '/images/hero_video_desktop.mp4';

    return (
        <section className='relative min-h-[70vh] sm:min-h-[75vh] md:min-h-[80vh] py-6 flex items-center overflow-hidden font-rubik' aria-labelledby="hero-heading">
            {/* Poster is in the server HTML and stays underneath the video */}
            <picture>
                <source media="(min-width: 768px)" srcSet={desktopPoster.srcSet} sizes={desktopPoster.sizes} />
                <img {...mobilePoster} alt="" aria-hidden="true" className="object-cover" />
            </picture>

            {videoSrc && (
                <video
                    key={videoSrc}
                    className={`absolute top-0 left-0 w-full h-full object-cover transition-opacity duration-500 ${videoLoaded ? 'opacity-100' : 'opacity-0'}`}
                    src={videoSrc}
                    preload="none"
                    autoPlay
                    loop
                    muted
                    playsInline
                    aria-hidden="true"
                    onLoadedData={() => setVideoLoaded(true)}
                    onCanPlay={() => setVideoLoaded(true)}
                />
            )}

            <Container>
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-[#002C8C] to-transparent" aria-hidden="true"></div>

                <header className='relative text-white'>
                    <h1 id="hero-heading" className='text-2xl sm:text-3xl md:text-4xl font-light text-balance'>
                        <span className="sr-only">Metro Garage Solutions - </span>Garage Door Repair &amp; Installation in Rockville, MD
                    </h1>
                    <div className='h-[100px]' aria-live="polite">
                        <HeroText />
                    </div>
                    <p className='text-lg sm:text-xl md:text-2xl w-full md:w-4/6 font-light pt-8 mt-2'>We specialize in the repair, installation and maintenance of garage doors and openers in Rockville, MD and the Washington DC metro area.</p>

                    <nav className='mt-16 flex space-x-4' aria-label="Main actions">
                        <a href="#contact" aria-label="Contact Metro Garage Solutions for garage door services">
                            <button className="btn-accent">CONTACT US</button>
                        </a>
                        <a href="#services" aria-label="Get a free estimate for garage door services">
                            <button className="btn-primary">FREE ESTIMATE</button>
                        </a>
                    </nav>

                </header>
            </Container>
        </section>
    );
}

export default Hero
