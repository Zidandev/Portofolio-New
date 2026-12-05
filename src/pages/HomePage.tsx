import React from 'react';
import { ArrowRight, ExternalLink, Play } from 'lucide-react';
import { PageRoute } from '../components/FloatingLiquidNav';
import { GameDialogueBox } from '../components/GameDialogueBox';
import { LiveWebFrame } from '../components/LiveWebFrame';
import { MangaImageFrame } from '../components/MangaImageFrame';
import { MangaInkNibSvg, PianoKeysSvg, RetroGamepadSvg } from '../components/CustomIcons';
import { HORROR_DIALOGUE, NORMAL_DIALOGUE, PROJECTS, ZIDANE_PROFILE } from '../data/portfolioData';
import { soundManager } from '../audio/SoundManager';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
  isHorror: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, isHorror }) => {
  return (
    <div className="space-y-12 sm:space-y-20">
      {/* Split-Screen Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6 sm:gap-8 liquid-glass manga-panel rounded-2xl p-5 sm:p-10">
          <div className="space-y-4 sm:space-y-5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#B8B1A2]">
              <span>{ZIDANE_PROFILE.education.school}</span>
              <span aria-hidden="true">·</span>
              <span>PPLG / RPL</span>
              <span aria-hidden="true">·</span>
              <span className="font-jp">ゲームとウェブ開発</span>
            </div>

            <h1
              className={`font-extrabold tracking-tight leading-[1.14] text-balance ${
                isHorror
                  ? 'text-2xl sm:text-4xl lg:text-[42px] text-red-100 horror-font-drip horror-glitch-text'
                  : 'text-3xl sm:text-5xl lg:text-[54px] text-[#F6F3EA]'
              }`}
            >
              {isHorror
                ? 'Zidane Sok Jago Kena Teror Sendiri'
                : 'Zidane Achmad Nurjayyin'}
            </h1>

            <p className="text-sm sm:text-lg leading-relaxed text-[#B8B1A2] max-w-[60ch]">
              {isHorror
                ? 'Katanya anak PPLG paling kalcer di SMKN 46, pake jas hitam pose dua jari sok misterius, eh aslinya begadang nangisin bug sambil dengerin Playlist Setan. Sekarang seluruh webmu dikunci, Zaba.'
                : 'Pengembang gim retro dan aplikasi web Next.js. Menggabungkan logika rekayasa perangkat lunak, estetika manga Jepang, serta playlist lagu favorit.'}
            </p>

            <div className="text-xs sm:text-sm text-[#B8B1A2] pt-1 leading-relaxed">
              <span className={isHorror ? 'text-red-400 font-medium' : 'text-[#FFE28A] font-medium'}>
                {isHorror ? '5 Nama Samaran (Biar Kelihatan Keren Katanya):' : 'Nama panggilan:'}
              </span>{' '}
              {isHorror
                ? 'Zidane · Nean (wibu) · Julliann (halu) · Zaba (cupu) · Emvepe (beban)'
                : ZIDANE_PROFILE.aliases.join(' · ')}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('works')}
              className={`inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${
                isHorror
                  ? 'bg-red-700 text-white hover:bg-red-600 focus-visible:ring-red-400'
                  : 'bg-[#F5C451] text-[#09090B] hover:bg-[#FFE28A] focus-visible:ring-[#F5C451]'
              }`}
            >
              <span>{isHorror ? 'Lihat Karya Memalukan' : 'Eksplorasi Karya'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="inline-flex items-center justify-center gap-2 flex-1 sm:flex-initial px-4 sm:px-5 py-3 rounded-xl text-xs sm:text-sm font-medium border border-white/15 text-[#F6F3EA] hover:bg-white/10 cursor-pointer transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
            >
              <span>{isHorror ? 'Aib & Profil' : 'Profil & Keahlian'}</span>
            </button>

            <button
              type="button"
              onClick={() => soundManager.start()}
              className={`inline-flex items-center justify-center gap-2 flex-1 sm:flex-initial px-4 py-3 rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${
                isHorror
                  ? 'text-red-300 hover:bg-red-950/60 focus-visible:ring-red-400'
                  : 'text-[#FFE28A] hover:bg-[#F5C451]/10 focus-visible:ring-[#F5C451]'
              }`}
            >
              <Play className="w-4 h-4 shrink-0" />
              <span>{isHorror ? 'Putar Playlist Setan' : 'Putar Playlist Favorit'}</span>
            </button>
          </div>
        </div>

        {/* Right Hero Portrait Visual */}
        <div className="lg:col-span-5 flex flex-col liquid-glass-accent manga-panel rounded-2xl p-4 sm:p-5">
          <div className="relative flex-1 flex flex-col">
            <MangaImageFrame
              src="/assets/aistudio/Auralys-Poster-20261205-175518_4ef6646c.png"
              alt="Foto Zidane Achmad Nurjayyin"
              aspectClass="aspect-[9/16] max-h-[480px] sm:max-h-[540px] lg:max-h-[560px] mx-auto w-full max-w-[300px] sm:max-w-[340px] lg:max-w-none"
              imgClassName="object-cover object-top"
              isHorror={isHorror}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8B1A2] border-t border-white/10 pt-3">
              <span className="font-jp font-medium text-[#F6F3EA]">
                {isHorror ? '第零話 · Jas Hitam Sok Sigma Padahal Wibu' : '第壱話 · ジダン・アフマド'}
              </span>
              <span className="font-mono-tab">{isHorror ? 'TERKEKANG' : '199X — 2026'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Metric Summary Strip */}
      <section aria-label="Ringkasan Kemampuan" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {(isHorror
          ? [
              { label: 'Katanya Jago Ngoding', value: '8 Stack Halu', sub: 'Aslinya tiap 5 menit bingung nyari bug' },
              { label: 'Bahasa Asing', value: '3 Bahasa', sub: 'Jepang N5 aja nyontek · TOEIC hoki' },
              { label: 'Lagu Terkutuk', value: 'Playlist Setan', sub: '4 lagu galau anime dipaksa sangar' },
              { label: 'Kondisi Saat Ini', value: 'Terkekang', sub: 'Kena prank kode terlarangmu sendiri' },
            ]
          : [
              { label: 'Teknologi & Engine', value: '8 Stack', sub: 'Python · JS · Unity3D · Godot · RenPy' },
              { label: 'Kemampuan Bahasa', value: '3 Bahasa', sub: 'Indonesia · TOEIC · Jepang N5–N4' },
              { label: 'Alat Musik', value: '3 Instrumen', sub: 'Piano · Drum · Recorder' },
              { label: 'Playlist Favorit', value: '4 Lagu', sub: 'Brian the Sun · Tomohisa Sako · Akari Kito' },
            ]
        ).map((metric) => (
          <div key={metric.label} className="liquid-glass rounded-2xl p-4 sm:p-5 space-y-1.5">
            <p className="text-[11px] sm:text-xs text-[#B8B1A2]">{metric.label}</p>
            <p
              className={`text-lg sm:text-2xl font-bold font-mono-tab ${
                isHorror ? 'text-red-400' : 'text-[#F5C451]'
              }`}
            >
              {metric.value}
            </p>
            <p className="text-[11px] sm:text-xs text-[#B8B1A2] leading-snug">{metric.sub}</p>
          </div>
        ))}
      </section>

      {/* Subtle Marquee Section Divider */}
      <div
        className="overflow-hidden border-y border-white/10 py-3 select-none"
        aria-hidden="true"
      >
        <div className="animate-marquee text-xs tracking-wider text-[#B8B1A2] whitespace-nowrap">
          <span className="mx-6">
            {isHorror
              ? 'PLAYLIST SETAN BERPUTAR · ZIDANE SOK SIGMA PAKE JAS HITAM · EMVEPE BEBAN TIM · ZABA KENA KEKANG · GERBANG TERKUTUK TERBUKA · KACA RETAK & DARAH'
              : 'ZIDANE ACHMAD NURJAYYIN · SMKN 46 JAKARTA · UNITY3D & GODOTSCRIPT · NEXT.JS · 日本語 N5–N4 · BRIAN THE SUN & TOMOHISA SAKO'}
          </span>
          <span className="mx-6">
            {isHorror
              ? 'PLAYLIST SETAN BERPUTAR · ZIDANE SOK SIGMA PAKE JAS HITAM · EMVEPE BEBAN TIM · ZABA KENA KEKANG · GERBANG TERKUTUK TERBUKA · KACA RETAK & DARAH'
              : 'ZIDANE ACHMAD NURJAYYIN · SMKN 46 JAKARTA · UNITY3D & GODOTSCRIPT · NEXT.JS · 日本語 N5–N4 · BRIAN THE SUN & TOMOHISA SAKO'}
          </span>
        </div>
      </div>

      {/* Interactive VN / Retro Game Dialogue Box */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-jp text-[#B8B1A2]">
            <RetroGamepadSvg className={`w-4 h-4 ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`} />
            <span>インタラクティブ会話 · Kotak Dialog Gim</span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-bold text-balance ${isHorror ? 'text-red-100 horror-font-drip horror-glitch-text' : 'text-[#F6F3EA]'}`}>
            {isHorror ? 'Ruang Roasting Zidane' : 'Kenalan Lewat Sistem Dialog Visual Novel'}
          </h2>
          <p className="text-sm text-[#B8B1A2] leading-relaxed">
            {isHorror
              ? 'Kotak dialog ini sekarang jadi hakim hidupmu. Klik pilihannya buat dengerin ejekan soal jas hitammu, 5 aliasmu, sama Playlist Setan kesukaanmu.'
              : 'Pilih topik percakapan di samping untuk mengetahui latar belakang, inspirasi estetika kuning keemasan, atau daftar 4 lagu favoritku.'}
          </p>
        </div>

        <div className="lg:col-span-8">
          <GameDialogueBox
            key={isHorror ? 'horror-dialogue' : 'normal-dialogue'}
            dialogueMap={isHorror ? HORROR_DIALOGUE : NORMAL_DIALOGUE}
            isHorror={isHorror}
          />
        </div>
      </section>

      {/* Featured Works Preview + Multi-Page Portal */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-jp text-[#B8B1A2]">ピックアップ作品 · Sorotan Halaman</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#F6F3EA]">
              Karya Pilihan &amp; Eksplorasi Halaman
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('works')}
            className={`inline-flex items-center gap-1.5 text-sm font-medium cursor-pointer hover:underline ${
              isHorror ? 'text-red-400' : 'text-[#F5C451]'
            }`}
          >
            <span>Lihat semua di halaman Karya</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              className="liquid-glass manga-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 sm:gap-5 transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="space-y-3.5 sm:space-y-4">
                {project.liveFrameSrc ? (
                  <LiveWebFrame
                    src={project.liveFrameSrc}
                    displayUrl={project.url}
                    title={project.title}
                    aspectClass="aspect-[4/3]"
                    isHorror={isHorror}
                  />
                ) : (
                  <MangaImageFrame
                    src={project.image}
                    alt={project.title}
                    aspectClass="aspect-[4/3]"
                    isHorror={isHorror}
                  />
                )}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8B1A2]">
                    <span>{project.category} · {project.year}</span>
                    <span className="font-jp">{project.panelNumber}</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#F6F3EA]">{project.title}</h3>
                  <p className="text-xs sm:text-sm text-[#B8B1A2] leading-relaxed">{project.summary}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
                <span className="text-xs text-[#B8B1A2] truncate">{project.stack.join(' · ')}</span>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 hover:underline ${
                    isHorror ? 'text-red-400' : 'text-[#F5C451]'
                  }`}
                >
                  <span>{project.ctaLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Quick Multi-Page Navigation Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="liquid-glass rounded-2xl p-5 text-left cursor-pointer hover:border-[#F5C451]/40 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
          >
            <div className="flex items-center justify-between mb-2">
              <MangaInkNibSvg className={`w-5 h-5 ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`} />
              <ArrowRight className="w-4 h-4 text-[#B8B1A2] group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="font-bold text-[#F6F3EA]">Halaman Profil</h3>
            <p className="text-xs text-[#B8B1A2] mt-1">
              Riwayat SMKN 46 Jakarta, daftar panggilan, skill lengkap, dan hobi.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('works')}
            className="liquid-glass rounded-2xl p-5 text-left cursor-pointer hover:border-[#F5C451]/40 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
          >
            <div className="flex items-center justify-between mb-2">
              <RetroGamepadSvg className={`w-5 h-5 ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`} />
              <ArrowRight className="w-4 h-4 text-[#B8B1A2] group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="font-bold text-[#F6F3EA]">Halaman Karya &amp; Gim</h3>
            <p className="text-xs text-[#B8B1A2] mt-1">
              MiruKoto, Itch.io, inspektor manga, dan prototipe mini interaktif.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="liquid-glass rounded-2xl p-5 text-left cursor-pointer hover:border-[#F5C451]/40 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C451]"
          >
            <div className="flex items-center justify-between mb-2">
              <PianoKeysSvg className={`w-5 h-5 ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`} />
              <ArrowRight className="w-4 h-4 text-[#B8B1A2] group-hover:translate-x-1 transition-transform" />
            </div>
            <h3 className="font-bold text-[#F6F3EA]">Halaman Kontak</h3>
            <p className="text-xs text-[#B8B1A2] mt-1">
              Email langsung, Instagram, YouTube, TikTok, dan formulir pesan.
            </p>
          </button>
        </div>
      </section>
    </div>
  );
};
