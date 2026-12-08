import React, { useEffect, useRef, useState } from 'react';
import { Award, Check, Download, ExternalLink, Maximize2, Play, X } from 'lucide-react';
import { LiveWebFrame } from '../components/LiveWebFrame';
import { MangaImageFrame } from '../components/MangaImageFrame';
import { RetroGamepadSvg } from '../components/CustomIcons';
import {
  decodeBase64ToUint8Array,
  SPACE_SHOOTER_ORIG_JAR_BASE64,
} from '../data/embeddedJar';
import { AWARDS_PLACEHOLDERS, PROJECTS, ProjectItem } from '../data/portfolioData';

interface WorksPageProps {
  isHorror: boolean;
}

const CATEGORIES = ['Semua', 'Web Application', 'Indie Game & Prototipe', 'Penghargaan & Sertifikat'];
const DB_NAME = 'zidane-jar-cache-db';
const STORE_NAME = 'jars';
const JAR_ORIGINAL_URL = '/games/SpaceShooterGame-6.0.jar';
const JAR_WEB_URL = '/games/SpaceShooterGame-web.jar';

function readCachedFlag(): boolean {
  try {
    return (
      localStorage.getItem('zidane_jar_cached') === '1' &&
      localStorage.getItem('zidane_cjrt_cached') === '1'
    );
  } catch {
    return false;
  }
}

async function getJarFromIndexedDb(key: string): Promise<Blob | null> {
  if (!('indexedDB' in window)) return null;
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(null), 1200);
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction(STORE_NAME, 'readonly');
          const getReq = tx.objectStore(STORE_NAME).get(key);
          getReq.onsuccess = () => {
            window.clearTimeout(timer);
            const rec = getReq.result;
            if (rec && rec.bytes instanceof ArrayBuffer && rec.bytes.byteLength > 1000) {
              resolve(new Blob([rec.bytes], { type: 'application/java-archive' }));
            } else {
              resolve(null);
            }
          };
          getReq.onerror = () => {
            window.clearTimeout(timer);
            resolve(null);
          };
        } catch {
          window.clearTimeout(timer);
          resolve(null);
        }
      };
      req.onerror = () => {
        window.clearTimeout(timer);
        resolve(null);
      };
    } catch {
      window.clearTimeout(timer);
      resolve(null);
    }
  });
}

async function saveJarToIndexedDb(key: string, blob: Blob): Promise<void> {
  if (!('indexedDB' in window)) return;
  const buf = await blob.arrayBuffer();
  await new Promise<void>((resolve) => {
    const timer = window.setTimeout(() => resolve(), 1500);
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put({
            key,
            bytes: buf,
            size: blob.size,
            savedAt: Date.now(),
          });
          tx.oncomplete = () => {
            window.clearTimeout(timer);
            resolve();
          };
          tx.onerror = () => {
            window.clearTimeout(timer);
            resolve();
          };
        } catch {
          window.clearTimeout(timer);
          resolve();
        }
      };
      req.onerror = () => {
        window.clearTimeout(timer);
        resolve();
      };
    } catch {
      window.clearTimeout(timer);
      resolve();
    }
  });
}

