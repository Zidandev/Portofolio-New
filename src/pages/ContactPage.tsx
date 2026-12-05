import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, Send } from 'lucide-react';
import { InstagramSvg, TikTokSvg, YouTubeSvg } from '../components/CustomIcons';
import { ZIDANE_PROFILE } from '../data/portfolioData';

interface ContactPageProps {
  isHorror: boolean;
}

export const ContactPage: React.FC<ContactPageProps> = ({ isHorror }) => {
  const [copied, setCopied] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [subject, setSubject] = useState('Kolaborasi Proyek Game / Web');
  const [message, setMessage] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(ZIDANE_PROFILE.links.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const mailtoHref = `mailto:${ZIDANE_PROFILE.links.email}?subject=${encodeURIComponent(
    subject || 'Pesan dari Portofolio'
  )}&body=${encodeURIComponent(
    `Halo Zidane,\n\nNama: ${senderName || '-'}\n\n${message}`
  )}`;

  const socials = [
    {
      name: 'Instagram',
      handle: '@zidanean.gamer',
      url: ZIDANE_PROFILE.links.instagram,
      Icon: InstagramSvg,
      desc: 'Pembaruan proses kreatif, cuplikan gim, dan keseharian.',
    },
    {
      name: 'YouTube',
      handle: '@Zidaneangamer8',
      url: ZIDANE_PROFILE.links.youtube,
      Icon: YouTubeSvg,
      desc: 'Video analisis gim, konten kreatif, dan rekaman proyek.',
    },
    {
      name: 'TikTok',
      handle: '@zidaneangamer',
      url: ZIDANE_PROFILE.links.tiktok,
      Icon: TikTokSvg,
      desc: 'Klip singkat prototipe gim, musik, dan hiburan.',
    },
  ];

  return (
    <div className="space-y-10 sm:space-y-14">
      <section className="space-y-2">
        <p className="text-xs font-jp text-[#B8B1A2]">
          {isHorror ? '第四章 · 誰も連絡してこないぞ' : '第四章 · 連絡先とSNS'}
        </p>
        <h1
          className={`font-extrabold tracking-tight text-balance ${
            isHorror
              ? 'text-2xl sm:text-4xl text-red-100 horror-font-drip horror-glitch-text leading-snug'
              : 'text-2xl sm:text-5xl text-[#F6F3EA]'
          }`}
        >
          {isHorror ? 'Nggak Ada yang Nyariin Lu, Zaba' : 'Hubungi & Terhubung dengan Zidane'}
        </h1>
        <p className="text-sm sm:text-base text-[#B8B1A2] max-w-[62ch]">
          {isHorror
            ? 'Pajang email, IG, YouTube, sama TikTok segala biar dikira sibuk kolaborasi, padahal inbox sepi dan kerjaannya cuma dengerin Playlist Setan sambil nahan ngantuk di depan laptop.'
            : 'Terbuka untuk kolaborasi pembuatan gim indie, pengembangan situs web Next.js, atau diskusi seputar anime, musik, dan bahasa Jepang.'}
        </p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Direct Email + Social Channels */}
        <div className="lg:col-span-5 space-y-5">
          <div className="liquid-glass-accent manga-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#B8B1A2]">
              <Mail className={`w-4 h-4 ${isHorror ? 'text-red-400' : 'text-[#F5C451]'}`} />
              <span>Email Langsung</span>
            </div>
            <p className="text-base sm:text-lg font-bold text-[#F6F3EA] break-all">
              {ZIDANE_PROFILE.links.email}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={`mailto:${ZIDANE_PROFILE.links.email}`}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  isHorror
                    ? 'bg-red-700 text-white hover:bg-red-600'
                    : 'bg-[#F5C451] text-[#09090B] hover:bg-[#FFE28A]'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Email</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium border border-white/15 text-[#F6F3EA] hover:bg-white/10 cursor-pointer whitespace-nowrap transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin' : 'Salin Alamat'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {socials.map((soc) => (
              <a
                key={soc.name}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 hover:border-[#F5C451]/40 transition-colors group"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-white/5 ${
                      isHorror ? 'text-red-400' : 'text-[#F5C451]'
                    }`}
                  >
                    <soc.Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-[#F6F3EA]">{soc.name}</h2>
                    <p className="text-xs text-[#B8B1A2] truncate">{soc.handle} · {soc.desc}</p>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#B8B1A2] group-hover:text-[#F6F3EA] shrink-0" />
              </a>
            ))}
          </div>
        </div>

        {/* Message Composer */}
        <div className="lg:col-span-7 liquid-glass manga-panel rounded-2xl p-5 sm:p-8 space-y-5">
          <div className="border-b border-white/10 pb-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#F6F3EA]">Susun Pesan Cepat</h2>
            <p className="text-xs text-[#B8B1A2] mt-1">
              Pesan akan disiapkan langsung ke aplikasi email kamu menuju{' '}
              {ZIDANE_PROFILE.links.email}.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="block text-xs font-medium text-[#B8B1A2]">
                Nama Pengirim
              </label>
              <input
                id="contact-name"
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Masukkan namamu"
                className="w-full rounded-xl bg-black/40 border border-white/15 px-4 py-2.5 text-sm text-[#F6F3EA] placeholder:text-[#B8B1A2]/50 focus:outline-none focus:border-[#F5C451]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-subject" className="block text-xs font-medium text-[#B8B1A2]">
                Topik Pesan
              </label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl bg-black/40 border border-white/15 px-4 py-2.5 text-sm text-[#F6F3EA] focus:outline-none focus:border-[#F5C451]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-body" className="block text-xs font-medium text-[#B8B1A2]">
                Isi Pesan
              </label>
              <textarea
                id="contact-body"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tulis detail proyek, kolaborasi gim, atau sapaan..."
                className="w-full rounded-xl bg-black/40 border border-white/15 px-4 py-3 text-sm text-[#F6F3EA] placeholder:text-[#B8B1A2]/50 focus:outline-none focus:border-[#F5C451]"
              />
            </div>

            <div className="flex justify-end pt-1">
              <a
                href={mailtoHref}
                className={`inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors ${
                  isHorror
                    ? 'bg-red-700 text-white hover:bg-red-600'
                    : 'bg-[#F5C451] text-[#09090B] hover:bg-[#FFE28A]'
                }`}
              >
                <Send className="w-4 h-4" />
                <span>Buka di Aplikasi Email</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
