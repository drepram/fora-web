// Dev-only worst-case data for ?data=worst|empty|one|many. Never imported in a production build.
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const at = n => { const t = new Date(); const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + n); return { date: `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`, month: MONTHS[d.getMonth()] }; };
const base = { time: '19.00–20.30 WIB', format: 'Diskusi terbuka', desc: ['Data uji untuk memeriksa tampilan.'] };
const s = (n, o) => ({ ...base, ...at(n), ...o });

const worst = demo => {
  const p = i => demo[i % demo.length].posters;
  return [
    s(0, { slug: 'w-konsensus', title: 'Membedah Konsensus: Raft, Paxos, dan Viewstamped Replication dalam Sistem Terdistribusi Skala Produksi', subtitle: 'Dari makalah asli sampai implementasi yang benar-benar jalan, termasuk bagian yang biasanya dilewati tutorial dan kegagalan yang baru muncul setelah berbulan-bulan di produksi.', speaker: 'Aleksandra Wiśniewska-Kowalczyk, Christopher Alexander Montgomery III, Đặng Thị Ngọc Hân, Konstantin Oberhauser-Wettstein, María José de la Cruz y Fernández, dan Jo', time: '09.00–17.30 WIB', format: 'Lokakarya sehari penuh dengan sesi praktik berkelompok', posters: p(0) }),
    s(0, { slug: 'w-zig', title: 'Zig', speaker: 'Jo', time: '20.00–20.30 WIB' }),
    s(2, { slug: 'w-crd', sigcn: true, title: 'ValidatingAdmissionPolicyBinding & CustomResourceDefinition', subtitle: 'Kubernetes.', speaker: 'bartholomew.fitzgerald@northwind-industries-holdings.example.com', posters: p(1) }),
    s(9, { slug: 'w-biasa', title: 'Membaca Kode Orang Lain', subtitle: 'Cara masuk ke repositori besar tanpa tersesat.', speaker: 'Seán O\'Brien-Ó Súilleabháin (@sean)', posters: p(2) }),
    s(23, { slug: 'w-tahun', title: '王秀英: 分布式系统入门', subtitle: 'Sesi berbahasa Mandarin dengan terjemahan.', speaker: '王秀英', posters: p(3) }),
    s(40, { slug: 'w-jauh', title: 'Sesi keenam, di luar tiga minggu pertama', speaker: '🦊 Fox', posters: p(4) }),
    s(-3, { slug: 'w-lalu-1', title: 'Benachrichtigungseinstellungen und Datenschutzgrundverordnung für Entwickler', speaker: 'Ólafur Darri Ólafsson', posters: p(5) }),
    s(-10, { slug: 'w-lalu-2', sigcn: true, title: 'Go', speaker: 'J' }),
    s(-17, { slug: 'w-lalu-3', title: 'Catatan dari Seratus Wawancara Teknis: Apa yang Sebenarnya Ditanyakan dan Mengapa Jawabannya Jarang Ada di Buku', speaker: 'dana', posters: p(0) }),
  ];
};
const many = demo => [
  ...demo,
  ...Array.from({ length: 6 }, (_, i) => s(20 + i * 7, { slug: `m-up-${i}`, title: `Sesi mendatang nomor ${i + 4}`, speaker: 'Pemantik', posters: demo[i % demo.length].posters })),
  ...Array.from({ length: 30 }, (_, i) => s(-20 - i * 7, { slug: `m-${i}`, title: `Arsip sesi nomor ${30 - i}: ${demo[i % demo.length].title}`, speaker: demo[i % demo.length].speaker, posters: i % 5 === 4 ? undefined : demo[i % demo.length].posters })),
];
const isPast = x => { const m = x.date.match(/(\d+) (\S+) (\d{4})/); const t = new Date(); return new Date(+m[3], MONTHS.indexOf(m[2]), +m[1]) < new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
const firstUpcoming = demo => demo.filter(x => !isPast(x)).slice(0, 1);

export default (demo, mode) => ({
  worst: () => worst(demo),
  many: () => many(demo),
  empty: () => demo.filter(isPast),
  one: () => [...demo.filter(isPast), ...firstUpcoming(demo)],
})[mode]?.() ?? demo;

export function toggle(mode) {
  const states = [['', 'Demo data'], ['worst', 'Worst case'], ['empty', 'Empty'], ['one', 'One'], ['many', 'Many']];
  const href = k => { const u = new URL(location); k ? u.searchParams.set('data', k) : u.searchParams.delete('data'); return u.pathname.startsWith('/sesi/') ? `/sesi${u.search}` : u.pathname + u.search; };
  document.body.insertAdjacentHTML('beforeend', `<nav aria-label="Dev data" style="position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:2147483646;display:flex;gap:2px;padding:3px;border-radius:9px;background:#e5e5e5;font:12px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.15)">${states.map(([k, n]) => `<a href="${href(k)}" style="padding:7px 10px;border-radius:7px;color:#333;text-decoration:none;font-family:inherit!important;${(mode || '') === k ? 'background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.15)' : ''}">${n}</a>`).join('')}</nav>`);
}
