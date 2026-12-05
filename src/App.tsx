import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FloatingLiquidNav, PageRoute } from './components/FloatingLiquidNav';
import { ParallaxBackdrop } from './components/ParallaxBackdrop';
import { SoundDock } from './components/SoundDock';
import { HorrorEasterEggModal } from './components/HorrorEasterEggModal';
import { HorrorEffectsOverlay } from './components/HorrorEffectsOverlay';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { WorksPage } from './pages/WorksPage';
import { ContactPage } from './pages/ContactPage';
import { soundManager } from './audio/SoundManager';

function parseHashRoute(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace('#', '');
  if (raw === 'profile' || raw === 'works' || raw === 'contact' || raw === 'home') {
    return raw;
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() => parseHashRoute());
  const [isHorror, setIsHorror] = useState(false);
  const [horrorModalOpen, setHorrorModalOpen] = useState(false);
  const [unlockedEchoCode, setUnlockedEchoCode] = useState<string>('');

  const triggerHorrorEasterEgg = useCallback((echoCode?: string) => {
    if (echoCode) {
      setUnlockedEchoCode(echoCode);
    }
    setIsHorror(true);
    setHorrorModalOpen(true);
    soundManager.setMode('horror');
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('horror-mode', isHorror);
  }, [isHorror]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (nextRoute: PageRoute) => {
    if (nextRoute === route) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    soundManager.playPageChime();
    window.location.hash = nextRoute;
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <ParallaxBackdrop isHorror={isHorror} />
      <HorrorEffectsOverlay isHorror={isHorror} />

      <FloatingLiquidNav
        currentRoute={route}
        onNavigate={handleNavigate}
        isHorror={isHorror}
      />

      <main className="relative z-10 flex-1 mx-auto w-full max-w-6xl px-3.5 sm:px-6 pt-20 sm:pt-28 pb-16 sm:pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {route === 'home' && <HomePage onNavigate={handleNavigate} isHorror={isHorror} />}
            {route === 'profile' && (
              <ProfilePage
                isHorror={isHorror}
                onTriggerEasterEgg={triggerHorrorEasterEgg}
              />
            )}
            {route === 'works' && <WorksPage isHorror={isHorror} />}
            {route === 'contact' && <ContactPage isHorror={isHorror} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="relative z-10 border-t border-white/10 mt-auto">
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6 pt-7 pb-24 sm:py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#B8B1A2]">
          <div>
            <span>
              {isHorror
                ? 'Zidane Terkekang di Web Sendiri · Playlist Setan Aktif'
                : '© 2026 Zidane Achmad Nurjayyin'}
            </span>
            <span aria-hidden="true"> · </span>
            <span>
              {isHorror ? 'Salah Sendiri Iseng Ketik Kode Terkutuk' : 'SMKN 46 Jakarta'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {isHorror && (
              <button
                type="button"
                onClick={() => setHorrorModalOpen(true)}
                className="text-red-400 hover:underline cursor-pointer"
              >
                Baca Lagi Kutukanmu (Zaba)
              </button>
            )}
            <a
              href="https://mirukoto-id.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F6F3EA] transition-colors"
            >
              MiruKoto
            </a>
            <a
              href="https://zidandev.itch.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F6F3EA] transition-colors"
            >
              Itch.io
            </a>
          </div>
        </div>
      </footer>

      <SoundDock isHorror={isHorror} />

      <HorrorEasterEggModal
        isOpen={horrorModalOpen}
        echoCode={unlockedEchoCode}
        onCloseKeepHorror={() => setHorrorModalOpen(false)}
      />
    </div>
  );
}
