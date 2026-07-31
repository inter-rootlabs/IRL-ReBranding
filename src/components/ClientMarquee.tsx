import React from 'react';

export interface ClientItem {
  name: string;
  highlight?: boolean;
  link?: string;
}

export interface ClientMarqueeProps {
  /** Array of client names (strings or objects with metadata) */
  clients?: (string | ClientItem)[];
  /** Secondary row items (optional). If omitted, a shifted/reversed array of top row items is used. */
  secondaryClients?: (string | ClientItem)[];
  /** Speed of scrolling animation in seconds (default: 25) */
  speed?: number;
  /** Separator symbol between client items (default: "•") */
  separator?: React.ReactNode;
  /** Pause scrolling on mouse hover (default: true) */
  pauseOnHover?: boolean;
  /** Render dual rows moving in opposite directions (default: true) */
  dualRow?: boolean;
  /** Show subtle edge fade gradients on left and right borders (default: true) */
  edgeFade?: boolean;
  /** Custom container wrapper class */
  className?: string;
  /** Typography styling classes */
  textClassName?: string;
}

const DEFAULT_CLIENTS: ClientItem[] = [
  { name: 'GOLDKRAFT', highlight: true },
  { name: 'AARAMBHA CLINIC', highlight: false },
  { name: 'DAY1 MEDIA', highlight: true },
  { name: 'GANDHADA GOODU', highlight: false },
  { name: 'AUTO SHARE', highlight: true },
];

export const ClientMarquee: React.FC<ClientMarqueeProps> = ({
  clients = DEFAULT_CLIENTS,
  secondaryClients,
  speed = 25,
  separator = '•',
  pauseOnHover = true,
  dualRow = true,
  edgeFade = true,
  className = '',
  textClassName = 'font-bebas text-3xl md:text-5xl tracking-[0.1em] uppercase',
}) => {
  // Normalize items to ClientItem objects
  const normalize = (items: (string | ClientItem)[]): ClientItem[] =>
    items.map((item, idx) =>
      typeof item === 'string'
        ? { name: item, highlight: idx % 2 === 0 }
        : item
    );

  const row1Items = normalize(clients);
  const row2Items = secondaryClients
    ? normalize(secondaryClients)
    : [...row1Items.slice(1), ...row1Items.slice(0, 1)].map((item, idx) => ({
        ...item,
        highlight: !item.highlight, // Flip highlight for dynamic contrast
      }));

  // Duplicate items 4 times to ensure seamless infinite looping on all screen sizes
  const row1Loop = [...row1Items, ...row1Items, ...row1Items, ...row1Items];
  const row2Loop = [...row2Items, ...row2Items, ...row2Items, ...row2Items];

  return (
    <section
      className={`py-6 border-y border-neutral-800 bg-[#0c0c0c] relative overflow-hidden flex flex-col gap-4 select-none ${className}`}
    >
      {/* Edge Fade Gradients */}
      {edgeFade && (
        <>
          <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-r from-[#0c0c0c] to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-l from-[#0c0c0c] to-transparent z-10 pointer-events-none" />
        </>
      )}

      {/* Row 1: Forward Direction */}
      <div className="flex overflow-hidden group">
        <div
          className={`flex whitespace-nowrap items-center shrink-0 animate-marquee ${
            pauseOnHover ? 'group-hover:[animation-play-state:paused]' : ''
          }`}
          style={{ animationDuration: `${speed}s` }}
        >
          {row1Loop.map((item, index) => (
            <React.Fragment key={`r1-${index}`}>
              <span
                className={`mx-6 sm:mx-10 transition-colors duration-300 ${textClassName} ${
                  item.highlight
                    ? 'text-white hover:text-[#86BBD8]'
                    : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                {item.link ? (
                  <a href={item.link} target="_blank" rel="noopener noreferrer">
                    {item.name}
                  </a>
                ) : (
                  item.name
                )}
              </span>
              <span className="text-neutral-700 text-lg md:text-2xl font-light">
                {separator}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Row 2: Reverse Direction */}
      {dualRow && (
        <div className="flex overflow-hidden group">
          <div
            className={`flex whitespace-nowrap items-center shrink-0 animate-marquee-reverse ${
              pauseOnHover ? 'group-hover:[animation-play-state:paused]' : ''
            }`}
            style={{ animationDuration: `${speed}s` }}
          >
            {row2Loop.map((item, index) => (
              <React.Fragment key={`r2-${index}`}>
                <span
                  className={`mx-6 sm:mx-10 transition-colors duration-300 ${textClassName} ${
                    item.highlight
                      ? 'text-white hover:text-[#C8FF00]'
                      : 'text-neutral-500 hover:text-neutral-300'
                  }`}
                >
                  {item.link ? (
                    <a href={item.link} target="_blank" rel="noopener noreferrer">
                      {item.name}
                    </a>
                  ) : (
                    item.name
                  )}
                </span>
                <span className="text-neutral-700 text-lg md:text-2xl font-light">
                  {separator}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* CSS Keyframes for Marquee */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        @keyframes marquee-reverse {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0%); }
        }
        .animate-marquee {
          animation: marquee linear infinite;
        }
        .animate-marquee-reverse {
          animation: marquee-reverse linear infinite;
        }
      `}</style>
    </section>
  );
};

export default ClientMarquee;
