import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AboutSection({ onBrandSelect }: { onBrandSelect: (color: string) => void }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<'irl' | 'sindrok' | 'skald'>('irl');

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Sync color with parent when selection changes
  useEffect(() => {
    if (selectedBrand === 'sindrok') onBrandSelect('#00e5ff');
    else if (selectedBrand === 'skald') onBrandSelect('#ff00ff');
    else onBrandSelect('#ffffff');
  }, [selectedBrand, onBrandSelect]);

  return (
    <section
      ref={sectionRef}
      className="relative z-20 bg-black text-white"
    >
      {/* Brand Selection Area - This replaces the large text block */}
      <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-6 pt-24 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 50 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="text-center z-10 w-full max-w-4xl"
        >
          <h2 className="text-sm md:text-base font-bold uppercase tracking-[0.2em] text-white/50 mb-12">
            Select Your Path
          </h2>

          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16">
            <BrandOption
              title="Sindrok"
              subtitle="Premium Software Development"
              isSelected={selectedBrand === 'sindrok'}
              onClick={() => setSelectedBrand('sindrok')}
              color="text-[#00e5ff]"
              glowColor="shadow-[0_0_30px_rgba(0,229,255,0.4)]"
            />
            
            <BrandOption
              title="Inter-Root Labs"
              subtitle="The Core Entity"
              isSelected={selectedBrand === 'irl'}
              onClick={() => setSelectedBrand('irl')}
              color="text-white"
              glowColor="shadow-[0_0_30px_rgba(255,255,255,0.3)]"
            />

            <BrandOption
              title="Skald"
              subtitle="Creative Agency & Marketing"
              isSelected={selectedBrand === 'skald'}
              onClick={() => setSelectedBrand('skald')}
              color="text-[#ff00ff]"
              glowColor="shadow-[0_0_30px_rgba(255,0,255,0.4)]"
            />
          </div>
        </motion.div>

        {/* Dynamic content based on selection */}
        <div className="mt-24 h-64 w-full flex items-center justify-center relative z-10">
          <AnimatePresence mode="wait">
            {selectedBrand === 'sindrok' && (
              <BrandDescription
                key="sindrok"
                title="Engineering the Future"
                description="We build robust, scalable, and high-performance software systems. From complex web applications to enterprise API architecture, Sindrok delivers technical excellence."
                color="text-[#00e5ff]"
                href="https://inter-rootlabs.tech/developers.html"
              />
            )}
            {selectedBrand === 'irl' && (
              <BrandDescription
                key="irl"
                title="The Nexus of Code & Creative"
                description="Inter-Root Labs is the parent entity where engineering meets artistry. We help forward-thinking brands tell stories through deep technical and creative research."
                color="text-white"
                href="/"
              />
            )}
            {selectedBrand === 'skald' && (
              <BrandDescription
                key="skald"
                title="Shaping Narratives"
                description="Skald crafts compelling brand identities, stunning UI/UX, and impactful marketing campaigns. We make sure your message resonates with the right audience."
                color="text-[#ff00ff]"
                href="/skald"
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-6 md:px-12 lg:px-20 py-12 md:py-16 border-t border-white/10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <p className="text-xl md:text-2xl font-bold uppercase tracking-tight mb-2">
            Inter-Root Labs
          </p>
          <p className="text-sm text-white/40 font-medium">
            Premium software development &amp; creative direction.
          </p>
        </div>
        <div className="text-right flex flex-col gap-2">
          <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="text-xs uppercase tracking-widest text-white hover:text-white/70 transition-colors cursor-pointer bg-transparent border-none text-right">
            Back to top ↑
          </button>
          <p className="text-sm text-white/40 font-medium mt-4">
            © {new Date().getFullYear()} Inter-Root Labs. All rights reserved.
          </p>
        </div>
      </footer>
    </section>
  );
}

function BrandOption({ title, subtitle, isSelected, onClick, color, glowColor }: { 
  title: string; subtitle: string; isSelected: boolean; onClick: () => void; color: string; glowColor: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`group relative flex flex-col items-center justify-center p-6 bg-transparent border border-white/10 rounded-xl cursor-pointer transition-all duration-500 w-full md:w-64 h-40 ${
        isSelected ? `bg-white/5 border-white/30 ${glowColor}` : 'hover:bg-white/5 hover:border-white/20'
      }`}
    >
      <h3 className={`text-2xl md:text-3xl font-black uppercase tracking-tight mb-2 transition-colors duration-500 ${
        isSelected ? color : 'text-white/60 group-hover:text-white'
      }`}>
        {title}
      </h3>
      <p className={`text-xs uppercase tracking-widest font-bold transition-opacity duration-500 ${
        isSelected ? 'opacity-100 text-white/80' : 'opacity-0 group-hover:opacity-50'
      }`}>
        {subtitle}
      </p>
    </button>
  );
}

function BrandDescription({ title, description, color, href }: { title: string; description: string; color: string; href: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="text-center max-w-2xl px-6"
    >
      <h3 className={`text-xl md:text-3xl font-bold uppercase tracking-tight mb-6 ${color}`}>
        {title}
      </h3>
      <p className="text-sm md:text-lg text-white/70 leading-relaxed font-medium mb-10">
        {description}
      </p>
      <a 
        href={href}
        className={`inline-block px-8 py-4 border-2 font-bold uppercase tracking-widest text-sm transition-all duration-300 ${
          color.replace('text-', 'border-').replace('text-white', 'border-white hover:bg-white hover:text-black')
        } ${color !== 'text-white' ? 'hover:bg-white/10' : ''}`}
        style={color !== 'text-white' ? { borderColor: color.split('-')[1].replace(']', '') } : {}}
      >
        Enter {title.split(' ')[0]}
      </a>
    </motion.div>
  );
}
