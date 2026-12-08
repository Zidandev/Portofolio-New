import previewMirukotoImg from '../assets/images/preview_mirukoto_web_1796428807001.jpg';
import previewItchioImg from '../assets/images/preview_itchio_web_1796428809548.jpg';

export interface ProjectItem {
  id: string;
  title: string;
  jpSubtitle: string;
  category: string;
  year: string;
  summary: string;
  stack: string[];
  url: string;
  liveFrameSrc?: string;
  ctaLabel: string;
  image: string;
  panelNumber: string;
}

export interface AwardPlaceholderItem {
  id: string;
  title: string;
  jpSubtitle: string;
  issuer: string;
  year: string;
  summary: string;
  badgeText: string;
  panelNumber: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  jpLabel: string;
  items: string[];
  note: string;
}

export interface DialogueNode {
  id: string;
  speaker: string;
  jpSpeaker: string;
  text: string;
  choices?: Array<{
    label: string;
    nextId: string;
  }>;
  nextId?: string;
}

export const ZIDANE_PROFILE = {
  fullName: 'Zidane Achmad Nurjayyin',
  aliases: ['Zidane', 'Nean', 'Julliann', 'Zaba', 'Emvepe (Pepe)'],
  education: {
    school: 'SMKN 46 Jakarta',
    major: 'Pengembangan Perangkat Lunak dan Gim / Rekayasa Perangkat Lunak',
    jpMajor: 'ソフトウェア開発・ゲーム制作専攻',
  },
  languages: [
    {
      name: 'Bahasa Inggris',
      level: 'TOEIC Certified Proficiency',
      jp: '英語（TOEIC）',
    },
    {
      name: 'Bahasa Jepang',
      level: 'Setara JLPT N5 – N4',
      jp: '日本語（N5〜N4相当）',
    },
    {
      name: 'Bahasa Indonesia',
      level: 'Bahasa Ibu / Native',
      jp: 'インドネシア語',
    },
  ],
  hobbies: [
    {
      id: 'analyze',
      title: 'Menganalisis (Game, Anime, Musik)',
      detail: 'Membedah mekanik game loop, narasi anime, serta progresi akor seperti Royal Road.',
      jp: 'ゲーム・アニメ・音楽の分析',
    },
    {
      id: 'language',
      title: 'Mempelajari Bahasa Asing',
      detail: 'Mendalami kosakata Jepang N5–N4, struktur tata bahasa, dan korespondensi TOEIC.',
      jp: '外国語学習',
      isSecretTrigger: true,
    },
    {
      id: 'music',
      title: 'Bermain alat musik (Piano, Drum, Recorder)',
      detail: 'Mengaransemen melodi piano progresi Royal Road, pola ritme drum, dan melodi recorder.',
      jp: '楽器演奏（ピアノ・ドラム・リコーダー）',
    },
  ],
  links: {
    mirukoto: 'https://mirukoto-id.vercel.app/',
    itch: 'https://zidandev.itch.io/',
    instagram: 'https://www.instagram.com/zidanean.gamer/',
    youtube: 'https://www.youtube.com/@Zidaneangamer8',
    tiktok: 'https://www.tiktok.com/@zidaneangamer?',
    email: 'zidaneachmadnurjayyin@gmail.com',
  },
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'code',
    title: 'Bahasa Pemrograman & Web',
    jpLabel: '開発言語とウェブ',
    items: ['Python', 'JavaScript', 'Java', 'C#', 'Next.js'],
    note: 'Fondasi logika algoritmik, arsitektur web modern, hingga pemrograman berorientasi objek.',
  },
  {
    id: 'game',
    title: 'Game Engine & Prototyping',
    jpLabel: 'ゲーム開発と試作',
    items: ['Unity3D', 'GodotScript', 'RenPy', 'Prototipe Game Inovatif'],
    note: 'Merancang prototipe gim retro, visual novel interaktif, dan sistem gameplay eksperimental.',
  },
  {
    id: 'lang',
    title: 'Komunikasi Lintas Bahasa',
    jpLabel: '語学スキル',
    items: ['English (TOEIC)', 'Bahasa Jepang (N5–N4)', 'Bahasa Indonesia'],
    note: 'Menjembatani dokumentasi teknis internasional dan estetika budaya pop Jepang.',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'mirukoto',
    title: 'MiruKoto',
    jpSubtitle: '見る事 · 日本語学習プラットフォーム',
    category: 'Web Application',
    year: 'Web Platform',
    summary:
      'Platform pembelajaran Bahasa Jepang interaktif karya Zidane — mencakup Hiragana, Katakana, Kanji, Kosakata, Tata Bahasa, Partikel, Kamus interaktif, Flashcard, dan sistem level XP.',
    stack: ['Next.js', 'JavaScript', 'Japanese Learning UI'],
    url: 'https://mirukoto-id.vercel.app/',
    liveFrameSrc: 'https://mirukoto-id.vercel.app/',
    ctaLabel: 'Buka MiruKoto',
    image: previewMirukotoImg,
    panelNumber: '第壱幕',
  },
  {
    id: 'itch-arcade',
    title: 'ZidanDev Itch.io',
    jpSubtitle: 'インディーゲーム公開所',
    category: 'Indie Game & Prototipe',
    year: 'Playable Builds',
    summary:
      'Laman resmi rilisan gim indie buatan Zidane termasuk Space Shot, That’s Trash, Game Pilah Sampah 3D, Snake Snike, dan 2d Frits yang bisa langsung dimainkan maupun diunduh.',
    stack: ['Unity3D', 'GodotScript', 'RenPy', 'C#'],
    url: 'https://zidandev.itch.io/',
    liveFrameSrc: '/api/preview/itchio',
    ctaLabel: 'Kunjungi Itch.io',
    image: previewItchioImg,
    panelNumber: '第弐幕',
  },
];

