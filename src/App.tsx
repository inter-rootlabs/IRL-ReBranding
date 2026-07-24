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

    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const vh = window.innerHeight;

        // Cap progress at 1.2vh (60% of the 200vh hero section)
        const progressRaw = Math.min(scrollY / (1.2 * vh), 1);
        setScrollProgress(progressRaw); // Pass to Canvas

        // ── 1. Mask Zoom: scroll 0 → 1.2vh ──
        const zoomEased = 1 - Math.pow(1 - progressRaw, 3); // ease-out cubic
        const maskSize = 100 + zoomEased * 2000;

        if (canvasContainerRef.current) {
          canvasContainerRef.current.style.setProperty(
            '--mask-size',
            `${maskSize}vh`
          );
        }

        // ── 2. Hero text fade + parallax: scroll 0 → 0.8vh ──
        const textFade = Math.max(1 - scrollY / (0.8 * vh), 0);
        if (heroTextRef.current) {
          heroTextRef.current.style.opacity = String(textFade);
          heroTextRef.current.style.transform = `translateY(${
            -scrollY * 0.25
          }px)`;
        }

        // ── 3. Scroll indicator fade: scroll 0 → 0.3vh ──
        const scrollFade = Math.max(1 - scrollY / (0.3 * vh), 0);
        if (scrollDownRef.current) {
          scrollDownRef.current.style.opacity = String(scrollFade);
        }

        // ── 4. Header color inversion ──
        if (headerRef.current) {
          headerRef.current.style.color =
            progressRaw > 0.9 ? '#ffffff' : '#000000';
        }
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // initial state
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, [isLoaded]);

  return (
    <div className="relative bg-white">
      {/* Loading screen */}
      <LoadingScreen onComplete={handleLoadComplete} />

      {/* Fixed 3D canvas with rune mask */}
      <HeroCanvas ref={canvasContainerRef} scrollProgress={scrollProgress} />

      {/* Fixed header */}
      <Header ref={headerRef} />

      {/* Fixed hero text + scroll indicator */}
      <HeroOverlay ref={heroTextRef} scrollDownRef={scrollDownRef} />

      {/* ── Scroll spacers (drive the animations) ── */}
      <section className="h-screen pointer-events-none" aria-hidden="true" />
      <section className="h-[120vh] pointer-events-none" aria-hidden="true">
        <div className="relative z-10 h-full" />
      </section>
    </div>
  );
}
