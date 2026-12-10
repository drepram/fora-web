// Dev-only prototype surface for /proto/sesi. Never imported in a production build.
import './proto.css';

export default function mount(c) {
  const { upcomingSessions: up, pastSessions: past, dateOf, addDays, today, sameDay, weekStart, daysUntil, DOW, MON, MONTHS, shortDate, pad2, discord } = c;
  const all = [...past, ...up];
  const rel = s => { const n = daysUntil(dateOf(s)); return n === 0 ? 'Hari ini' : n === 1 ? 'Besok' : `${n} hari lagi`; };
  const tag = s => (s.sigcn ? ' · SIG CN' : '');
  const poster = (s, eager) => s.posters?.length
    ? `<img class="px-poster" src="${s.posters[0]}" width="1400" height="1600" alt="Poster ${s.title}" decoding="async" loading="${eager ? 'eager' : 'lazy'}">`
    : `<div class="px-poster px-ph"><span>${s.title}</span></div>`;
  const heading = (t, n, cls = '') => `<h2 class="${cls}">${t} <span>${pad2(n)}</span></h2>`;
  const empty = `<p class="px-empty">Belum ada sesi terjadwal. Jadwal berikutnya diumumkan di <a href="${discord}">Discord FORA</a>.</p>`;
  const facts = s => `<dl class="px-facts"><dt>Tanggal</dt><dd>${s.date}</dd><dt>Waktu</dt><dd>${s.time}</dd><dt>Pemantik</dt><dd>${s.speaker}</dd></dl>`;
  const hero = (s, kicker) => `<a class="ed-hero" href="/sesi/${s.slug}">${poster(s, true)}<div class="ed-hero-info"><div class="px-kicker"><b>${kicker}</b> · ${rel(s)}${tag(s)}</div><h3>${s.title}</h3>${s.subtitle ? `<p>${s.subtitle}</p>` : ''}${facts(s)}<span class="button dark">Detail sesi <span aria-hidden="true">↗</span></span></div></a>`;

  // 1 · Dinding poster — the poster is the content. Promoted: this is now the production /sesi listing.
  const wall = c.sesiListing;

  // 2 · Kalender — pick a day, see its session
  const on = d => all.filter(s => sameDay(dateOf(s), d));
  const calStart = weekStart(today);
  const lastUp = up.length ? weekStart(dateOf(up[up.length - 1])) : calStart;
  const weeks = Math.max(4, Math.round((lastUp - calStart) / 6048e5) + 1);
  const calDay = d => {
    const list = on(d), past_ = d < today, first = d.getDate() === 1 ? `<small>${MON[d.getMonth()]}</small>` : '';
    const cls = `cal-day${sameDay(d, today) ? ' is-today' : ''}${past_ ? ' is-past' : ''}`;
    return list.length
      ? `<button type="button" class="${cls} has-session" data-day="${d.getTime()}" aria-pressed="false" aria-label="${list.map(s => s.title).join(', ')}, ${list[0].date}">${first}${d.getDate()}${list.length > 1 ? `<i>${list.length}</i>` : ''}</button>`
      : `<span class="${cls}">${first}${d.getDate()}</span>`;
  };
  const calCard = s => `<article class="cal-card"><a class="cal-poster" href="/sesi/${s.slug}">${poster(s, true)}</a><div class="cal-info"><div class="px-kicker"><b>${s.date.replace(/ \d{4}$/, '')}</b>${dateOf(s) >= today ? ' · ' + rel(s) : ''}${tag(s)}</div><h3>${s.title}</h3>${s.subtitle ? `<p>${s.subtitle}</p>` : ''}<dl class="px-facts"><dt>Waktu</dt><dd>${s.time}</dd><dt>Pemantik</dt><dd>${s.speaker}</dd></dl><a class="button dark" href="/sesi/${s.slug}">Detail sesi <span aria-hidden="true">↗</span></a></div></article>`;
  const calPast = s => { const d = dateOf(s); return `<a class="cal-past" href="/sesi/${s.slug}"><span class="cal-past-date"><small>${MON[d.getMonth()]}</small><b>${d.getDate()}</b></span><span class="cal-past-info"><b>${s.title}</b><small>${s.speaker}${tag(s)}</small></span>${s.posters?.length ? `<img src="${s.posters[0]}" width="1400" height="1600" alt="" loading="lazy" decoding="async">` : ''}</a>`; };
  const calendar = () => {
    const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(calStart, i));
    const a = days[0], b = days[days.length - 1];
    const span = a.getMonth() === b.getMonth() ? `${MONTHS[a.getMonth()]} ${a.getFullYear()}` : `${MONTHS[a.getMonth()]}${a.getFullYear() === b.getFullYear() ? "" : " " + a.getFullYear()} – ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
    return `<section class="listing px">${heading('Sesi mendatang', up.length)}${!up.length ? empty : ''}<div class="cal"><div class="cal-side"><div class="cal-head"><b>${span.toUpperCase()}</b><span>${weeks} MINGGU KE DEPAN</span></div><div class="cal-dow">${[1, 2, 3, 4, 5, 6, 0].map(i => `<span>${DOW[i]}</span>`).join('')}</div><div class="cal-grid">${days.map(calDay).join('')}</div><div class="cal-legend">${up.map(s => `<button type="button" data-day="${dateOf(s).getTime()}" aria-pressed="false"><b>${shortDate(s)}</b><span>${s.title}</span></button>`).join('')}</div></div><div class="cal-detail" aria-live="polite"></div></div>${heading('Sesi sebelumnya', past.length, 'archive-heading')}<div class="cal-past-list">${past.map(calPast).join('')}</div></section>`;
  };
  const selectDay = (root, t) => {
    const list = on(new Date(+t));
    if (!list.length) return;
    root.querySelectorAll('[data-day]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.day === String(t))));
    root.querySelector('.cal-detail').innerHTML = list.map(calCard).join('');
  };

  // 3 · Editorial — one session gets the weight, the rest is a quiet list
  const edRow = s => `<a class="ed-row" href="/sesi/${s.slug}"><span class="ed-when"><b>${shortDate(s, dateOf(s) < today)}</b><small>${dateOf(s) >= today ? s.time : s.format}</small></span><span class="ed-what"><b>${s.title}</b><small>${s.speaker}${tag(s)}</small></span><span class="ed-arrow" aria-hidden="true">↗</span></a>`;
  const editorial = () => `<section class="listing px">${heading('Sesi mendatang', up.length)}${!up.length ? empty : hero(up[0], 'Sesi berikutnya')}${up.length > 1 ? `<div class="ed-label">Setelah itu</div><div class="ed-list">${up.slice(1).map(edRow).join('')}</div>` : ''}${heading('Sesi sebelumnya', past.length, 'archive-heading')}<div class="ed-list ed-list--past">${past.map(edRow).join('')}</div></section>`;

  const names = ['Dinding poster', 'Kalender', 'Editorial'];
  const variants = [wall, calendar, editorial];
  const root = document.getElementById('proto-root');
  root.innerHTML = `<div class="page-intro"><div class="eyebrow">ARSIP & AGENDA</div><h1>Sesi <em>diskusi.</em></h1><p class="deck">Daftar kegiatan Forum Rangkai, dari diskusi bahan bacaan hingga demonstrasi kode dan perkenalan proyek.</p></div><div id="stage"></div>`;
  document.body.insertAdjacentHTML('beforeend', `<nav class="proto-picker" aria-label="Prototype variants"><span class="proto-picker-highlight" aria-hidden="true"></span>${names.map(n => `<button class="proto-picker-item">${n}</button>`).join('')}</nav>`);

  const stage = document.getElementById('stage');
  const picker = document.querySelector('.proto-picker');
  const highlight = picker.querySelector('.proto-picker-highlight');
  const items = [...picker.querySelectorAll('.proto-picker-item')];
  let current = 0;
  const moveHighlight = () => { const el = items[current]; highlight.style.width = el.offsetWidth + 'px'; highlight.style.transform = `translateX(${el.offsetLeft}px)`; };
  const render = i => { stage.innerHTML = variants[i](); if (i === 1 && up.length) selectDay(stage, dateOf(up[0]).getTime()); };
  const setActive = i => {
    if (i < 0 || i >= variants.length) return;
    current = i;
    items.forEach((el, j) => { el.toggleAttribute('data-active', j === i); if (j === i) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); });
    moveHighlight();
    const url = new URL(location);
    url.searchParams.set('v', i + 1);
    history.replaceState(null, '', url);
    render(i);
  };
  stage.addEventListener('click', e => { const el = e.target.closest('button[data-day]'); if (el) selectDay(stage, el.dataset.day); });
  items.forEach((el, i) => el.addEventListener('click', () => setActive(i)));
  window.addEventListener('resize', moveHighlight);
  document.addEventListener('keydown', e => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const num = parseInt(e.key, 10);
    if (num >= 1 && num <= variants.length) setActive(num - 1);
    else if (e.key === 'ArrowRight') setActive((current + 1) % variants.length);
    else if (e.key === 'ArrowLeft') setActive((current - 1 + variants.length) % variants.length);
  });
  const requested = parseInt(new URLSearchParams(location.search).get('v'), 10);
  setActive(requested >= 1 && requested <= variants.length ? requested - 1 : 0);
  requestAnimationFrame(() => requestAnimationFrame(() => picker.setAttribute('data-ready', '')));
}
