import { forwardRef } from 'react';
import SplitText from './SplitText';

interface HeroOverlayProps {
  scrollDownRef: React.RefObject<HTMLDivElement | null>;
  isLoaded?: boolean;
}

const HeroOverlay = forwardRef<HTMLDivElement, HeroOverlayProps>(
  ({ scrollDownRef, isLoaded }, ref) => {
    return (
      <section className="fixed inset-0 z-10 flex flex-col justify-end md:flex-row md:justify-between items-start md:items-end pointer-events-none p-4 md:p-6 lg:p-8 gap-4 md:gap-0">
        {/* Hero tagline — bottom left */}
        <div
          ref={ref}
          className="hero-copy text-hero-body text-black text-sm md:text-lg lg:text-xl max-w-[280px] md:max-w-[460px] lg:max-w-[560px]"
          style={{ willChange: 'opacity, transform' }}
        >
          <SplitText
            startAnimation={isLoaded}
            delay={30}
            duration={1.2}
            ease="power3.out"
            splitType="words, chars"
            from={{ opacity: 0, y: 20 }}
            to={{ opacity: 1, y: 0 }}
            className="w-full text-left"
            tag="p"
            text="We offer premium software development & creative direction."
          />
        </div>

        {/* Scroll indicator — bottom right */}
        <div
          ref={scrollDownRef}
          className="scroll-cue ml-auto text-right text-[10px] md:text-nav-label text-black/50 self-end md:self-auto hidden sm:block transition-colors duration-300"
          style={{ willChange: 'opacity, color' }}
        >
          Scroll Down
        </div>
      </section>
    );
  }
);

HeroOverlay.displayName = 'HeroOverlay';
export default HeroOverlay;
