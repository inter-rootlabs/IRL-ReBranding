/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import Header from './components/Header';
import HeroOverlay from './components/HeroOverlay';
import HeroCanvas from './components/HeroCanvas';
import LoadingScreen from './components/LoadingScreen';
import AboutSection from './components/AboutSection';

export default function App() {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const bgOverlayRef = useRef<HTMLDivElement>(null);
  const scrollDownRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number>(0);

  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedBrandColor, setSelectedBrandColor] = useState<string>('#ffffff');

  const handleLoadComplete = useCallback(() => {
    setIsLoaded(true);
  }, []);

  // ── Scroll-driven animation engine ──
  const [scrollYState, setScrollYState] = useState(0);
  
  useEffect(() => {
    if (!isLoaded) return;

    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        setScrollYState(scrollY); // Pass to Canvas
        const vh = window.innerHeight;

        // ── 1. Mask Zoom: scroll 0 → 2vh ──
        // Rune mask grows from 100vh to a massive amount (2000vh) to fully clear screen
        const zoomRaw = Math.min(scrollY / (2 * vh), 1);
        const zoomEased = 1 - Math.pow(1 - zoomRaw, 3); // ease-out cubic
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

        // ── 4. Dark overlay: scroll 1.5vh → 2vh ── (Delayed to allow more zoom)
        const darkProgress = Math.max(
          Math.min((scrollY - 1.5 * vh) / (0.5 * vh), 1),
          0
        );
        if (bgOverlayRef.current) {
          bgOverlayRef.current.style.opacity = String(darkProgress);
        }

        // ── 5. Header color inversion ──
        if (headerRef.current) {
          headerRef.current.style.color =
            darkProgress > 0.1 ? '#ffffff' : '#000000';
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
      <HeroCanvas ref={canvasContainerRef} brandColor={selectedBrandColor} scrollY={scrollYState} />

      {/* Fixed dark background overlay (fades in on scroll) */}
      <div
        ref={bgOverlayRef}
        className="fixed inset-0 bg-black pointer-events-none z-[5]"
        style={{ opacity: 0, willChange: 'opacity' }}
        aria-hidden="true"
      />

      {/* Fixed header */}
      <Header ref={headerRef} />

      {/* Fixed hero text + scroll indicator */}
      <HeroOverlay ref={heroTextRef} scrollDownRef={scrollDownRef} />

      {/* ── Scroll spacers (drive the animations) ── */}
      <section className="h-screen" aria-hidden="true" />
      <section className="h-[200vh]" aria-hidden="true">
        <div className="relative z-10 h-full" />
      </section>

      {/* ── Content revealed after zoom ── */}
      <AboutSection onBrandSelect={setSelectedBrandColor} />
    </div>
  );
}