export const AWARDS_PLACEHOLDERS: AwardPlaceholderItem[] = [
  {
    id: 'cert-placeholder-1',
    title: 'Sertifikat & Penghargaan #01 (Placeholder)',
    jpSubtitle: '表彰状 · プレースホルダー',
    issuer: 'Menunggu Unggahan Sertifikat Resmi',
    year: 'Segera Diisi',
    summary:
      'Slot khusus untuk menampilkan sertifikat kejuaraan, kompetensi, atau penghargaan resmi milik Zidane. Siap diganti langsung dengan gambar dan detail sertifikat asli.',
    badgeText: 'Placeholder Sertifikat',
    panelNumber: '第参幕',
  },
  {
    id: 'cert-placeholder-2',
    title: 'Sertifikat Kompetensi / Bahasa #02 (Placeholder)',
    jpSubtitle: '認定証 · プレースホルダー',
    issuer: 'Menunggu Unggahan Sertifikat Resmi',
    year: 'Segera Diisi',
    summary:
      'Ruang arsip untuk piagam TOEIC, sertifikasi pemrograman, atau pencapaian proyek SMKN 46 Jakarta yang akan ditambahkan kemudian.',
    badgeText: 'Placeholder Penghargaan',
    panelNumber: '第四幕',
  },
];

export const NORMAL_DIALOGUE: Record<string, DialogueNode> = {
  start: {
    id: 'start',
    speaker: 'Zidane (Nean)',
    jpSpeaker: 'ジダン · 開発者',
    text: 'Yōkoso! Selamat datang di ruang karya Zidane Achmad Nurjayyin — juga dikenal sebagai Nean, Julliann, Zaba, atau Emvepe. Mau mulai kenalan dari mana?',
    choices: [
      { label: 'Ceritakan latar belakang & keahlianmu', nextId: 'skills' },
      { label: 'Kenapa tema kuning & manga retro?', nextId: 'aesthetic' },
      { label: 'Ada lagu apa di playlist favoritmu?', nextId: 'music' },
    ],
  },
  skills: {
    id: 'skills',
    speaker: 'Zidane (Nean)',
    jpSpeaker: 'スキル紹介',
    text: 'Aku siswa SMKN 46 Jakarta jurusan PPLG/RPL. Aku terbiasa ngoding pakai Python, JS, Java, C#, Next.js, hingga bikin prototipe gim inovatif di Unity3D, GodotScript, dan RenPy — lengkap dengan English TOEIC dan Jepang N5–N4.',
    nextId: 'start',
  },
  aesthetic: {
    id: 'aesthetic',
    speaker: 'Zidane (Nean)',
    jpSpeaker: 'デザインの秘密',
    text: 'Perpaduan Liquid Glass gelap dengan aksen emas hangat, panel manga Jepang, dan nuansa gim retro klasik yang terasa personal!',
    nextId: 'start',
  },
  music: {
    id: 'music',
    speaker: 'Zidane (Nean)',
    jpSpeaker: 'お気に入りプレイリスト',
    text: 'Di pojok kanan bawah ada 4 lagu kesukaanku: Maybe (Brian the Sun), Floria & Bokutachi No Uta (Tomohisa Sako), dan Tiny Light (Akari Kito). Nyalakan saja buat nemenin eksplorasi!',
    nextId: 'start',
  },
};

