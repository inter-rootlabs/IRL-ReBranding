/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import Header from './components/Header';
import HeroOverlay from './components/HeroOverlay';
import HeroCanvas from './components/HeroCanvas';
import LoadingScreen from './components/LoadingScreen';

export default function App() {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const scrollDownRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number>(0);

  const [isLoaded, setIsLoaded] = useState(false);

  const handleLoadComplete = useCallback(() => {
    setIsLoaded(true);
  }, []);

  // ── Scroll-driven animation engine ──
  const [scrollProgress, setScrollProgress] = useState(0);
  
  useEffect(() => {
    if (!isLoaded) return;

    let targetScrollY = window.scrollY;
    let currentScrollY = window.scrollY;
    let lastRenderedScrollY = -1;
    let prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const getMaxScroll = () => Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );

    const onScroll = () => {
      targetScrollY = window.scrollY;
    };

    const onResize = () => {
      targetScrollY = window.scrollY;
      currentScrollY = prefersReducedMotion ? targetScrollY : currentScrollY;
      lastRenderedScrollY = -1;
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      onResize();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    motionQuery.addEventListener('change', onMotionPreferenceChange);

    const renderLoop = () => {
      rafRef.current = requestAnimationFrame(renderLoop);

      // Lerp current towards target for smoothness
      if (prefersReducedMotion) {
        currentScrollY = targetScrollY;
      } else if (Math.abs(targetScrollY - currentScrollY) > 0.5) {
        currentScrollY += (targetScrollY - currentScrollY) * 0.08;
      } else {
        currentScrollY = targetScrollY;
      }

      if (currentScrollY !== lastRenderedScrollY) {
        lastRenderedScrollY = currentScrollY;
        const vh = window.innerHeight;
        
        const maxScroll = getMaxScroll();
        const progressRaw = Math.min(currentScrollY / maxScroll, 1);
        
        // Keep the canvas in sync with every animation frame; throttling this makes
        // the scale and rotation visibly step on high-resolution displays.
        setScrollProgress(progressRaw);

        // ── 1. Mask Zoom: steady start, exponential finish ──
        // This makes the zoom feel normal initially but accelerates massively past the halfway point
        const zoomEased = progressRaw + Math.pow(progressRaw, 4) * 4; 
        const maskSize = 100 + zoomEased * 1500;

        if (canvasContainerRef.current) {
          canvasContainerRef.current.style.setProperty(
            '--mask-size',
            `${maskSize}vh`
          );
        }

        // ── 2. Hero text fade + parallax: scale to new height ──
        const textFade = Math.max(1 - currentScrollY / (1.5 * vh), 0);
        if (heroTextRef.current) {
          heroTextRef.current.style.opacity = String(textFade);
          heroTextRef.current.style.transform = `translateY(${
            -currentScrollY * 0.25
          }px)`;
        }

        // ── 3. Scroll indicator fade: scale to new height ──
        const scrollFade = Math.max(1 - currentScrollY / (0.8 * vh), 0);
        if (scrollDownRef.current) {
          scrollDownRef.current.style.opacity = String(scrollFade);
        }

        // ── 4. Header color inversion ──
        if (headerRef.current) {
          headerRef.current.style.color =
            progressRaw > 0.9 ? '#ffffff' : '#000000';
        }
      }
    };

    rafRef.current = requestAnimationFrame(renderLoop);
    
    // Initial force render
    targetScrollY = window.scrollY;
    currentScrollY = targetScrollY + 1; // force inequality

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      motionQuery.removeEventListener('change', onMotionPreferenceChange);
      cancelAnimationFrame(rafRef.current);
    };
  }, [isLoaded]);

  return (
    <div className="relative bg-white scroll-shell">
      {/* Loading screen */}
      <LoadingScreen onComplete={handleLoadComplete} />

      {/* Fixed 3D canvas with rune mask */}
      <HeroCanvas ref={canvasContainerRef} scrollProgress={scrollProgress} />

      {/* Fixed header */}
      <Header ref={headerRef} />

      {/* Fixed hero text + scroll indicator */}
      <HeroOverlay ref={heroTextRef} scrollDownRef={scrollDownRef} />

      {/* ── Scroll spacers (drive the animations) ── */}
      <section className="h-screen pointer-events-none scroll-snap-entry" aria-hidden="true" />
      <section className="h-[400vh] pointer-events-none scroll-snap-exit" aria-hidden="true">
        <div className="relative z-10 h-full" />
      </section>
    </div>
  );
}
