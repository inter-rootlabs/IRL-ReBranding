import { useState, forwardRef } from 'react';

const Header = forwardRef<HTMLElement>((_props, ref) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <header
        ref={ref}
        className="fixed top-0 left-0 w-full z-50 p-4 md:p-6 lg:p-8 flex justify-between items-start bg-transparent transition-color-smooth"
        style={{ color: '#000000' }}
      >
        {/* Logo + brand */}
        <a href="/" className="brand-link flex items-center gap-3 no-underline" style={{ color: 'inherit' }}>
          <img
            src="/branding/rune-logo.png"
            alt="Inter-Root Labs"
            className="w-8 h-8 md:w-10 md:h-10 object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <span className="text-nav-label hidden md:inline">Inter-Root Labs</span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:block">
          <ul className="flex items-center gap-8">
            {['Work', 'About', 'Contact'].map((item) => (
              <li key={item}>
                <button
                  type="button"
                  className="nav-link text-nav-label cursor-pointer bg-transparent border-none"
                  style={{ color: 'inherit' }}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          className="md:hidden text-nav-label cursor-pointer bg-transparent border-none flex items-center justify-center min-w-[44px] min-h-[44px]"
          style={{ color: 'inherit' }}
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
        >
          Menu
        </button>
      </header>

      {/* Mobile menu overlay */}
      <div
        id="mobile-menu"
        className={`mobile-menu fixed inset-0 z-[100] flex flex-col items-end justify-center bg-black px-6 md:px-8 text-white transition-opacity duration-300 ease-out md:hidden ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!isOpen}
      >
        <button
          className="absolute top-4 right-4 md:top-6 md:right-6 text-nav-label text-white bg-transparent border-none cursor-pointer min-w-[44px] min-h-[44px] flex items-center justify-center"
          onClick={() => setIsOpen(false)}
        >
          Close
        </button>
        <ul className="text-right space-y-4">
          {['Work', 'About', 'Contact'].map((item) => (
            <li key={item}>
              <button
                type="button"
                className="mobile-nav-link text-display text-4xl cursor-pointer bg-transparent border-none text-white"
                onClick={() => setIsOpen(false)}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
});

Header.displayName = 'Header';
export default Header;
