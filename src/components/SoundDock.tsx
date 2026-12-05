import React, { useEffect, useState } from 'react';
import {
  Disc3,
  ListMusic,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundManager, SoundState } from '../audio/SoundManager';

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '00:00';
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const SoundDock: React.FC<{ isHorror: boolean }> = ({ isHorror }) => {
  const [sound, setSound] = useState<SoundState>(() => soundManager.getState());
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    return soundManager.subscribe(setSound);
  }, []);

  return (
    <div className="fixed bottom-3.5 right-3.5 sm:bottom-4 sm:right-4 z-40 flex flex-col items-end gap-2 max-w-[calc(100vw-1.75rem)]">
      {/* Expandable 4-Song Playlist Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-label={isHorror ? 'Daftar Lagu Playlist Setan' : 'Daftar Lagu Favorit Zidane'}
          className="w-[min(320px,calc(100vw-1.75rem))] liquid-glass-accent manga-panel rounded-2xl p-3.5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
            <div className="min-w-0">
              <p
                className={`text-xs font-bold truncate ${
                  isHorror ? 'text-red-400 horror-glitch-text' : 'text-[#F5C451]'
                }`}
              >
                {isHorror ? 'PLAYLIST SETAN (TERKUTUK)' : 'Playlist Favorit Zidane'}
              </p>
              <p className="text-[11px] text-[#B8B1A2] truncate">
                {sound.cachedTrackIds.length === sound.playlist.length
                  ? 'Semua 4 lagu tersimpan di cache lokal'
                  : isHorror
                    ? '4 lagu wibu andalanmu dibajak & dipelankan'
                    : `${sound.cachedTrackIds.length}/${sound.playlist.length} lagu tersimpan di browser`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Tutup daftar lagu"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#B8B1A2] hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {sound.cachedTrackIds.length < sound.playlist.length && (
            <button
              type="button"
              onClick={() => void soundManager.precacheAllTracks()}
              disabled={sound.isCachingAll}
              className={`w-full rounded-xl px-3 py-1.5 text-[11px] font-medium cursor-pointer transition-colors border ${
                isHorror
                  ? 'border-red-700/60 bg-red-950/50 text-red-200 hover:bg-red-900/60'
                  : 'border-[#F5C451]/35 bg-[#F5C451]/10 text-[#FFE28A] hover:bg-[#F5C451]/20'
              } disabled:opacity-60`}
            >
              {sound.isCachingAll
                ? 'Menyimpan 4 lagu ke cache browser...'
                : 'Simpan Semua Lagu di Cache Browser (Hemat Kuota)'}
            </button>
          )}

          <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-0.5">
            {sound.playlist.map((track, idx) => {
              const active = idx === sound.trackIndex;
              const isCached = sound.cachedTrackIds.includes(track.id);
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => soundManager.selectTrack(idx, true)}
                  className={`w-full text-left rounded-xl px-3 py-2 cursor-pointer transition-colors border ${
                    active
                      ? isHorror
                        ? 'bg-red-950/80 border-red-600/70 text-red-100'
                        : 'bg-[#F5C451]/15 border-[#F5C451]/50 text-[#FFE28A]'
                      : 'bg-black/30 border-white/10 text-[#F6F3EA] hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate">
                      {isHorror ? track.horrorTitle : `${idx + 1}. ${track.title}`}
                    </span>
                    <span
                      className={`text-[10px] font-mono-tab shrink-0 ${
                        active
                          ? isHorror
                            ? 'text-red-400'
                            : 'text-[#F5C451]'
                          : 'text-[#B8B1A2]'
                      }`}
                    >
                      {active ? (sound.isPlaying ? 'PUTAR' : 'JEDA') : isCached ? 'TERSIMPAN' : ''}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#B8B1A2] truncate mt-0.5">
                    {isHorror ? track.horrorRoast : `${track.artist}${isCached ? ' · Cache Lokal' : ''}`}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact Persistent Audio Dock */}
      <aside
        aria-label={isHorror ? 'Pemutar Playlist Setan' : 'Pemutar Playlist Lagu Favorit'}
        className="liquid-glass-accent rounded-2xl px-2.5 sm:px-3.5 py-2 flex items-center gap-1.5 sm:gap-2.5 max-w-full"
      >
        <button
          type="button"
          onClick={() => soundManager.prevTrack(true)}
          aria-label="Lagu sebelumnya"
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-[#B8B1A2] hover:text-[#F6F3EA] hover:bg-white/10 cursor-pointer transition-colors"
        >
          <SkipBack className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => soundManager.togglePlay()}
          aria-label={sound.isPlaying ? 'Jeda lagu' : 'Putar lagu'}
          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 ${
            isHorror
              ? 'bg-red-700 text-red-50 hover:bg-red-600 focus-visible:ring-red-400'
              : 'bg-[#F5C451] text-[#09090B] hover:bg-[#FFE28A] focus-visible:ring-[#F5C451]'
          }`}
        >
          {sound.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={() => soundManager.nextTrack(true)}
          aria-label="Lagu berikutnya"
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-[#B8B1A2] hover:text-[#F6F3EA] hover:bg-white/10 cursor-pointer transition-colors"
        >
          <SkipForward className="w-3.5 h-3.5" />
        </button>

        <div className="min-w-0 hidden sm:block px-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F6F3EA] whitespace-nowrap">
            <Disc3
              className={`w-3.5 h-3.5 shrink-0 ${
                isHorror ? 'text-red-400' : 'text-[#F5C451]'
              } ${sound.isPlaying ? 'animate-spin' : ''}`}
              style={sound.isPlaying ? { animationDuration: isHorror ? '7s' : '3.5s' } : undefined}
            />
            <span className="truncate max-w-[180px]">
              {isHorror ? sound.currentTrack.horrorTitle : sound.currentTrack.title}
            </span>
          </div>
          <div className="text-[11px] font-mono-tab text-[#B8B1A2] whitespace-nowrap truncate max-w-[200px]">
            {isHorror
              ? `Iblis Glitch + Reverb · ${formatSec(sound.currentTimeSec)}`
              : `${sound.currentTrack.artist} · ${formatSec(sound.currentTimeSec)}${
                  sound.totalDurationSec > 0 ? ` / ${formatSec(sound.totalDurationSec)}` : ''
                }`}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen((prev) => !prev)}
          aria-label="Pilih lagu di playlist"
          aria-expanded={drawerOpen}
          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
            drawerOpen
              ? isHorror
                ? 'bg-red-800/80 text-white'
                : 'bg-[#F5C451]/20 text-[#FFE28A]'
              : 'text-[#B8B1A2] hover:text-[#F6F3EA] hover:bg-white/10'
          }`}
        >
          <ListMusic className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => soundManager.toggleMute()}
          aria-label={sound.isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 text-[#B8B1A2] hover:text-[#F6F3EA] hover:bg-white/10 cursor-pointer transition-colors"
        >
          {sound.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </aside>
    </div>
  );
};