export const WorksPage: React.FC<WorksPageProps> = ({ isHorror }) => {
  const [filter, setFilter] = useState('Semua');
  const [lightboxItem, setLightboxItem] = useState<ProjectItem | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [downloadedBytes, setDownloadedBytes] = useState(0);
  const [isJarCached, setIsJarCached] = useState(() => readCachedFlag());
  const gameTabRef = useRef<Window | null>(null);

  const visibleProjects =
    filter === 'Semua'
      ? PROJECTS
      : filter === 'Penghargaan & Sertifikat'
        ? []
        : PROJECTS.filter((p) => p.category === filter);

  const showAwards = filter === 'Semua' || filter === 'Penghargaan & Sertifikat';
  const showGamePrototype = filter === 'Semua' || filter === 'Indie Game & Prototipe';

  useEffect(() => {
    let active = true;
    async function checkCache() {
      const hitWeb = await getJarFromIndexedDb(`${JAR_WEB_URL}?v=25-audio`);
      const hitOrig = await getJarFromIndexedDb(JAR_ORIGINAL_URL);
      let hitRuntime = readCachedFlag();
      if (!hitRuntime && 'caches' in window) {
        try {
          const cache = await caches.open('zidane-cjrt-runtime-v5');
          const keys = await cache.keys();
          if (keys.length >= 4) hitRuntime = true;
        } catch {
          // ignore
        }
      }
      if (active && (hitRuntime || ((hitWeb || hitOrig) && readCachedFlag()))) {
        setIsJarCached(true);
      }
    }
    checkCache();

    // Silently pre-install scoped Service Worker for /cheerpj-runner.html only (never touches '/')
    const preRegisterTimer = window.setTimeout(() => {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker
          .register('/cjrt-sw.js', { scope: '/cheerpj-runner.html' })
          .catch(() => {});
      }
    }, 800);

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data && e.data.type === 'jar-cached') {
        setIsJarCached(true);
      } else if (e.data && e.data.type === 'game-exited') {
        if (gameTabRef.current && !gameTabRef.current.closed) {
          try {
            gameTabRef.current.close();
          } catch {
            // ignore if browser restricts closing
          }
        }
        gameTabRef.current = null;
      }
    };
    window.addEventListener('message', onMessage);
    return () => {
      active = false;
      window.clearTimeout(preRegisterTimer);
      window.removeEventListener('message', onMessage);
    };
  }, []);

  const handleDownloadJar = async () => {
    if (downloadProgress !== null && downloadProgress < 100) return;

    setDownloadProgress(5);
    setDownloadedBytes(0);

    try {
      let blob = await getJarFromIndexedDb(JAR_ORIGINAL_URL);
      if (blob) {
        setDownloadedBytes(blob.size);
        setDownloadProgress(100);
      } else {
        setDownloadProgress(45);
        const bytes = decodeBase64ToUint8Array(SPACE_SHOOTER_ORIG_JAR_BASE64);
        blob = new Blob([bytes as BlobPart], { type: 'application/java-archive' });
        setDownloadedBytes(blob.size);
        setDownloadProgress(85);
        await saveJarToIndexedDb(JAR_ORIGINAL_URL, blob);
      }

      if (blob) {
        setDownloadProgress(100);
        setIsJarCached(true);
        try {
          localStorage.setItem('zidane_jar_cached', '1');
        } catch {
          // ignore
        }
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        a.download = 'SpaceShooterGame-6.0.jar';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(objectUrl);
      }
    } catch {
      setDownloadProgress(null);
    }
  };

  return (
    <div className="space-y-10 sm:space-y-14">
      {/* Header & Interactive Filter Controls */}
      <section className="space-y-5 sm:space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-jp text-[#B8B1A2]">
            {isHorror ? '第参章 · ジダンの黒歴史アーカイブ' : '第参章 · 作品アーカイブと試作'}
          </p>
          <h1
            className={`font-extrabold tracking-tight text-balance ${
              isHorror
                ? 'text-2xl sm:text-4xl text-red-100 horror-font-drip horror-glitch-text leading-snug'
                : 'text-2xl sm:text-5xl text-[#F6F3EA]'
            }`}
          >
            {isHorror ? 'Arsip Karya & Aib Zidane' : 'Arsip Karya & Penghargaan'}
          </h1>
          <p className="text-sm sm:text-base text-[#B8B1A2] max-w-[65ch]">
            {isHorror
              ? 'Cie yang pamer MiruKoto sama Itch.io biar kelihatan jago, eh sertifikatnya masih kosong placeholder semua. Game Java SpaceShooter-mu aja ngandelin tab baru biar nggak nyangkut, Emvepe!'
              : 'Dari platform web belajar Bahasa Jepang MiruKoto, rilisan gim di Itch.io, game Java (.jar) yang bisa dimainkan di tab baru, hingga arsip sertifikat dan penghargaan.'}
          </p>
        </div>

        {/* Functional Segmented Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-3.5 py-2 sm:px-4 rounded-xl text-xs font-medium cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${
                  active
                    ? isHorror
                      ? 'bg-red-700 text-white focus-visible:ring-red-400'
                      : 'bg-[#F5C451] text-[#09090B] focus-visible:ring-[#F5C451]'
                    : 'liquid-glass text-[#B8B1A2] hover:text-[#F6F3EA] focus-visible:ring-[#F5C451]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Bento / Manga Grid Showcase */}
      {visibleProjects.length > 0 && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="liquid-glass manga-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 sm:gap-5"
            >
              <div className="space-y-3.5 sm:space-y-4">
                <div className="relative group">
                  {project.liveFrameSrc ? (
                    <LiveWebFrame
                      src={project.liveFrameSrc}
                      displayUrl={project.url}
                      title={project.title}
                      posterSrc={project.image}
                      aspectClass="aspect-[4/3] sm:aspect-[16/10]"
                      isHorror={isHorror}
                    />
                  ) : (
                    <MangaImageFrame
                      src={project.image}
                      alt={project.title}
                      aspectClass="aspect-[4/3] sm:aspect-[16/10]"
                      isHorror={isHorror}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxItem(project)}
                    aria-label={`Perbesar detail ${project.title}`}
                    className={`absolute ${
                      project.liveFrameSrc ? 'top-11 sm:top-12' : 'top-3'
                    } right-3 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-xl liquid-glass-nav flex items-center justify-center text-[#F6F3EA] hover:text-[#FFE28A] cursor-pointer transition-colors`}
                  >
                    <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8B1A2]">
                    <span>{project.category} · {project.year}</span>
                    <span className="font-jp">{project.jpSubtitle}</span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-bold text-[#F6F3EA]">{project.title}</h2>
                  <p className="text-xs sm:text-sm text-[#B8B1A2] leading-relaxed">{project.summary}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-white/10">
                <span className="text-xs text-[#B8B1A2]">{project.stack.join(' · ')}</span>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isHorror
                      ? 'bg-red-700 text-white hover:bg-red-600'
                      : 'bg-[#F5C451] text-[#09090B] hover:bg-[#FFE28A]'
                  }`}
                >
                  <span>{project.ctaLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Awards & Certificates Placeholder Grid */}
      {showAwards && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-jp text-[#B8B1A2]">受賞・認定証 · Penghargaan &amp; Sertifikat</p>
              <h2 className="text-xl sm:text-2xl font-bold text-[#F6F3EA]">
                Daftar Sertifikat &amp; Piagam (Placeholder)
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {AWARDS_PLACEHOLDERS.map((award) => (
              <article
                key={award.id}
                className="liquid-glass manga-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="aspect-[16/9] rounded-xl border border-dashed border-white/20 bg-black/35 manga-halftone flex flex-col items-center justify-center gap-2.5 p-5 text-center">
                    <Award className={`w-8 h-8 ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`} />
                    <span className="text-xs font-medium text-[#F6F3EA]">{award.badgeText}</span>
                    <span className="text-[11px] text-[#B8B1A2] max-w-[30ch]">
                      Area foto atau pindaian sertifikat resmi Zidane akan ditampilkan di sini.
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8B1A2]">
                      <span>{award.issuer} · {award.year}</span>
                      <span className="font-jp">{award.panelNumber}</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-[#F6F3EA]">{award.title}</h3>
                    <p className="text-xs sm:text-sm text-[#B8B1A2] leading-relaxed">{award.summary}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Playable Java (.jar) Prototype via CheerpJ WebAssembly (Launches in new tab) */}
      {showGamePrototype && (
        <section className="liquid-glass-accent manga-panel rounded-2xl p-4 sm:p-8 space-y-5 sm:space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#B8B1A2]">
              <RetroGamepadSvg className={`w-4 h-4 ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`} />
              <span>Java 25/26 Swing · AWT (.jar)</span>
              <span aria-hidden="true">·</span>
              <span>CheerpJ WebAssembly JVM</span>
              <span aria-hidden="true">·</span>
              <span>
                {isJarCached
                  ? 'Game & OpenJDK 25 tersimpan di browser'
                  : 'Otomatis tersimpan di browser saat dijalankan'}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F6F3EA]">
              Nexus Space Invader — Prototipe Game Java (.jar)
            </h2>
            <p className="text-sm text-[#B8B1A2] max-w-[68ch]">
              Game arcade asli dari <span className="text-[#F6F3EA]">Zidandev/Jar-spaceshooter</span>{' '}
              (<span className="font-mono-tab">SpaceShooterGame-6.0.jar</span>). Mendukung kontrol sentuh
              langsung di layar HP maupun keyboard/mouse di desktop, serta otomatis tersimpan di cache
              lokal browser setelah diunduh pertama kali.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto max-w-full">
            <a
              href={`/cheerpj-runner.html?jar=${JAR_WEB_URL}&autostart=1`}
              target="_blank"
              onClick={(e) => {
                const win = window.open(
                  `/cheerpj-runner.html?jar=${JAR_WEB_URL}&autostart=1`,
                  '_blank'
                );
                if (win) {
                  e.preventDefault();
                  gameTabRef.current = win;
                  try {
                    win.focus();
                  } catch {
                    // ignore
                  }
                }
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                isHorror
                  ? 'bg-red-700 text-white hover:bg-red-600'
                  : 'bg-[#F5C451] text-[#09090B] hover:bg-[#FFE28A]'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Mainkan Sekarang (Tab Baru)</span>
            </a>
            <button
              type="button"
              onClick={handleDownloadJar}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-white/15 text-[#F6F3EA] hover:bg-white/10 cursor-pointer whitespace-nowrap transition-colors"
            >
              {downloadProgress === 100 ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>
                {downloadProgress === null
                  ? 'Unduh .jar (60 KB)'
                  : downloadProgress < 100
                    ? `Mengunduh ${downloadProgress}%`
                    : 'Unduh Selesai · Tersimpan'}
              </span>
            </button>
            <a
              href="https://github.com/Zidandev/Jar-spaceshooter"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-white/15 text-[#F6F3EA] hover:bg-white/10 whitespace-nowrap transition-colors"
            >
              <span>Repo GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Download Progress Indicator Bar */}
        {downloadProgress !== null && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono-tab text-[#B8B1A2]">
              <span>
                {downloadProgress < 100
                  ? 'Mengunduh & menyimpan SpaceShooterGame-6.0.jar ke browser...'
                  : 'SpaceShooterGame-6.0.jar tersimpan di cache browser & terunduh.'}
              </span>
              <span>
                {(downloadedBytes / 1024).toFixed(1)} KB · {downloadProgress}%
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  isHorror ? 'bg-red-500' : 'bg-[#F5C451]'
                }`}
                style={{ width: `${downloadProgress}%` }}
              />
            </div>
          </div>
        )}
        </section>
      )}

      {/* Lightbox Inspector Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
        >
          <div className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto liquid-glass-accent manga-panel rounded-2xl p-4 sm:p-6 space-y-4 sm:space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-jp text-[#B8B1A2]">
                  {lightboxItem.panelNumber} · {lightboxItem.jpSubtitle}
                </p>
                <h2 className="text-2xl font-bold text-[#F6F3EA]">{lightboxItem.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Tutup tampilan detail"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#B8B1A2] hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {lightboxItem.liveFrameSrc ? (
              <LiveWebFrame
                src={lightboxItem.liveFrameSrc}
                displayUrl={lightboxItem.url}
                title={lightboxItem.title}
                posterSrc={lightboxItem.image}
                aspectClass="aspect-[16/9]"
                interactiveByDefault
                isHorror={isHorror}
              />
            ) : (
              <MangaImageFrame
                src={lightboxItem.image}
                alt={lightboxItem.title}
                aspectClass="aspect-[16/9]"
                isHorror={isHorror}
              />
            )}

            <p className="text-sm sm:text-base text-[#F6F3EA]/90 leading-relaxed">
              {lightboxItem.summary}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
              <span className="text-xs text-[#B8B1A2]">{lightboxItem.stack.join(' · ')}</span>
              <a
                href={lightboxItem.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold ${
                  isHorror
                    ? 'bg-red-700 text-white hover:bg-red-600'
                    : 'bg-[#F5C451] text-[#09090B] hover:bg-[#FFE28A]'
                }`}
              >
                <span>{lightboxItem.ctaLabel}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
