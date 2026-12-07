import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { MangaImageFrame } from '../components/MangaImageFrame';
import {
  DrumAndRecorderSvg,
  MangaInkNibSvg,
  PianoKeysSvg,
  RetroGamepadSvg,
} from '../components/CustomIcons';
import { SKILL_GROUPS, ZIDANE_PROFILE } from '../data/portfolioData';
import { soundManager } from '../audio/SoundManager';

interface ProfilePageProps {
  isHorror: boolean;
  onTriggerEasterEgg: (echoCode?: string) => void;
}

const ALIAS_NOTES: Record<string, string> = {
  Zidane: 'Nama utama untuk karya resmi, pengembangan aplikasi Next.js, dan proyek sekolah SMKN 46 Jakarta.',
  Nean: 'Identitas kreatif saat merancang konsep cerita Visual Novel, analisis anime, dan sketsa ide.',
  Julliann: 'Alias alternatif di komunitas diskusi game design dan eksperimen prototipe mekanik baru.',
  Zaba: 'Panggilan santai dari lingkaran pertemanan saat bermain instrumen musik atau uji coba gim.',
  'Emvepe (Pepe)': 'Nama panggilan khas ketika mengulik gim retro dan sesi permainan multipemain.',
};

export const ProfilePage: React.FC<ProfilePageProps> = ({ isHorror, onTriggerEasterEgg }) => {
  const [selectedAlias, setSelectedAlias] = useState<string>('Zidane');
  const [secretInput, setSecretInput] = useState('');
  const verifyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (verifyTimerRef.current !== null) {
        window.clearTimeout(verifyTimerRef.current);
      }
    };
  }, []);

  const verifyAttemptNow = async (rawAttempt: string) => {
    const candidate = rawAttempt.trim();
    if (candidate.length < 2) return;
    try {
      const res = await fetch('/api/abyss/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attempt: candidate }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { unlocked?: boolean; echoToken?: string };
      if (data.unlocked) {
        setSecretInput('');
        onTriggerEasterEgg(data.echoToken);
      }
    } catch {
      // silent fail
    }
  };

  // Disguised handler on "Mempelajari Bahasa Asing" — verified strictly on server (/api/abyss/verify)
  const handleSecretChange = (value: string) => {
    const clipped = value.slice(-64);
    setSecretInput(clipped);

    if (verifyTimerRef.current !== null) {
      window.clearTimeout(verifyTimerRef.current);
    }
    if (clipped.trim().length < 2) return;

    verifyTimerRef.current = window.setTimeout(() => {
      void verifyAttemptNow(clipped);
    }, 240);
  };

  return (
    <div className="space-y-10 sm:space-y-14">
      {/* Page Header */}
      <section className="liquid-glass manga-panel rounded-2xl p-5 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="text-xs font-jp text-[#B8B1A2]">
            {isHorror ? '第弐章 · ページの裏の記録' : '第弐章 · プロフィールと経歴'}
          </div>
          <h1
            className={`font-extrabold tracking-tight text-balance ${
              isHorror
                ? 'text-2xl sm:text-4xl text-red-100 horror-font-drip horror-glitch-text leading-snug'
                : 'text-2xl sm:text-5xl text-[#F6F3EA]'
            }`}
          >
            {isHorror ? 'Daftar Pencapaian Palsumu, Zaba' : ZIDANE_PROFILE.fullName}
          </h1>
          <p className="text-sm sm:text-base text-[#B8B1A2] leading-relaxed max-w-[62ch]">
            {isHorror ? (
              'Pamer jurusan PPLG SMKN 46 Jakarta biar dikira sepuh, punya 5 alias biar dikira keren, padahal pas masuk mode ini kelihatan aslinya: gampang kepancing, seleranya lagu anime mellow Playlist Setan, dan terjebak rantai sendiri.'
            ) : (
              <>
                Siswa jurusan{' '}
                <span className="text-[#F6F3EA] font-medium">{ZIDANE_PROFILE.education.major}</span>{' '}
                di{' '}
                <span className="text-[#F6F3EA] font-medium">{ZIDANE_PROFILE.education.school}</span>.
                Berfokus pada penciptaan prototipe gim yang inovatif, rekayasa antarmuka web modern,
                serta eksplorasi musik dan bahasa asing.
              </>
            )}
          </p>

          {/* Interactive Alias Switcher */}
          <div className="pt-2 space-y-3">
            <p className="text-xs text-[#B8B1A2]">Pilih nama panggilan untuk melihat catatan:</p>
            <div className="flex flex-wrap gap-2">
              {ZIDANE_PROFILE.aliases.map((alias) => {
                const active = selectedAlias === alias;
                return (
                  <button
                    key={alias}
                    type="button"
                    onClick={() => setSelectedAlias(alias)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${
                      active
                        ? isHorror
                          ? 'bg-red-700 text-white focus-visible:ring-red-400'
                          : 'bg-[#F5C451] text-[#09090B] focus-visible:ring-[#F5C451]'
                        : 'bg-white/5 text-[#B8B1A2] hover:text-[#F6F3EA] hover:bg-white/10 focus-visible:ring-[#F5C451]'
                    }`}
                  >
                    {alias}
                  </button>
                );
              })}
            </div>
            <p className="text-xs sm:text-sm text-[#F6F3EA]/90 pt-1">
              {ALIAS_NOTES[selectedAlias]}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <MangaImageFrame
            src="/assets/aistudio/WhatsApp_Image_2026-12-05_at_18.49.11_f72cc25e.jpeg"
            alt="Foto asli Zidane di depan monitor komputer"
            aspectClass="aspect-square sm:aspect-[5/4] max-h-[400px] mx-auto w-full"
            imgClassName="object-cover object-top"
            isHorror={isHorror}
          />
        </div>
      </section>

      {/* 01. Education & Languages */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        <div className="lg:col-span-5 liquid-glass rounded-2xl p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8B1A2] border-b border-white/10 pb-3">
            <span>01. Pendidikan</span>
            <span className="font-jp">{ZIDANE_PROFILE.education.jpMajor}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#F6F3EA]">
            {ZIDANE_PROFILE.education.school}
          </h2>
          <p className="text-sm text-[#B8B1A2] leading-relaxed">
            {ZIDANE_PROFILE.education.major}
          </p>
          <p className="text-xs text-[#B8B1A2] leading-relaxed pt-2 border-t border-white/10">
            Mempelajari siklus penuh pengembangan perangkat lunak: perancangan logika, arsitektur
            aplikasi web, hingga pembuatan prototipe gim interaktif.
          </p>
        </div>

        <div className="lg:col-span-7 liquid-glass rounded-2xl p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8B1A2] border-b border-white/10 pb-3">
            <span>02. Penguasaan Bahasa Asing</span>
            <span className="font-jp">語学資格と能力</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            {ZIDANE_PROFILE.languages.map((lang) => (
              <div key={lang.name} className="space-y-1.5 border border-white/10 rounded-xl p-4 bg-black/25">
                <p className="text-xs font-jp text-[#B8B1A2]">{lang.jp}</p>
                <h3 className="text-base font-bold text-[#F6F3EA]">{lang.name}</h3>
                <p className={`text-xs font-medium ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`}>
                  {lang.level}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03. Technical & Creative Skill Matrix */}
      <section className="space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-jp text-[#B8B1A2]">03. 技術スタック · Keahlian Teknis</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F6F3EA]">
            Bahasa Pemrograman, Game Engine &amp; Prototyping
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {SKILL_GROUPS.map((group) => (
            <div key={group.id} className="liquid-glass manga-panel rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <h3 className="text-base sm:text-lg font-bold text-[#F6F3EA]">{group.title}</h3>
                <span className="text-xs font-jp text-[#B8B1A2]">{group.jpLabel}</span>
              </div>
              <ul className="space-y-2 text-sm text-[#F6F3EA]">
                {group.items.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-sm shrink-0 ${
                        isHorror ? 'bg-red-500' : 'bg-[#F5C451]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#B8B1A2] leading-relaxed pt-2 border-t border-white/10">
                {group.note}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 04. Hobbies Section (Contains Completely Disguised Easter Egg Text) */}
      <section className="space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-jp text-[#B8B1A2]">04. 趣味と関心 · Hobi &amp; Minat</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F6F3EA]">
            Hal-Hal yang Menjadi Sumber Inspirasi
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ZIDANE_PROFILE.hobbies.map((hobby) => {
            const IconComp =
              hobby.id === 'analyze'
                ? RetroGamepadSvg
                : hobby.id === 'music'
                  ? DrumAndRecorderSvg
                  : MangaInkNibSvg;

            return (
              <div key={hobby.id} className="liquid-glass rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between text-xs text-[#B8B1A2]">
                  <IconComp className={`w-5 h-5 ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`} />
                  <span className="font-jp">{hobby.jp}</span>
                </div>

                {hobby.isSecretTrigger ? (
                  /* Completely indistinguishable from standard heading text; clicking fires startling untuned piano slam */
                  <h3 className="relative text-lg font-bold text-[#F6F3EA] select-text">
                    <span className="relative z-0">{hobby.title}</span>
                    <input
                      type="text"
                      value={secretInput}
                      onPointerDown={() => soundManager.playUntunedPianoSlam()}
                      onChange={(e) => handleSecretChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          if (verifyTimerRef.current !== null) {
                            window.clearTimeout(verifyTimerRef.current);
                          }
                          void verifyAttemptNow(secretInput);
                        } else if (e.key === 'Escape') {
                          setSecretInput('');
                        }
                      }}
                      onBlur={() => setSecretInput('')}
                      aria-label="Mempelajari Bahasa Asing"
                      autoComplete="off"
                      spellCheck={false}
                      className="absolute inset-0 w-full h-full opacity-0 bg-transparent text-transparent caret-transparent border-0 outline-none cursor-text"
                    />
                  </h3>
                ) : (
                  <h3 className="text-lg font-bold text-[#F6F3EA]">{hobby.title}</h3>
                )}

                <p className="text-sm text-[#B8B1A2] leading-relaxed">
                  {isHorror && hobby.isSecretTrigger
                    ? 'Nah kan, tangan jahilmu sendiri yang ngetik kode terkutuk itu di sini. Sekarang rasain tuh kaca retak, rantai kekangan, sama ejekan di seluruh halaman.'
                    : hobby.detail}
                </p>
              </div>
            );
          })}
        </div>

        {/* Favorite Music / Playlist Setan Highlight */}
        <div className="liquid-glass-accent manga-panel rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-2xl">
            <PianoKeysSvg
              className={`w-7 h-7 shrink-0 mt-0.5 ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`}
            />
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold text-[#F6F3EA]">
                {isHorror
                  ? 'PLAYLIST SETAN — 4 Lagu Wibu Galau Milik Zidane'
                  : 'Playlist Musik Favorit — Brian the Sun, Tomohisa Sako & Akari Kito'}
              </h3>
              <p className="text-xs sm:text-sm text-[#B8B1A2]">
                {isHorror
                  ? 'Ngakunya developer dark & sangar, tapi lagu kesukaannya Maybe, Floria, Bokutachi No Uta, sama Tiny Light! Di dunia ini kami pelankan nadanya biar kedengeran kayak ritual pemanggil malu.'
                  : 'Terinspirasi dari hobi bermusik: dengarkan 4 trek pilihan (Maybe, Floria, Bokutachi No Uta, Tiny Light) langsung dari pemutar musik di pojok kanan bawah.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => soundManager.start()}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              isHorror
                ? 'bg-red-700 text-white hover:bg-red-600'
                : 'bg-[#F5C451] text-[#09090B] hover:bg-[#FFE28A]'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>{isHorror ? 'Putar Playlist Setan' : 'Putar Playlist Favorit'}</span>
          </button>
        </div>
      </section>
    </div>
  );
};
