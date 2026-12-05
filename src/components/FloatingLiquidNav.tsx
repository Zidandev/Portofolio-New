import React from 'react';
import { Menu, X } from 'lucide-react';

export type PageRoute = 'home' | 'profile' | 'works' | 'contact';

interface FloatingLiquidNavProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  isHorror: boolean;
}

const NAV_ITEMS: Array<{ id: PageRoute; label: string }> = [
  { id: 'home', label: 'Beranda' },
  { id: 'profile', label: 'Profil' },
  { id: 'works', label: 'Karya' },
  { id: 'contact', label: 'Kontak' },
];

export const FloatingLiquidNav: React.FC<FloatingLiquidNavProps> = ({
  currentRoute,
  onNavigate,
  isHorror,
}) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [currentRoute]);

  const handleSelect = (route: PageRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <div className="fixed top-2.5 sm:top-3 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none">
      <header className="pointer-events-auto mx-auto max-w-5xl liquid-glass-nav rounded-2xl px-3.5 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between gap-3 sm:gap-8 transition-all duration-300">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className={`text-sm sm:text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 rounded-md px-1 ${
            isHorror
              ? 'text-red-400 focus-visible:ring-red-500 horror-font-drip horror-glitch-text'
              : 'text-[#F5C451] focus-visible:ring-[#F5C451]'
          }`}
        >
          {isHorror ? 'ZIDANE TERKUTUK' : 'Zidane Achmad'}
        </button>

        {/* Zone 2: 4 Clean Single-Line Text Links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Navigasi Utama">
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 rounded ${
                  active
                    ? isHorror
                      ? 'text-red-400'
                      : 'text-[#FFE28A]'
                    : 'text-[#B8B1A2] hover:text-[#F6F3EA]'
                } ${isHorror ? 'focus-visible:ring-red-500' : 'focus-visible:ring-[#F5C451]'}`}
              >
                {item.label}
                <span
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] transition-transform duration-200 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  } ${isHorror ? 'bg-red-500' : 'bg-[#F5C451]'}`}
                />
              </button>
            );
          })}
        </nav>

        {/* Mobile Menu Trigger */}
        <div className="flex md:hidden items-center shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#F6F3EA] hover:bg-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto md:hidden mx-auto max-w-5xl mt-2 liquid-glass-nav rounded-2xl p-3 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? isHorror
                      ? 'bg-red-950/80 text-red-300'
                      : 'bg-[#F5C451]/15 text-[#FFE28A]'
                    : 'text-[#B8B1A2] hover:bg-white/5 hover:text-[#F6F3EA]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
