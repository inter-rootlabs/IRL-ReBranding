import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRuneState } from '../hooks/useRuneState';
import { StarButton } from './ui/star-button';

export default function ExploreModal() {
  const { state, setState, setSelectedBrand } = useRuneState();
  const isOpen = state === 'activated' || state === 'selecting' || state === 'transitioning';

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && state !== 'transitioning') {
        setState('interact');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state, setState]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-6">
          {/* Minimalist Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            onClick={() => {
              if (state !== 'transitioning') {
                setState('interact');
              }
            }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Minimalist Modal Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 5 }}
            transition={{ type: "spring", damping: 26, stiffness: 280 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="explore-title"
            className="
              relative w-full max-w-sm p-10 
              bg-[#050505]/60 backdrop-blur-2xl 
              border border-white/10 rounded-3xl
              shadow-2xl shadow-black/50
            "
          >
            <button
              type="button"
              onClick={() => setState('interact')}
              disabled={state === 'transitioning'}
              className="modal-close absolute right-5 top-5 h-8 w-8 rounded-full border border-white/10 bg-white/[0.03] text-sm text-white/60"
              aria-label="Close explore menu"
            >
              ×
            </button>

            {/* Modal Content */}
            <div className="relative z-10 flex flex-col items-center">
              <motion.h2
                id="explore-title"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.35, ease: 'easeOut' }}
                className="text-center text-2xl font-sans font-light tracking-[0.3em] mb-3 text-white/80 uppercase"
              >
                Explore
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.35, ease: 'easeOut' }}
                className="mb-10 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-white/35"
              >
                Choose a direction
              </motion.p>

              <motion.div
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: {},
                  visible: { transition: { delayChildren: 0.24, staggerChildren: 0.09 } },
                }}
                className="flex flex-col gap-5 w-full"
              >
                {/* Sindrok Star Button */}
                <motion.div variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}>
                  <StarButton
                    onClick={() => {
                      setSelectedBrand('sindrok');
                      setState('transitioning');
                    }}
                    lightColor="#0080FF"
                    backgroundColor="#0a0a0a"
                    className="star-action w-full text-blue-400 border-white/5 font-light tracking-[0.2em] uppercase"
                  >
                    Sindrok
                  </StarButton>
                </motion.div>

                {/* Skald Star Button */}
                <motion.div variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}>
                  <StarButton
                    onClick={() => {
                      setSelectedBrand('skald');
                      setState('transitioning');
                    }}
                    lightColor="#FF6B1A"
                    backgroundColor="#0a0a0a"
                    className="star-action w-full text-orange-400 border-white/5 font-light tracking-[0.2em] uppercase"
                  >
                    Skald
                  </StarButton>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
