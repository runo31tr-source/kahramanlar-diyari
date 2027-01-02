/* Kahramanlar Diyarı Studios sitesi */
(() => {
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // süresi dolan yazı (indirim) kendiliğinden kalksın
  $$('[data-bitis]').forEach((e) => { const k = Date.parse(e.dataset.bitis) - Date.now(); if (k <= 0) e.remove(); else if (k < 2 ** 31) setTimeout(() => e.remove(), k); });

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

  // kalan süre: gün, saat, dakika, saniye
  const bol = (h) => { const s = Math.max(0, Math.ceil((h - Date.now()) / 1000)); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; };
  const soz = (n, b, k = 0) => n.slice(k, 3).map((x, i) => `${x} ${b[i + k][x === 1 ? 0 : 1]}`).join(' ');
  // anı ziyaretçinin kendi saatiyle yaz
  const yerelAn = (h, senin) => { const dil = document.documentElement.lang, t = new Date(h), y = dil === 'tr' ? 'tr-TR' : 'en-US', g = new Intl.DateTimeFormat(y, { weekday: 'long', day: 'numeric', month: 'long' }).format(t), s = new Intl.DateTimeFormat(y, { hour: dil === 'tr' ? '2-digit' : 'numeric', minute: '2-digit' }).format(t); return (dil === 'tr' ? `${g}, saat ${s.replace(':', '.')}` : `${g}, ${s}`) + (t.getTimezoneOffset() === -180 ? '' : ` (${senin})`); };
  const rakamYaz = (kutu, n, birim, ilk = 0) => n.slice(ilk).forEach((x, i) => { const r = i ? String(x).padStart(2, '0') : String(x), b = $('b', kutu[i]); if (b.textContent !== r) b.innerHTML = [...r].map((c) => `<i>${c}</i>`).join(''); const e = birim[i + ilk][x === 1 ? 0 : 1], k = $('small', kutu[i]); if (k.textContent !== e) k.textContent = e; });

  // süre dolunca: fragman siteye konur konmaz sayfa kendini yeniler
  const yayinBekle = async (ad) => { for (let i = 0; i < 200; i++) { await bekle(i ? 9000 : 3000); if (document.hidden) continue; try { const t = await (await fetch(location.pathname, { cache: 'no-store' })).text(); if (t.includes(`data-yayin="${ad}"`)) { location.reload(); return; } } catch { /* bağlantı yoksa bir sonrakinde dene */ } } };

  // stüdyo geri sayımları: yeni oyunun fragmanı ve yeni ek paket
  const perde = $('[data-perde]');
  const titre = async (ms) => { if (sakin || document.hidden || !perde || perde.classList.contains('oturdu') || perde.classList.contains('sonuk')) return; perde.classList.add('titrek'); await bekle(ms); perde.classList.remove('titrek'); };
  $$('[data-gs]').forEach((k) => {
    const h = Date.parse(k.dataset.gs), ilk = Number(k.dataset.ilk), birim = JSON.parse(k.dataset.birim), kutu = $$('.gs-saat > span', k), fr = k.classList.contains('gs-fragman');
    $('[data-an]', k).textContent = k.dataset.ne.replace('%', yerelAn(h, k.dataset.senin));
    let dk = -1;
    const vur = () => {
      if (Date.now() >= h) { k.classList.add('bitti'); $('.gs-bitti', k).hidden = false; if (fr && dk >= 0) titre(1300); if (k.dataset.bekle) yayinBekle(k.dataset.bekle); return; }
      const n = bol(h); rakamYaz(kutu, n, birim, ilk);
      if (n[2] !== dk) { $('[data-oku]', k).textContent = k.dataset.kaldi.replace('%', soz(n, birim, ilk)); if (fr && dk >= 0) titre(150); dk = n[2]; } // her dakika başı perdenin arkasındaki lamba bir kez titrer
      k.classList.add('hazir'); setTimeout(vur, ((h - Date.now()) % 1000) + 12);
    };
    vur();
  });
  $$('[data-kalan]').forEach((k) => {
    const h = Date.parse(k.dataset.kalan), b = JSON.parse(k.dataset.birim), d = $('dd', k);
    const vur = () => { if (Date.now() >= h) { k.hidden = true; return; } d.textContent = soz(bol(h), b); setTimeout(vur, ((h - Date.now()) % 1000) + 12); };
    vur();
  });

  // açılış: üç kez yanan fener
  const ac = $('[data-fener]');
  if (ac) {
    const img = $('.acik img', ac), isaret = $('.isaret', ac), cevap = $('.cevap', ac), sahne = $('.sahne', ac);
    // fenerin ve karşı kıyıdaki parkın resim içindeki yeri (genişlik ve yükseklik oranı)
    // r: geri sayım ışığının denizdeki yolu, şehrin kıyısından fenerin dibine (eğrinin dört noktası)
    const YER = { genis: { l: [0.7115, 0.3765], k: [0.3725, 0.4545], r: [[0.3725, 0.4745], [0.56, 0.475], [0.64, 0.56], [0.585, 0.735]] }, dik: { l: [0.867, 0.357], k: [0.535, 0.4265], r: [[0.535, 0.4425], [0.66, 0.4425], [0.775, 0.47], [0.765, 0.535]] } };
    const gecen = $('.gecen', ac), rota = $('.rota', ac); let oran = 0;
    const yerlestir = () => {
      const W = ac.clientWidth, H = ac.clientHeight, dik = matchMedia('(max-aspect-ratio: 4/5)').matches, y = dik ? YER.dik : YER.genis;
      const iw = dik ? 1080 : 1920, ih = dik ? 1620 : 1080, o = Math.max(W / iw, H / ih), p = getComputedStyle(img).objectPosition.split(' ').map((x) => parseFloat(x) / 100);
      const cx = (W - iw * o) * p[0], cy = (H - ih * o) * p[1], n = ([a, b]) => [cx + a * iw * o, cy + b * ih * o];
      const [lx, ly] = n(y.l), [kx, ky] = n(y.k);
      const lamba = $('.lamba', ac), karsi = $('.karsi', ac), yer = $('.isaret-yer', ac);
      for (const e of [lamba, yer]) { e.style.setProperty('--x', lx + 'px'); e.style.setProperty('--y', ly + 'px'); }
      karsi.style.setProperty('--x', kx + 'px'); karsi.style.setProperty('--y', ky + 'px');
      if (gecen) { // uzaktayken küçük ve ufka yakın, yaklaştıkça büyüyor
        const r = y.r.map(n), yer2 = (t) => [0, 1].map((i) => (1 - t) ** 3 * r[0][i] + 3 * (1 - t) ** 2 * t * r[1][i] + 3 * (1 - t) * t * t * r[2][i] + t ** 3 * r[3][i]);
        rota.setAttribute('viewBox', `0 0 ${W} ${H}`); $('path', rota).setAttribute('d', 'M' + Array.from({ length: 25 }, (_, i) => yer2(i / 24).map((v) => v.toFixed(1)).join(' ')).join('L'));
        const [gx, gy] = yer2(oran); gecen.style.setProperty('--x', gx + 'px'); gecen.style.setProperty('--y', gy + 'px'); gecen.style.setProperty('--b', (0.5 + 1.1 * oran ** 1.5).toFixed(3));
      }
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

    // geri sayım
    const say = $('[data-sayac]', ac);
    if (say) {
      const h = Date.parse(say.dataset.sayac), bas = Date.parse(say.dataset.bas), birim = JSON.parse(say.dataset.birim), kutu = $$('.sayac-saat span', say), okunan = $('[data-oku]', say);
      const isaretle = async (karsi) => { await mesgul; if (isaret.disabled) return; ac.classList.remove('yandi'); await bekle(300); await kir('yandi', 3); ac.classList.add('yandi'); if (karsi) { await bekle(500); await kir('cevapli', 3); } };
      const bitir = (canli) => { say.classList.add('bitti'); ac.classList.add('sayac-sonu'); $('.sayac-bitti', say).hidden = false; oran = 1; yerlestir(); if (canli && !sakin) mesgul = isaretle(true); };
      // çıkış anını ziyaretçinin kendi saatiyle yaz
      $('[data-an]', say).textContent = say.dataset.ne.replace('%', yerelAn(h, say.dataset.senin));
      let eski = '', dk = -1, ilkKez = true;
      const vur = () => {
        const n = bol(h), yazi = n.join();
        if (Date.now() >= h) { bitir(!ilkKez); return; }
        if (yazi !== eski) {
          eski = yazi;
          rakamYaz(kutu, n, birim);
          if (n[2] !== dk) { dk = n[2]; okunan.textContent = say.dataset.kaldi.replace('%', soz(n, birim)); oran = Math.min(1, Math.max(0, (Date.now() - bas) / (h - bas))); yerlestir(); if (!ilkKez && !sakin && !document.hidden) mesgul = isaretle(false); } // her dakika başı fener üç kez yanar
        }
        ilkKez = false; say.classList.add('hazir'); setTimeout(vur, ((h - Date.now()) % 1000) + 12);
      };
      vur();
    }
  }

  // stüdyo açılışı: yerine geçince ışık titrer, perdeye bir gölge daha düşer
  const pe = perde;
  if (pe) {
    const b = $('[data-otur]', pe), soz = $('.st-cevap', pe);
    const klak = () => { // leyleğin gagası: iki kuru tahta vuruşu, ardından alçak bir uğultu
      try {
        const c = new AudioContext(), t = c.currentTime + 0.05;
        for (const a of [0, 0.17]) {
          const n = c.createBuffer(1, c.sampleRate * 0.09, c.sampleRate), v = n.getChannelData(0);
          for (let i = 0; i < v.length; i++) v[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.011));
          const k = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); k.buffer = n; f.type = 'bandpass'; f.frequency.value = a ? 1050 : 1350; f.Q.value = 2.6; g.gain.value = 0.9; k.connect(f).connect(g).connect(c.destination); k.start(t + a);
        }
        const g = c.createGain(); g.gain.setValueAtTime(0, t + 0.5); g.gain.linearRampToValueAtTime(0.09, t + 1.6); g.gain.exponentialRampToValueAtTime(0.0005, t + 6.5); g.connect(c.destination);
        for (const q of [55, 58.3, 82.4]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = q; o.connect(g); o.start(t + 0.5); o.stop(t + 6.6); }
        setTimeout(() => c.close(), 7500);
      } catch { /* ses açılamazsa sessiz kalsın */ }
    };
    b.addEventListener('click', async () => {
      if (b.disabled) return; b.disabled = true; klak();
      if (!sakin) { pe.classList.add('sonuk'); await bekle(170); pe.classList.remove('sonuk'); await bekle(90); pe.classList.add('sonuk'); await bekle(420); }
      pe.classList.add('oturdu'); await bekle(sakin ? 0 : 260); pe.classList.remove('sonuk'); await bekle(500);
      soz.textContent = soz.dataset.soz; soz.classList.add('goster');
      await bekle(8500); soz.classList.remove('goster'); pe.classList.remove('oturdu'); await bekle(700); soz.textContent = ''; b.disabled = false;
    });
  }

  // Yelkovan'ın saati: on ikiye on iki kalada durur. Çıkışa 12 dakika kala yürümeye başlar, çıkış anında iki ibre on ikide buluşur. Birkaç saniye sonra hızla dönüp Türkiye saatini yakalar ve hep onu gösterir.
  const kule = $('[data-kule]');
  if (kule) {
    const h = Date.parse(kule.dataset.kule), DUR = 4248, el = kule, soz = $('.st-cevap', kule), b = $('[data-it]', kule); let itiliyor = false; // 4248 derece: 11 tur + 48 dakika
    const yuruyor = () => Date.now() >= h - 72e4, fark = (h / 1000 + 10800) % 86400 - 43200; // fark: çıkış saatiyle on iki arasındaki saniye
    const koy = (yel, ak) => { el.style.setProperty('--yel', yel + 'deg'); el.style.setProperty('--ak', ak + 'deg'); };
    const vur = () => {
      if (!yuruyor()) { setTimeout(vur, Math.min(3e4, h - 72e4 - Date.now() + 8)); return; }
      const g = (Date.now() - h - 3000) / 8000, p = Math.min(1, Math.max(0, sakin && g > 0 ? 1 : g)), s = (Date.now() / 1000 + 10800) % 86400 - fark * (1 - p * p * (3 - 2 * p));
      kule.classList.add('yuruyor'); if (!itiliyor) koy(s / 10, s / 120);
      if (p > 0 && p < 1) requestAnimationFrame(vur); else setTimeout(vur, 1000 - Date.now() % 1000 + 8);
    };
    vur();
    const tak = (c, t, f, g, u) => { const n = c.createBuffer(1, c.sampleRate * u, c.sampleRate), v = n.getChannelData(0); for (let i = 0; i < v.length; i++) v[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * u * .16)); const k = c.createBufferSource(), q = c.createBiquadFilter(), a = c.createGain(); k.buffer = n; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 5; a.gain.value = g; k.connect(q).connect(a).connect(c.destination); k.start(t); };
    b.addEventListener('click', async () => {
      if (b.disabled) return; b.disabled = true;
      if (!yuruyor()) {
        itiliyor = true; try { const c = new AudioContext(), t = c.currentTime + .03; for (let i = 0; i < 5; i++) tak(c, t + i * .085, 2300 + i * 130, .5, .05); tak(c, t + 1.02, 190, 2.4, .5); tak(c, t + 1.03, 95, 2.6, .9); setTimeout(() => c.close(), 2600); } catch { /* ses açılamazsa sessiz */ }
        if (!sakin) { kule.classList.add('itiliyor'); for (const a of [1.6, 3, 4.2, 5, 5.5]) { koy(DUR + a, 1434); await bekle(85); } for (const a of [5.2, 5.6, 5.1, 5.5, 5.3]) { koy(DUR + a, 1434); await bekle(95); } koy(DUR - .9, 1434); await bekle(130); koy(DUR, 1434); await bekle(260); kule.classList.remove('itiliyor'); }
        itiliyor = false; soz.textContent = soz.dataset.durgun;
      } else soz.textContent = soz.dataset.yuruyor;
      soz.classList.add('goster'); b.disabled = false; await bekle(6500); soz.classList.remove('goster');
    });
  }
  // bölüm listesi kaydıkça büyük saatin yelkovanı o bölüme gelir
  const bl = $('[data-bolumler]');
  if (bl) {
    const saat = $('.buyuk-saat', bl), L = $$('[data-b]', bl); let son = 0;
    const git = (n) => { if (n === son) return; son = n; saat.style.setProperty('--yel', n * 30 + 'deg'); saat.style.setProperty('--ak', 330 + n * 2.5 + 'deg'); L.forEach((x) => x.classList.toggle('simdi', +x.dataset.b === n)); $$('text', saat).forEach((x) => x.classList.toggle('simdi', +x.dataset.n === n)); };
    const bak = () => { const o = innerHeight * .46; let n = 1; for (const x of L) if (x.getBoundingClientRect().top < o) n = +x.dataset.b; git(n); };
    addEventListener('scroll', bak, { passive: true }); addEventListener('resize', bak); bak();
  }

  // Dreamstage tabelası: E ile A sönük, arada bir yanmaya çalışırlar. Oyun çıkınca ikisi de yanar. (Saniyede üçten az yanıp söner.)
  const tb = $('[data-tabela]');
  if (tb) {
    const h = Date.parse(tb.dataset.tabela), hal = (x) => { tb.dataset.hal = x; }, oynat = async (L) => { for (const [x, ms] of L) { hal(x); await bekle(ms); } hal(''); };
    let mesgul = false;
    const yak = async () => { mesgul = true; if (!sakin) await oynat([['e', 260], ['', 240], ['tam', 420], ['sonuk', 380]]); tb.classList.add('tam'); };
    const kendi = async () => { for (;;) { await bekle(6000 + Math.random() * 9000); if (tb.classList.contains('tam')) return; if (document.hidden || mesgul) continue; const k = Math.random() < .5 ? 'e' : 'a'; mesgul = true; await oynat([[k, 180], ['', 260], [k, 500 + Math.random() * 900]]); mesgul = false; } };
    if (!tb.classList.contains('tam')) { if (!sakin) kendi(); const kalan = h - Date.now(); if (kalan <= 0) tb.classList.add('tam'); else if (kalan < 2e9) setTimeout(yak, kalan); }
    const b = $('[data-onar]', tb), soz = $('.st-cevap', tb);
    if (b) b.addEventListener('click', async () => {
      if (mesgul || tb.classList.contains('tam')) return; b.disabled = mesgul = true; soz.classList.remove('goster');
      await oynat(sakin ? [['tam', 1800]] : [['e', 300], ['', 260], ['a', 300], ['tam', 1900], ['a', 320], ['tam', 360]]);
      mesgul = false; soz.textContent = soz.dataset.soz; soz.classList.add('goster'); b.disabled = false; await bekle(6000); soz.classList.remove('goster');
    });
  }

  // fragman
  for (const k of $$('.oynatici')) {
    const v = $('video', k), yt = $('.yt', k);
    if (v) {
      v.controls = false; k.classList.add('bekler');
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'dugme oynat-dugme', textContent: k.dataset.oynat });
      const oyna = () => { if (!k.classList.contains('bekler')) return; k.classList.remove('bekler'); b.remove(); v.controls = true; v.play(); };
      b.addEventListener('click', oyna); v.addEventListener('click', oyna); k.append(b);
      v.addEventListener('play', () => $$('.oynatici video').forEach((x) => { if (x !== v) x.pause(); }));
      if (k.dataset.yayin) $$(`[data-izle="${k.dataset.yayin}"]`).forEach((a) => a.addEventListener('click', () => { k.scrollIntoView({ block: 'center' }); oyna(); if (v.paused) v.play(); }));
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
    const goster = (n) => { const l = acik(); no = (n + l.length) % l.length; const a = l[no], r = $('img', d); r.src = a.href; r.alt = a.dataset.y; $('p', d).textContent = a.dataset.k ? `${a.dataset.k}: ${a.dataset.y}` : a.dataset.y; };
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
