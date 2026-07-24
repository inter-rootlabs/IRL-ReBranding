import { motion, AnimatePresence } from 'framer-motion';
import { useRuneState } from '../hooks/useRuneState';
import { StarButton } from './ui/star-button';

export default function ExploreModal() {
  const { state, setState, setSelectedBrand } = useRuneState();
  const isOpen = state === 'activated' || state === 'selecting' || state === 'transitioning';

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
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="
              relative w-full max-w-sm p-10 
              bg-[#050505]/60 backdrop-blur-2xl 
              border border-white/5 rounded-3xl
              shadow-2xl
            "
          >
            {/* Modal Content */}
            <div className="relative z-10 flex flex-col items-center">
              <h2 className="text-center text-2xl font-sans font-light tracking-[0.3em] mb-12 text-white/80 uppercase">
                Explore
              </h2>

              <div className="flex flex-col gap-5 w-full">
                {/* Sindrok Star Button */}
                <StarButton
                  onClick={() => {
                    setSelectedBrand('sindrok');
                    setState('transitioning');
                  }}
                  lightColor="#0080FF"
                  backgroundColor="#0a0a0a"
                  className="w-full text-blue-400 border-white/5 font-light tracking-[0.2em] uppercase"
                >
                  Sindrok
                </StarButton>

                {/* Skald Star Button */}
                <StarButton
                  onClick={() => {
                    setSelectedBrand('skald');
                    setState('transitioning');
                  }}
                  lightColor="#FF6B1A"
                  backgroundColor="#0a0a0a"
                  className="w-full text-orange-400 border-white/5 font-light tracking-[0.2em] uppercase"
                >
                  Skald
                </StarButton>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
