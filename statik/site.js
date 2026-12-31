/* Kahramanlar Diyarı sitesi */
(() => {
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // dil seçimi hatırlansın
  $$('[data-dil]').forEach((a) => a.addEventListener('click', () => { document.cookie = `dil=${a.dataset.dil};path=/;max-age=31536000;samesite=lax`; }));

  // telefon menüsü
  const dugme = $('.menu-dugme'), menu = $('.menu');
  if (dugme) {
    const ayarla = (a) => { menu.classList.toggle('acik', a); dugme.classList.toggle('menu-ustte', a); document.body.classList.toggle('kilit', a); dugme.setAttribute('aria-expanded', a); dugme.textContent = a ? dugme.dataset.kapa : dugme.dataset.ac; };
    dugme.addEventListener('click', () => ayarla(!menu.classList.contains('acik')));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('acik')) { ayarla(false); dugme.focus(); } });
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) ayarla(false); });
    matchMedia('(min-width: 1041px)').addEventListener('change', (e) => { if (e.matches) ayarla(false); });
  }

  // açılış: üç kez yanan fener
  const ac = $('[data-fener]');
  if (ac) {
    const img = $('.acik img', ac), isaret = $('.isaret', ac), cevap = $('.cevap', ac), sahne = $('.sahne', ac);
    // fenerin ve karşı kıyıdaki parkın resim içindeki yeri (genişlik ve yükseklik oranı)
    const YER = { genis: { l: [0.7115, 0.3765], k: [0.3725, 0.4545] }, dik: { l: [0.867, 0.357], k: [0.535, 0.4265] } };
    const yerlestir = () => {
      const W = ac.clientWidth, H = ac.clientHeight, dik = matchMedia('(max-aspect-ratio: 4/5)').matches, y = dik ? YER.dik : YER.genis;
      const iw = dik ? 1080 : 1920, ih = dik ? 1620 : 1080, o = Math.max(W / iw, H / ih), p = getComputedStyle(img).objectPosition.split(' ').map((x) => parseFloat(x) / 100);
      const cx = (W - iw * o) * p[0], cy = (H - ih * o) * p[1], n = ([a, b]) => [cx + a * iw * o, cy + b * ih * o];
      const [lx, ly] = n(y.l), [kx, ky] = n(y.k);
      const lamba = $('.lamba', ac), karsi = $('.karsi', ac), yer = $('.isaret-yer', ac);
      for (const e of [lamba, yer]) { e.style.setProperty('--x', lx + 'px'); e.style.setProperty('--y', ly + 'px'); }
      karsi.style.setProperty('--x', kx + 'px'); karsi.style.setProperty('--y', ky + 'px');
      cevap.style.setProperty('--kx', Math.min(Math.max(kx, 130), W - 130) + 'px'); cevap.style.setProperty('--ky', ky + 'px');
    };
    yerlestir(); addEventListener('resize', yerlestir); addEventListener('load', yerlestir);
    const kir = async (sinif, kez, ses) => { for (let i = 0; i < kez; i++) { ac.classList.add(sinif); if (ses) nota(ses, i); await bekle(360); ac.classList.remove(sinif); await bekle(440); } };
    let ctx;
    const nota = (f, i) => { // yumuşak bir çan sesi
      try {
        ctx ??= new AudioContext(); const t = ctx.currentTime, g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.11, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0004, t + 1.5); g.connect(ctx.destination);
        for (const [k, v] of [[1, 1], [2.01, 0.35], [3.98, 0.12]]) { const o = ctx.createOscillator(), h = ctx.createGain(); o.frequency.value = f * k; h.gain.value = v; o.connect(h).connect(g); o.start(t); o.stop(t + 1.6); }
      } catch { /* ses yoksa sessiz devam */ }
    };
    const ilk = async () => { try { await img.decode(); } catch {} if (sakin) { ac.classList.add('yandi'); return; } await bekle(700); await kir('yandi', 3); ac.classList.add('yandi'); };
    let mesgul = ilk();
    isaret.addEventListener('click', async () => {
      if (isaret.disabled) return;
      const yazi = isaret.textContent; isaret.disabled = true; cevap.classList.remove('goster'); await mesgul;
      isaret.textContent = isaret.dataset.bekle;
      if (sakin) { ac.classList.add('cevapli'); cevap.textContent = cevap.dataset.cevap; cevap.classList.add('goster'); await bekle(3500); ac.classList.remove('cevapli'); } else {
        ac.classList.remove('yandi'); await bekle(500); await kir('yandi', 3, 587.33); await bekle(700);
        await kir('cevapli', 3, 880); cevap.textContent = cevap.dataset.cevap; cevap.classList.add('goster'); await bekle(500); ac.classList.add('yandi');
      }
      isaret.textContent = yazi; isaret.disabled = false; await bekle(6000); cevap.classList.remove('goster');
    });
    sahne.dataset.hazir = '1';
  }

  // fragman
  for (const k of $$('.oynatici')) {
    const v = $('video', k), yt = $('.yt', k);
    if (v) {
      v.controls = false; k.classList.add('bekler');
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'dugme oynat-dugme', textContent: k.dataset.oynat });
      const oyna = () => { if (!k.classList.contains('bekler')) return; k.classList.remove('bekler'); b.remove(); v.controls = true; v.play(); };
      b.addEventListener('click', oyna); v.addEventListener('click', oyna); k.append(b);
    }
    if (yt) yt.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${yt.dataset.yt}?autoplay=1&rel=0`; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = yt.getAttribute('aria-label'); yt.replaceWith(f); f.focus(); });
  }

  // kahraman seçimi
  const kh = $('[data-kahramanlar]');
  if (kh) {
    const sek = $$('[role=tab]', kh);
    const sec = (b, odak) => { for (const s of sek) { const a = s === b; s.setAttribute('aria-selected', a); s.tabIndex = a ? 0 : -1; document.getElementById(s.getAttribute('aria-controls')).toggleAttribute('data-gizli', !a); } if (odak) b.focus(); };
    sek.forEach((b, i) => { b.addEventListener('click', () => sec(b)); b.addEventListener('keydown', (e) => { const y = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (y) { e.preventDefault(); sec(sek[(i + y + sek.length) % sek.length], true); } }); });
  }

  // fotoğraflar
  const ga = $('[data-galeri]');
  if (ga) {
    const li = $$('.kareler li', ga);
    $$('.suzgec button', ga).forEach((b) => b.addEventListener('click', () => {
      $$('.suzgec button', ga).forEach((x) => x.setAttribute('aria-pressed', x === b));
      const s = b.dataset.s; li.forEach((l) => { l.hidden = !(s === 'hepsi' || (s === 'arayuz' ? 'a' in l.dataset : l.dataset.p === s)); });
    }));
    const d = document.createElement('dialog'); d.className = 'buyuk-resim';
    d.innerHTML = `<img alt=""><footer><p></p><button type="button" data-o>${ga.dataset.onceki}</button><button type="button" data-i>${ga.dataset.sonraki}</button><button type="button" data-k>${ga.dataset.kapat}</button></footer>`;
    document.body.append(d);
    let no = 0; const acik = () => li.filter((l) => !l.hidden).map((l) => $('a', l));
    const goster = (n) => { const l = acik(); no = (n + l.length) % l.length; const a = l[no], r = $('img', d); r.src = a.href; r.alt = a.dataset.y; $('p', d).textContent = `${a.dataset.k}: ${a.dataset.y}`; };
    ga.addEventListener('click', (e) => { const a = e.target.closest('.kareler a'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); goster(acik().indexOf(a)); d.showModal(); });
    d.addEventListener('click', (e) => { if (e.target.closest('[data-o]')) goster(no - 1); else if (e.target.closest('[data-i]')) goster(no + 1); else if (e.target.closest('[data-k]')) d.close(); });
    d.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') goster(no - 1); if (e.key === 'ArrowRight') goster(no + 1); });
    let x0 = null; d.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    d.addEventListener('touchend', (e) => { if (x0 === null) return; const f = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(f) > 50) goster(no + (f < 0 ? 1 : -1)); });
  }

  // sürümler: hepsini aç, bağlantıyla geleni aç
  const he = $('[data-hepsi]');
  if (he) he.addEventListener('click', () => { const l = $$('.surumler details'), a = l.some((x) => !x.open); l.forEach((x) => { x.open = a; }); he.textContent = a ? he.dataset.kapa : he.dataset.ac; });
  const hedef = () => { const e = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e && e.tagName === 'DETAILS') { e.open = true; e.scrollIntoView(); } };
  hedef(); addEventListener('hashchange', hedef);
})();