export const HORROR_DIALOGUE: Record<string, DialogueNode> = {
  start: {
    id: 'start',
    speaker: 'PENGHUNI KACA RETAK',
    jpSpeaker: 'ジダンいじめ中',
    text: 'Woi Zidane! Masih berani melotot ke layar ini? Jas udah hitam rapi sok agen rahasia, pose tangan udah sok keren, tapi isi webmu ketahuan semua. Mau dibully dari sebelah mana dulu nih, Emvepe?',
    choices: [
      { label: 'Kenapa lagu favoritku dibilang Playlist Setan?!', nextId: 'playlist' },
      { label: 'Emang salahnya foto jas hitamku di kanan apa?!', nextId: 'photo' },
      { label: 'Aku kan anak PPLG jago ngoding Java & Next.js!', nextId: 'coding' },
      { label: 'Lepasin rantai ini! Gimana cara balik normal?', nextId: 'trapped' },
    ],
  },
  playlist: {
    id: 'playlist',
    speaker: 'DJ PLAYLIST SETAN',
    jpSpeaker: '悪魔のプレイリスト',
    text: 'Ngakunya developer sangar, tapi playlist-nya Maybe, Floria, Bokutachi No Uta, sama Tiny Light?! Ini mah bukan musik ngoding, ini PLAYLIST SETAN pemanggil rasa malu jam 2 pagi! Dengerin tuh versi melambatnya!',
    nextId: 'start',
  },
  photo: {
    id: 'photo',
    speaker: 'SI TUKANG KOMEN',
    jpSpeaker: '黒スーツの中二病',
    text: 'Lihat fotomu sendiri di kanan: pakai jas resmi, gaya dua jari sok misterius, eh dikelilingin kartu musik anime! Punya 5 nama panggilan (Nean, Julliann, Zaba, Emvepe) tetap aja nggak bikin kamu kelihatan keren, cupu.',
    nextId: 'start',
  },
  coding: {
    id: 'coding',
    speaker: 'BUG PENUNGGU REPO',
    jpSpeaker: 'エラーの呪い',
    text: 'SMKN 46 RPL katanya, 8 tech stack katanya... tapi pas jalanin SpaceShooter Java-mu sendiri aja butuh perjuangan hidup mati! Itu pun kodenya masih sering error jam 3 subuh sambil nangis.',
    nextId: 'start',
  },
  trapped: {
    id: 'trapped',
    speaker: 'RANTAI TERKUTUK',
    jpSpeaker: '逃げられない',
    text: 'Nggak ada tombol keluar, Zaba! Rantai besi, kaca retak, sama darah ini ngunci kamu di sini gara-gara tangan isengmu ngetik kode terkutuk itu. Duduk diam aja sambil nikmatin Playlist Setan!',
    nextId: 'start',
  },
};

export const HORROR_FOURTH_WALL_DIALOGUES: DialogueNode[] = [
  {
    id: 'hw1',
    speaker: 'ZIDANE KENA BATUNYA',
    jpSpeaker: '自業自得だよ',
    text: 'Lah, beneran diketik kode rahasianya di atas "Mempelajari Bahasa Asing"?! Udah dikagetin suara piano berkarat masih aja sok berani. Anak SMKN 46 satu ini emang hobi cari masalah sendiri.',
  },
  {
    id: 'hw2',
    speaker: 'PENGHUNI PLAYLIST SETAN',
    jpSpeaker: '恥ずかしい黒歴史',
    text: 'Katanya si paling retro & misterius pakai 5 alias — Nean, Julliann, Zaba, Emvepe — padahal pas dibuka riwayat musiknya, isinya lagu galau anime semua. Mulai sekarang kami resmikan itu sebagai PLAYLIST SETAN!',
  },
  {
    id: 'hw3',
    speaker: 'PENJAGA RANTAI',
    jpSpeaker: '鎖と血の檻',
    text: 'Lihat sekeliling layarmu nanti: kaca udah kami retakin, rantai kekangan udah dipasang, darah udah netes dari atas. Nggak ada tombol keluar di portofoliomu sendiri, Zaba. Kena mental nggak tuh?',
  },
  {
    id: 'hw4',
    speaker: '読んではいけない歌',
    jpSpeaker: '最後の一行',
    text: 'Nih baca puisi terkutuk di halaman berikutnya kalau memang sok jago. Habis itu nikmatin webmu sendiri yang sekarang isinya penuh ejekan buat kamu!',
  },
];

export const HORROR_TANKA_POEM = {
  title: '読んではいけない歌',
  subtitle: 'Nyanyian yang Terlarang untuk Dibaca',
  stanzas: [
    {
      heading: '気配',
      lines: [
        '夜（よる）の底（そこ）',
        '誰（だれ）かが見（み）てる',
        '窓（まど）の外（そと）',
        '読（よ）んでいるのは',
        '本当（ほんとう）に君（きみ）か',
      ],
    },
    {
      heading: '視線',
      lines: [
        '文字（もじ）の奥（おく）',
        '黒（くろ）い目（め）がある',
        '閉（と）じた本（ほん）',
        'ページの裏（うら）で',
        '君（きみ）を待（ま）っている',
      ],
    },
    {
      heading: '境界',
      lines: [
        '紙（かみ）の壁（かべ）',
        '向（む）こうに誰（だれ）か',
        '指（ゆび）を置（お）く',
        'その指先（ゆびさき）が',
        'こちらへ触（ふ）れてくる',
      ],
    },
    {
      heading: '最後',
      lines: [
        'もう終（お）わり',
        'そう思（おも）っただろう',
        'でもまだ',
        '最後（さいご）の一行（いちぎょう）',
        '君（きみ）が読（よ）んでいる',
      ],
    },
  ],
};
