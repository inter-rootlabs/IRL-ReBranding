import { forwardRef } from 'react';

interface HeroOverlayProps {
  scrollDownRef: React.RefObject<HTMLDivElement | null>;
}

const HeroOverlay = forwardRef<HTMLDivElement, HeroOverlayProps>(
  ({ scrollDownRef }, ref) => {
    return (
      <section className="fixed inset-0 z-10 flex items-end pointer-events-none p-6 md:p-8">
        {/* Hero tagline — bottom left */}
        <div
          ref={ref}
          className="hero-copy text-hero-body text-black text-sm md:text-lg lg:text-xl max-w-[280px] md:max-w-[460px] lg:max-w-[560px]"
          style={{ willChange: 'opacity, transform' }}
        >
          <p>
            We offer premium software
            <br />
            development &amp;&nbsp;
            <span>creative direction.</span>
          </p>
        </div>

        {/* Scroll indicator — bottom right */}
        <div
          ref={scrollDownRef}
          className="scroll-cue ml-auto text-right text-nav-label text-black/50 self-end"
          style={{ willChange: 'opacity' }}
        >
          Scroll Down
        </div>
      </section>
    );
  }
);

HeroOverlay.displayName = 'HeroOverlay';
export default HeroOverlay;
