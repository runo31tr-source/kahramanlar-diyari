// Kahramanlar Diyarı Studios sitesi: icerik/ klasöründeki yazılardan dist/ klasörüne hazır sayfalar üretir.
// Ek paket gerekmez: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { M, SAYFA, ST, STUDYO_SAYFA, OYUN } from './icerik/metin.mjs';
import { YK, YOL as YKYOL, YKSAYFA, YKG, IBRE } from './icerik/yelkovan.mjs';
import { DSM, DSYOL, DSG } from './icerik/dreamstage.mjs';

const CIK = 'dist';
const oku = (f) => fs.readFileSync(f, 'utf8');
const json = (f) => JSON.parse(oku(f));
const A = json('icerik/ayarlar.json');
const G = json('icerik/gorseller.json');
const KAHRAMAN = json('icerik/kahramanlar.json');
const PAKET = json('icerik/paketler.json');
const GALERI = json('icerik/galeri.json');
const DILLER = ['tr', 'en'];
const oteki = (d) => (d === 'tr' ? 'en' : 'tr');
if (process.env.VERCEL_PROJECT_PRODUCTION_URL) A.adres = 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL;

// kendi sitesi olan yeni oyunlar: adresler, yazılar, renk, menüdeki ad
const OSITE = {
  yelkovan: { yol: YKSAYFA, m: YK, sinif: 'yk', renk: '#04131a', marka: (d) => ykAd(d) },
  dreamstage: { yol: DSYOL, m: DSM, sinif: 'ds', renk: '#120a0e', marka: () => 'Dreamstage' },
};
const OSAYFA = ['hikaye', 'oynanis', 'galeri', 'duyurular'];

// ---------- yardımcılar ----------
// Vercel'in ziyaretçi sayacı (Web Analytics): yalnız Vercel'de kurulurken eklenir, çerez kullanmaz
const SAYAC_KODU = process.env.VERCEL ? `
<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js"></script>` : '';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const damga = new Map();
function varlik(p) { // dosyanın içeriği değişince adresi de değişsin
  if (!damga.has(p)) damga.set(p, crypto.createHash('sha1').update(fs.readFileSync(path.join('statik', p))).digest('hex').slice(0, 8));
  return `/${p}?v=${damga.get(p)}`;
}
const AY = {
  tr: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
function tarih(v, d) {
  const [y, a, g] = v.split('-').map(Number);
  if (!g) return `${AY[d][a - 1]} ${y}`;
  return d === 'tr' ? `${g} ${AY.tr[a - 1]} ${y}` : `${AY.en[a - 1]} ${g}, ${y}`;
}
const slug = (s) => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// geri sayım: ayarlar.json'daki "sayac". itchSurum son sürüme eşitlenince kendiliğinden kalkar.
const SAYAC = A.sayac && A.itchSurum !== A.surum ? { ...A.sayac, h: new Date(A.sayac.hedef) } : null;
const IST = { timeZone: 'Europe/Istanbul' };
const gunYaz = (d) => SAYAC ? (d === 'tr' ? `${new Intl.DateTimeFormat('tr-TR', { ...IST, day: 'numeric', month: 'long', weekday: 'long' }).format(SAYAC.h)} günü` : `on ${new Intl.DateTimeFormat('en-US', { ...IST, weekday: 'long', month: 'long', day: 'numeric' }).format(SAYAC.h)}`) : undefined;
const anYaz = (d) => { const g = gunYaz(d).replace(/^on | günü$/g, ''), s = new Intl.DateTimeFormat(d === 'tr' ? 'tr-TR' : 'en-US', { ...IST, hour: 'numeric', minute: '2-digit' }).format(SAYAC.h); return d === 'tr' ? `${g}, saat ${s.replace(':', '.')} (${M.tr.sayacYer})` : `${g}, ${s} (${M.en.sayacYer})`; };
// stüdyo ana sayfasındaki geri sayımlar: yeni oyunun fragmanı (ayarlar.json "fragmanSayac") ve Kahramanlar Diyarı'nın ek paketi ("sayac")
const FRAGMAN = A.fragmanSayac ?? null;
const YENILER = A.yeniOyunFragmanlari ?? [], YENI = YENILER[0] ?? null; // yeni oyunun yayındaki fragmanları, en yenisi başta
const Y = A.yelkovan, DS = A.dreamstage; Y.link = Y.itch || A.itchProfil; DS.link = DS.itch || A.itchProfil; const DEMO = DS.demo && !DS.yayinda; // DEMO: Dreamstage'in ücretsiz demosu itch.io'da
 // Yelkovan: "yayinda" true olunca geri sayım kalkar, indirme düğmesi gelir
const saatYaz = (z, d) => { const t = new Date(z), y = d === 'tr' ? 'tr-TR' : 'en-US', g = new Intl.DateTimeFormat(y, { ...IST, weekday: 'long', day: 'numeric', month: 'long' }).format(t), s = new Intl.DateTimeFormat(y, { ...IST, hour: d === 'tr' ? '2-digit' : 'numeric', minute: '2-digit' }).format(t); return d === 'tr' ? `${g}, saat ${s.replace(':', '.')} (${M.tr.sayacYer})` : `${g}, ${s} (${M.en.sayacYer})`; };
function geriSayim(d, tur, href) {
  const m = M[d], t = ST[d], f = tur === 'fragman', yk = tur === 'yelkovan' ? YK[d] : tur === 'dreamstage' && DSM[d], z = yk ? { hedef: (tur === 'yelkovan' ? Y : DS).cikis, baslangic: tur === 'yelkovan' ? '2027-01-01T23:30:00+03:00' : '2027-01-02T11:00:00+03:00', ad: tur } : f ? FRAGMAN : SAYAC, oyun = yk ? tur : f ? FRAGMAN.oyun : 'kahramanlar-diyari', ne = yk ? (DEMO && href && tur === 'dreamstage' ? (z) => z : yk.yer) : f ? t.fragmanYer : t.paketYer;
  const ilk = new Date(z.hedef) - new Date(z.baslangic) < 864e5 ? 1 : 0; // bir günden kısaysa "gün" yazılmaz
  return `<${href ? `a href="${href}"` : 'div'} class="gs gs-${tur === 'dreamstage' ? 'fragman gs-ds' : yk ? 'yk' : f ? 'fragman' : 'paket'}" data-gs="${z.hedef}" data-ilk="${ilk}" data-birim="${esc(JSON.stringify(m.sayacBirim))}" data-kaldi="${esc(m.sayacKaldi('%'))}" data-ne="${esc(ne('%'))}" data-senin="${m.sayacSenin}"${f || yk ? ` data-bekle="${z.ad}"` : ''}>
      <span class="gs-yazi"><b>${OYUN[oyun][d]}</b> <span>${yk ? yk.sayac : f ? FRAGMAN[d] : t.paketSayac}</span> <small data-an>${ne(saatYaz(z.hedef, d))}</small>${DEMO && href && tur === 'dreamstage' ? ` <small data-demo>${yk.demo.kart}</small>` : ''}</span>
      <span class="gs-saat" aria-hidden="true">${m.sayacBirim.map((b, i) => `<span><b>${i > ilk ? '<i>0</i><i>0</i>' : '<i>0</i>'}</b><small data-k="${m.sayacKisa[i]}">${b[1]}</small></span>`).slice(ilk).join('')}</span>
      <span class="gizli" data-oku></span><span class="gs-bitti" hidden>${yk ? `${yk.bitti} ${href ? '' : `<a class="dugme" href="${(tur === 'yelkovan' ? Y : DS).link}" rel="noopener">${yk.itch}</a>`}` : f ? FRAGMAN['bitti-' + d] : t.paketBitti}</span>
    </${href ? 'a' : 'div'}>`;
}
const tamAlt = (m, d) => m.tamSurumAlt + (A.itchSurum !== A.surum ? ' ' + m.tamSurumSimdi(A.itchSurum, gunYaz(d)) : '');
const demoAdres = (p) => (/^https?:/.test(A.demo[p]) ? A.demo[p] : varlik(A.demo[p]));
const demoBoyut = (p) => (/^https?:/.test(A.demo[p]) ? '' : mb(fs.statSync(path.join('statik', A.demo[p])).size));
const mb = (b) => `${Math.round(b / 1048576)} MB`;

function satir(s, d) { // **kalın**, [yazı](adres)
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\[(.+?)\]\((.+?)\)/g, (_, y, h) => {
      if (OSITE[h.slice(6)] && h.startsWith('sayfa:')) return `<a href="${OSITE[h.slice(6)].yol[d].ana}">${y}</a>`;
      if (h.startsWith('sayfa:')) return `<a href="${SAYFA[d][h.slice(6)]}">${y}</a>`;
      if (h === 'itch') h = A.itch;
      if (h === 'itch:yelkovan') h = Y.link;
      if (h === 'itch:dreamstage') h = DS.link;
      return `<a href="${h}" rel="noopener">${y}</a>`;
    });
}
function md(m, d) {
  const cik = []; let liste = null;
  const bitir = () => { if (liste) { cik.push(`<ul>${liste.map((x) => `<li>${satir(x, d)}</li>`).join('')}</ul>`); liste = null; } };
  for (const blok of m.trim().split('\n')) {
    const s = blok.trim();
    if (s.startsWith('- ')) { (liste ??= []).push(s.slice(2)); continue; }
    bitir();
    if (!s) continue;
    if (s.startsWith('## ')) cik.push(`<h2>${satir(s.slice(3), d)}</h2>`);
    else cik.push(`<p>${satir(s, d)}</p>`);
  }
  bitir();
  return cik.join('\n');
}
function yazilar(kls) { // üstte bilgi, sonra Türkçe, ---en--- satırından sonra İngilizce
  return fs.readdirSync(`icerik/${kls}`).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const t = oku(`icerik/${kls}/${f}`).replace(/\r/g, '');
    const [, ust, govde] = t.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const o = { dosya: f.slice(0, -3) };
    for (const l of ust.split('\n')) { const i = l.indexOf(':'); if (i > 0) o[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }
    const [tr, en] = govde.split('---en---');
    o.govde = { tr: tr.trim(), en: (en ?? tr).trim() };
    return o;
  });
}
// her duyuru bir oyuna ait ("oyun:" satırı yoksa Kahramanlar Diyarı). Stüdyo sayfası hepsini, oyunun sayfası yalnızca kendininkini gösterir.
const DUYURU = yazilar('duyurular').map((x) => {
  const oyun = x.oyun ?? 'kahramanlar-diyari';
  if (!OYUN[oyun]) throw new Error(`${x.dosya}: bilinmeyen oyun "${oyun}"`);
  const kok = OSITE[oyun]?.yol ?? (OYUN[oyun].sayfasi ? SAYFA : STUDYO_SAYFA);
  return { ...x, oyun, zaman: x.tarih ?? x.ay, s: Number(x.sira ?? 0), yol: { tr: `${kok.tr.duyurular}/${slug(x.tr)}`, en: `${kok.en.duyurular}/${slug(x.en)}` } };
})
  .sort((a, b) => (b.tarih ?? b.ay + '-00').localeCompare(a.tarih ?? a.ay + '-00') || b.s - a.s);
const KD_DUYURU = DUYURU.filter((x) => x.oyun === 'kahramanlar-diyari'), YK_DUYURU = DUYURU.filter((x) => x.oyun === 'yelkovan'), DS_DUYURU = DUYURU.filter((x) => x.oyun === 'dreamstage');
const HIKAYE = yazilar('hikayeler').map((x) => ({ ...x, paket: Number(x.paket), id: { tr: slug(x.tr), en: slug(x.en) } }));
const SURUM = yazilar('surumler').sort((a, b) => Number(b.surum) - Number(a.surum));

function resim(ad, o = {}) {
  const g = G[ad];
  if (!g) throw new Error('görsel yok: ' + ad);
  const src = (e) => varlik(`gorsel/${ad}-${e}.webp`);
  const orta = g.en.find((e) => e >= 1000) ?? g.en.at(-1);
  return `<img src="${src(orta)}" srcset="${g.en.map((e) => `${src(e)} ${e}w`).join(', ')}" sizes="${o.sizes ?? '100vw'}" width="${g.w}" height="${g.h}" alt="${esc(o.alt ?? '')}"${o.sinif ? ` class="${o.sinif}"` : ''}${o.once ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" style="background-color:${g.renk}${o.stil ? ';' + o.stil : ''}">`;
}

// ---------- ortak parçalar ----------
// sosyal medya: adresler ayarlar.json'da
const sosyal = (itch) => [['Instagram', A.instagram], ['X', A.x], ['YouTube', A.youtube], ['itch.io', itch]].map(([ad, h]) => `<a href="${h}" rel="me noopener">${ad}</a>`);
const LOGO = Object.fromEntries(DILLER.map((d) => [d, oku(`statik/gorsel/logo-${d}.svg`).match(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/).slice(1).map((x) => Math.round(Number(x)))])); // tam logonun ölçüleri
function sayfa({ d, bolum = 'kd', anahtar, yol, otekiYol, baslik, aciklama, govde, sinif = '', og, jsonld }) {
  const m = M[d], S = SAYFA[d], st = ST[d], SS = STUDYO_SAYFA[d], studyo = bolum === 'studyo', os = OSITE[bolum], om = os?.m[d];
  const tam = anahtar === 'ana' ? baslik : `${baslik} | ${studyo ? st.ad : os ? om.ad : m.oyun}`;
  const ogg = A.adres + varlik(`gorsel/${og ?? 'og-' + d}.jpg`);
  const link = (k, ek = '') => `<a href="${(os ? os.yol[d] : S)[k]}"${k === anahtar ? ' aria-current="page"' : ''}${ek}>${(om ?? m).menu[k]}</a>`;
  const dilLink = (x) => x === d ? `<span aria-current="true" lang="${x}">${x.toUpperCase()}</span>` : `<a href="${otekiYol}" lang="${x}" hreflang="${x}" data-dil="${x}" title="${x === 'tr' ? 'Türkçe' : 'English'}">${x.toUpperCase()}</a>`;
  const dil = `<span class="dil" role="group" aria-label="${m.dil}">${dilLink('tr')}${dilLink('en')}</span>`;
  const logo = `<img src="${varlik('gorsel/logo.svg')}" width="44" height="44" alt="">`;
  const stLink = (k) => `<a href="${SS[k]}"${k === anahtar ? ' aria-current="page"' : ''}>${st.menu[k]}</a>`;
  const ust = studyo ? `<header class="st-ust">
  <a class="st-marka" href="${SS.ana}"${anahtar === 'ana' ? ' aria-current="page"' : ''}>${logo}<span class="st-isim"><b>${m.oyun}</b> <small lang="en">Studios</small></span></a>
  <nav aria-label="${m.gezinti}">${stLink('oyunlar')}${stLink('duyurular')}${stLink('hakkimizda')}</nav>
  ${dil}
</header>` : `<div class="st-serit"><a class="st-marka" href="${SS.ana}">${logo}<span>${st.ad}</span></a>${dil}</div>
<header class="ust">
  <a class="marka" href="${(os ? os.yol[d] : S).ana}"${anahtar === 'ana' ? ' aria-current="page"' : ''}>${os ? os.marka(d) : m.oyun}</a>
  <button class="menu-dugme" type="button" aria-expanded="false" aria-controls="menu" data-ac="${m.menuAc}" data-kapa="${m.menuKapa}">${m.menuAc}</button>
  <nav id="menu" class="menu" aria-label="${m.gezinti}">
    ${(os ? OSAYFA : ['duyurular', 'hikaye', 'paketler', 'galeri', 'surumler']).map((k) => link(k)).join('\n    ')}
    ${link('indir', ' class="menu-indir"')}
  </nav>
</header>`;
  const otekiDil = `<a href="${otekiYol}" hreflang="${oteki(d)}" lang="${oteki(d)}" data-dil="${oteki(d)}">${d === 'tr' ? 'English' : 'Türkçe'}</a>`;
  const alt = studyo ? `<footer class="alt">
  <div class="alt-ic">
    <p class="alt-logo"><img src="${varlik(`gorsel/logo-${d}.svg`)}" width="${LOGO[d][0]}" height="${LOGO[d][1]}" alt="${st.ad}"></p>
    <nav aria-label="${m.sayfalar}"><a href="${SS.ana}">${st.anaSayfa}</a><a href="${S.ana}">${m.oyun}</a><a href="${YKYOL[d]}">${YK[d].ad}</a><a href="${DSYOL[d].ana}">${DSM[d].ad}</a>${stLink('duyurular')}${stLink('hakkimizda')}</nav>
    <nav aria-label="${m.takip}">${sosyal(A.itchProfil).join('')}${otekiDil}</nav>
    <p class="alt-not">© 2026–2027 ${st.ad}. ${YENI ? st.altYaziFragman : st.altYazi}</p>
  </div>
</footer>` : `<footer class="alt">
  <div class="alt-ic">
    <p class="alt-ad">${os ? os.marka(d) : m.oyun}</p>
    <nav aria-label="${m.sayfalar}">${(os ? [...OSAYFA, 'indir'] : ['duyurular', 'hikaye', 'paketler', 'galeri', 'surumler', 'indir']).map((k) => link(k)).join('')}</nav>
    <nav aria-label="${m.takip}"><a href="${SS.ana}">${st.ad}</a>${sosyal(os ? { yelkovan: Y, dreamstage: DS }[bolum].link : A.itch).join('')}${otekiDil}</nav>
    ${os ? '' : `<p class="alt-not">${m.uyari}</p>`}
    <p class="alt-not">© 2026–2027 ${st.ad}. ${os ? om.dipnot : m.altYazi}</p>
  </div>
</footer>`;
  return `<!doctype html>
<html lang="${d}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(tam)}</title>
<meta name="description" content="${esc(aciklama)}">
<meta name="theme-color" content="${studyo ? (anahtar === 'ana' ? '#04131a' : '#110e2b') : os ? os.renk : '#0f1842'}">
<link rel="canonical" href="${A.adres}${yol}">
<link rel="alternate" hreflang="${d}" href="${A.adres}${yol}">
<link rel="alternate" hreflang="${oteki(d)}" href="${A.adres}${otekiYol}">
<link rel="alternate" hreflang="x-default" href="${A.adres}${d === 'en' ? yol : otekiYol}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${st.ad}">
<meta property="og:title" content="${esc(baslik)}">
<meta property="og:description" content="${esc(aciklama)}">
<meta property="og:url" content="${A.adres}${yol}">
<meta property="og:image" content="${ogg}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${d === 'tr' ? 'tr_TR' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${varlik('favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${varlik('favicon.png')}" sizes="96x96" type="image/png">
<link rel="apple-touch-icon" href="${varlik('apple-touch-icon.png')}">
<link rel="preload" href="${varlik('yazi/anton-latin-400-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${varlik('yazi/barlow-latin-400-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<style>${YAZITIPI}</style>
<link rel="stylesheet" href="${varlik('stil.css')}">
<script>document.documentElement.classList.add('js')</script>
<script src="${varlik('site.js')}" defer></script>${SAYAC_KODU}
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
</head>
<body class="${studyo ? 'studyo ' : os ? `oyun-site ${os.sinif} ` : ''}${sinif}">
<a class="atla" href="#icerik">${m.atla}</a>
${ust}
<main id="icerik">
${govde}
</main>
${alt}
</body>
</html>`;
}
const kapak = (gorsel, baslik, alt, konum = '50% 50%') => `<section class="kapak">
  ${resim(gorsel, { once: true, stil: `object-position:${konum}` })}
  <div class="kapak-yazi"><h1>${baslik}</h1><p>${alt}</p></div>
</section>`;

function fragman(d) {
  const m = M[d], f = A.fragman[d];
  const ytl = A.youtubeFragman ? `<a href="https://www.youtube.com/watch?v=${A.youtubeFragman}" rel="noopener">${f ? m.fragmanYt : 'YouTube'}</a>` : '';
  const oynatici = f
    ? `<video controls preload="none" playsinline poster="${varlik(`video/${f.kapak}`)}" width="${f.w}" height="${f.h}">
      <source src="${varlik(`video/${f.kucuk}`)}" type="video/mp4" media="(max-width: 820px)">
      <source src="${varlik(`video/${f.buyuk}`)}" type="video/mp4">
    </video>`
    : `<button class="yt" type="button" data-yt="${A.youtubeFragman}" aria-label="${m.fragmanOynat}">${resim('g28', { sizes: '(max-width: 1400px) 100vw, 1400px' })}<span>${m.fragmanOynat}</span></button>`;
  return `<section class="fragman" id="fragman">
  <div class="sar">
    <div class="oynatici" data-oynat="${m.fragmanOynat}">${oynatici}</div>
    <div class="fragman-alt"><h2>${m.fragman}</h2><p>${m.fragmanAlt}</p><p class="yan">${A.fragman[oteki(d)] ? `<a href="${SAYFA[oteki(d)].ana}#fragman" hreflang="${oteki(d)}" data-dil="${oteki(d)}">${m.fragmanDiger}</a>` : ''}${ytl}</p></div>
  </div>
</section>`;
}
// yeni oyunun 16:9 oynatıcısı
const yeniOynatici = (d, f = YENI) => `<div class="oynatici genis" data-oynat="${M[d].fragmanOynat}" data-fragman-yayinda data-yayin="${f.ad}"><video controls preload="none" playsinline poster="${varlik(`video/${f[d].kapak ?? f.kapak}`)}" width="${f.w}" height="${f.h}"><source src="${varlik(`video/${f[d].video}-kucuk.mp4`)}" type="video/mp4" media="(max-width: 820px)"><source src="${varlik(`video/${f[d].video}.mp4`)}" type="video/mp4"></video></div>`;
const yeniFragman = (d, f, i, ek = '') => `<section class="fragman yeni-fragman" id="fragman${i ? '-' + f.ad : ''}">
  <div class="sar">${yeniOynatici(d, f)}
    <div class="fragman-alt"><h2>${f[d].baslik}</h2><p>${f[d].yazi}</p><p class="yan"><a href="${ek || STUDYO_SAYFA[oteki(d)].ana}#fragman${i ? '-' + f.ad : ''}" hreflang="${oteki(d)}" data-dil="${oteki(d)}">${M[d].fragmanDiger}</a></p></div>
  </div>
</section>`;
const duyuruSatir = (x, d) => `<li><a href="${x.yol[d]}"><time datetime="${x.zaman}">${tarih(x.zaman, d)}</time><h3>${esc(x[d])}</h3><p>${esc(x['ozet-' + d])}</p></a></li>`;
const platformlar = (d) => ['windows', 'android', 'linux'].map((p) => {
  return `<li><a class="dugme" href="${demoAdres(p)}" download>${M[d].indirDugme(M[d][p])}</a><span>${demoBoyut(p)}</span></li>`;
}).join('');

function sayac(d) {
  const m = M[d], p = PAKET[SAYAC.paket][d];
  return `<div class="sayac" data-sayac="${SAYAC.hedef}" data-bas="${SAYAC.baslangic}" data-birim="${esc(JSON.stringify(m.sayacBirim))}" data-kaldi="${esc(m.sayacKaldi('%'))}" data-ne="${esc(m.sayacNe('%'))}" data-senin="${m.sayacSenin}">
    <p class="sayac-ad"><a href="${SAYFA[d].paketler}#${slug(p.ad)}">${SAYAC[d]}</a></p>
    <p class="sayac-saat" aria-hidden="true">${m.sayacBirim.map((b, i) => `<span><b>${i ? '<i>0</i><i>0</i>' : '<i>0</i>'}</b><small>${b[1]}</small></span>`).join('')}</p>
    <p class="gizli" data-oku></p>
    <p class="sayac-ne"><span data-an>${m.sayacNe(anYaz(d))}</span> <span class="sayac-isik">${m.sayacIsik}</span></p>
    <div class="sayac-bitti" hidden><p class="sayac-ad">${SAYAC['bitti-' + d]}</p><p>${m.sayacBitti}</p><p><a class="dugme" href="${A.itch}" rel="noopener">${m.sayacGit}</a></p></div>
  </div>`;
}

// ---------- sayfalar ----------
function ana(d) {
  const m = M[d], S = SAYFA[d];
  const son = KD_DUYURU.slice(0, 4), ayrintili = KD_DUYURU.find((x) => x.surum) ?? KD_DUYURU[0];
  const secili = [HIKAYE[0], HIKAYE.find((h) => h.paket === 4), HIKAYE.find((h) => h.paket === 10)].filter(Boolean);
  const ilkCumle = (h, n) => h.govde[d].split('\n\n').slice(0, n).map((p) => `<p>${satir(p, d)}</p>`).join('');
  return `<section class="acilis${SAYAC ? ' sayacli' : ''}" data-fener>
  <div class="sahne" aria-hidden="true">
    <picture class="acik"><source media="(max-aspect-ratio: 4/5)" srcset="${varlik('gorsel/hero-tel-1080.webp')}" width="1080" height="1620"><img src="${varlik('gorsel/hero-1280.webp')}" srcset="${varlik('gorsel/hero-1280.webp')} 1280w, ${varlik('gorsel/hero-1920.webp')} 1920w" sizes="100vw" width="1920" height="1080" alt="" fetchpriority="high"></picture>
    <picture class="kapali"><source media="(max-aspect-ratio: 4/5)" srcset="${varlik('gorsel/hero-tel-kapali-1080.webp')}" width="1080" height="1620"><img src="${varlik('gorsel/hero-kapali-1280.webp')}" srcset="${varlik('gorsel/hero-kapali-1280.webp')} 1280w, ${varlik('gorsel/hero-kapali-1920.webp')} 1920w" sizes="100vw" width="1920" height="1080" alt=""></picture>
    ${SAYAC ? '<svg class="rota"><path/></svg><i class="gecen"></i>' : ''}<i class="isik lamba"></i><i class="isik karsi"></i>
  </div>
  ${SAYAC ? sayac(d) : ''}
  <div class="isaret-yer"><button class="isaret" type="button" data-bekle="${m.isaretBekle}">${m.isaret}</button></div>
  <p class="cevap" role="status" data-cevap="${esc(m.cevap)}"></p>
  <div class="acilis-yazi">
    <h1>${m.oyunB.map((s) => `<span>${s}</span>`).join(' ')}</h1>
    <p class="slogan">${m.slogan}</p>
    <p class="dugmeler"><a class="dugme" href="${S.indir}">${m.demoIndir}</a><a class="dugme ikinci" href="#fragman">${m.fragmanIzle}</a></p>
    ${SAYAC ? '' : `<p class="haber"><a href="${ayrintili.yol[d]}">${esc(ayrintili[d])}</a></p>`}
  </div>
</section>
${fragman(d)}
<section class="haberler">
  <div class="sar iki">
    <div class="sol"><h2>${m.sonDuyuru}</h2><a class="gec" href="${S.duyurular}">${m.tumDuyuru}</a></div>
    <ul class="duyuru-liste">${son.map((x) => duyuruSatir(x, d)).join('')}</ul>
  </div>
</section>
<section class="kahramanlar" style="--renk:${KAHRAMAN[0].renk}" data-kahramanlar>
  <div class="sar">
    <div class="bas"><h2>${m.kahraman}</h2><p>${m.kahramanAlt}</p></div>
    <div class="sekmeler" role="tablist" aria-label="${m.kahraman}">${KAHRAMAN.map((k, i) => `<button role="tab" id="s-${k.id}" aria-controls="k-${k.id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" style="--renk:${k.renk}" data-renk="${k.renk}">${k[d].ad}</button>`).join('')}</div>
    ${KAHRAMAN.map((k, i) => { const x = k[d]; return `<article class="kahraman" role="tabpanel" id="k-${k.id}" aria-labelledby="s-${k.id}" style="--renk:${k.renk}"${i ? ' data-gizli' : ''}>
      <div class="portre">${resim(k.gorsel, { sizes: '(max-width: 820px) 100vw, 46vw', alt: `${x.ad}, ${x.rol}` })}</div>
      <div class="kimlik">
        <h3><span>${x.ad}</span> <small>${x.rol}</small></h3>
        <p class="ozet">${x.ozet}</p>
        <dl class="yetenek">${x.yetenek.map(([t, y]) => `<div><dt><kbd>${t}</kbd></dt><dd>${y}</dd></div>`).join('')}<div><dt>${m.pasif}</dt><dd>${x.pasif}</dd></div></dl>
        ${x.hikaye.map((p) => `<p>${p}</p>`).join('')}
      </div>
    </article>`; }).join('\n')}
  </div>
</section>
<section class="gokyuzu">
  <div class="sar bas"><h2>${m.gokyuzu}</h2><p>${m.gokyuzuAlt}</p></div>
  <div class="serit">${PAKET.map((p) => `<a href="${S.paketler}#${slug(p[d].ad)}" style="--renk:${p.renk}">${resim(p.gorsel, { sizes: '(max-width: 820px) 100vw, 1100px', stil: p.konum ? `object-position:${p.konum}` : '' })}<span class="ad">${p[d].ad}</span><span class="kisa">${p[d].kisa}</span></a>`).join('')}</div>
</section>
<section class="anlar">
  <div class="sar">
    <div class="bas"><h2>${m.hikaye}</h2><p>${m.hikayeAlt}</p></div>
    ${secili.map((h, i) => `<article class="an an-${i + 1}"><a href="${S.hikaye}#${h.id[d]}">${resim(h.gorsel, { sizes: i ? '(max-width: 820px) 100vw, 40vw' : '(max-width: 820px) 100vw, 60vw', stil: h.konum ? `object-position:${h.konum}` : '' })}</a><div><h3><a href="${S.hikaye}#${h.id[d]}">${esc(h[d])}</a></h3>${ilkCumle(h, i ? 1 : 2)}<a class="gec" href="${S.hikaye}#${h.id[d]}">${m.devam}</a></div></article>`).join('')}
    <p class="tumu"><a class="gec" href="${S.hikaye}">${m.tumHikaye}</a></p>
  </div>
</section>
<section class="sabah" id="indir">
  <div class="sabah-gorsel">${resim('sabah', { sizes: '100vw' })}</div>
  <div class="sar iki">
    <div class="sol"><h2>${m.indirB}</h2><p>${m.indirAlt}</p><a class="gec" href="${S.indir}">${m.indirSayfa}</a></div>
    <div><ul class="platform">${platformlar(d)}</ul><div class="tam"><h3>${m.tamSurum}</h3><p>${tamAlt(m, d)}</p><a class="gec" href="${A.itch}" rel="noopener">${m.itchGit}</a></div></div>
  </div>
</section>`;
}
const duyurular = (d) => `${kapak('g29', M[d].duyurularB, M[d].duyurularA, '50% 40%')}
<section class="sar dar"><ul class="duyuru-liste genis">${KD_DUYURU.map((x) => duyuruSatir(x, d)).join('')}</ul><p class="tumu alt-bosluk"><a class="gec" href="${STUDYO_SAYFA[d].duyurular}">${ST[d].stDuyuru}</a></p></section>`;
const duyuru = (x, d) => `<article class="yazi">
  ${YENI && x.sayac === 'fragman' ? `<div class="yazi-video" id="fragman"><div class="sar">${yeniOynatici(d)}</div></div>` : `<div class="yazi-gorsel">${resim(x.gorsel, { once: true, stil: x.konum ? `object-position:${x.konum}` : '' })}</div>`}
  <div class="sar dar">${x.cizim ? `<p class="gorsel-not">${ST[d].gorselNot}</p>` : ''}<p class="ust-bilgi"><time datetime="${x.zaman}">${tarih(x.zaman, d)}</time></p><h1>${esc(x[d])}</h1>${FRAGMAN && x.sayac === 'fragman' ? geriSayim(d, 'fragman') : x.sayac === 'yelkovan' ? (Y.yayinda ? ykYayinda(d) : geriSayim(d, 'yelkovan')) : x.oyun === 'dreamstage' ? (DS.yayinda ? `<div class="yk-yayinda" data-yayin="dreamstage"><p>${DSM[d].yayinda}</p><a class="dugme" href="${DS.link}" rel="noopener">${DSM[d].indir}</a></div>` : geriSayim(d, 'dreamstage') + (DEMO ? `<p class="dugmeler"><a class="dugme" href="${DS.link}" rel="noopener">${DSM[d].demo.dugme}</a></p>` : '')) : ''}${md(x.govde[d], d)}
  <p class="tumu">${x.surum ? `<a class="gec" href="${SAYFA[d].surumler}#v${x.surum.replace('.', '-')}">${M[d].ilgiliSurum(x.surum)}</a>` : ''}${OSITE[x.oyun] ? `<a class="gec" href="${OSITE[x.oyun].yol[d].ana}">${OSITE[x.oyun].m[d].geri}</a>` : ''}${OYUN[x.oyun].sayfasi ? `<a class="gec" href="${SAYFA[d].duyurular}">${M[d].duyuruGeri}</a>` : `<a class="gec" href="${STUDYO_SAYFA[d].duyurular}">${ST[d].duyuruGeri}</a>`}</p></div>${YENI && x.sayac === 'fragman' ? YENILER.slice(1).map((f, i) => yeniFragman(d, f, i + 1, x.yol[oteki(d)])).join('') : ''}
</article>`;
const hikaye = (d) => `${kapak('hero', M[d].hikayeB, M[d].hikayeA, '72% 38%')}
<section class="kod"><div class="sar iki"><h2>${M[d].hikayeKod}</h2><dl>${M[d].kod.map(([k, v], i) => `<div><dt>${k}</dt><dd>${v}</dd><i style="--n:${i + 1}" aria-hidden="true">${'<b></b>'.repeat(i + 1)}</i></div>`).join('')}</dl></div></section>
<div class="oyku-liste">${HIKAYE.map((h, i) => `<article class="oyku${i % 2 ? ' ters' : ''}" id="${h.id[d]}">
  <div class="oyku-gorsel">${resim(h.gorsel, { sizes: '(max-width: 900px) 100vw, 56vw', stil: h.konum ? `object-position:${h.konum}` : '' })}</div>
  <div class="oyku-yazi"><h2>${esc(h[d])}</h2>${md(h.govde[d], d)}<p class="nereden"><a href="${SAYFA[d].paketler}#${slug(PAKET[h.paket][d].ad)}">${M[d].hikayePaket(PAKET[h.paket][d].ad)}</a></p></div>
</article>`).join('')}</div>`;
const paketler = (d) => { const m = M[d]; return `${kapak('g21', m.paketlerB, m.paketlerA, '50% 70%')}
<div class="paket-liste">${PAKET.map((p) => { const x = p[d], s = SURUM.find((v) => v.paket === String(p.no)), h = HIKAYE.find((y) => y.paket === p.no && p.no); const im = GALERI.filter((g) => g.paket === p.no && !g.arayuz).map((g) => g.gorsel).filter((g) => g !== p.genis && g !== p.ayni).slice(0, 2); return `<section class="paket" id="${slug(x.ad)}" style="--renk:${p.renk}">
  <div class="paket-gorsel">${resim(p.genis ?? p.gorsel, { sizes: '100vw' })}</div>
  <div class="sar iki">
    <div class="sol"><h2>${x.ad}${p.yeni ? ` <em>${m.yeni}</em>` : ''}</h2><dl>${x.bolum ? `<div><dt>${m.bolumler}</dt><dd>${x.bolum.replace(/^[^:]+: /, '')}</dd></div>` : ''}${p.sure ? `<div><dt>${m.sure}</dt><dd>${p.sure[d]}</dd></div>` : ''}${SAYAC && SAYAC.paket === p.no ? `<div class="kalan" data-kalan="${SAYAC.hedef}" data-birim="${esc(JSON.stringify(m.sayacBirim))}"><dt>${m.sayacKalan}</dt><dd>${anYaz(d)}</dd></div>` : ''}</dl></div>
    <div><p class="buyuk">${x.metin}</p>${im.length > 1 ? `<div class="ikili">${im.map((g) => resim(g, { sizes: '(max-width: 820px) 50vw, 30vw' })).join('')}</div>` : ''}<p class="tumu">${s ? `<a class="gec" href="${SAYFA[d].surumler}#v${s.surum.replace('.', '-')}">${m.surumde(s.surum)}</a>` : ''}${h ? `<a class="gec" href="${SAYFA[d].hikaye}#${h.id[d]}">${m.oykusu}</a>` : ''}</p></div>
  </div>
</section>`; }).join('')}</div>`; };
const galeri = (d) => { const m = M[d]; const L = GALERI.map((g) => ({ ...g, ad: g.arayuz ? `${g.gorsel}-${d}` : g.gorsel })); const var_ = [...new Set(L.map((g) => g.paket))].sort((a, b) => a - b);
  return `${kapak('g23', m.galeriB, m.galeriA, '50% 60%')}
<section class="galeri" data-galeri data-onceki="${m.onceki}" data-sonraki="${m.sonraki}" data-kapat="${m.kapat}">
  <div class="suzgec" role="group" aria-label="${m.galeriB}"><button type="button" aria-pressed="true" data-s="hepsi">${m.hepsi}</button><button type="button" aria-pressed="false" data-s="arayuz">${m.arayuz}</button>${var_.map((n) => `<button type="button" aria-pressed="false" data-s="${n}">${PAKET[n][d].ad}</button>`).join('')}</div>
  <ul class="kareler">${L.map((g) => `<li data-p="${g.paket}"${g.arayuz ? ' data-a' : ''}><a href="${varlik(`gorsel/${g.ad}-${G[g.ad].en.at(-1)}.webp`)}" data-y="${esc(g[d])}" data-k="${PAKET[g.paket][d].ad}">${resim(g.ad, { sizes: '(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw', alt: g[d] })}</a></li>`).join('')}</ul>
</section>`; };
const surumler = (d) => { const m = M[d]; return `${kapak('g31', m.surumlerB, m.surumlerA, '50% 60%')}
<section class="sar dar surum-bas"><p class="buyuk">${m.surumDurum(A.surum, A.itchSurum, gunYaz(d))}</p><p><button class="metin-dugme" type="button" data-hepsi data-ac="${m.tumunuAc}" data-kapa="${m.tumunuKapa}">${m.tumunuAc}</button></p></section>
<section class="sar dar surumler">${SURUM.map((s, i) => `<details id="v${s.surum.replace('.', '-')}"${i < 2 ? ' open' : ''}><summary><span class="no">${s.surum}</span><span class="su-ad">${esc(s[d])}</span><time datetime="${s.ay}">${tarih(s.ay, d)}</time>${s.surum === A.surum && A.surum !== A.itchSurum ? `<em>${m.hazirlaniyor}</em>` : s.surum === A.itchSurum ? `<em class="var">${m.itchte}</em>` : ''}</summary><div class="notlar">${md(s.govde[d], d)}${s.gorsel ? resim(s.gorsel, { sizes: '(max-width: 820px) 100vw, 800px' }) : ''}</div></details>`).join('')}</section>`; };
const indir = (d) => { const m = M[d]; return `<div class="gunduz">${kapak('sabah', m.indirSB, m.indirSA, '50% 60%')}
<section class="sar platform-genis">${['windows', 'android', 'linux'].map((p) => `<article><h2>${m[p]}</h2><p><a class="dugme" href="${demoAdres(p)}" download>${m.indirDugme(m[p])}</a> <span class="boyut">${demoBoyut(p)}</span></p><h3>${m.nasil}</h3><ol>${m.adimlar[p].map((a) => `<li>${a}</li>`).join('')}</ol><h3>${m.sistem}</h3><p>${m.gerek[p]}</p></article>`).join('')}</section>
<section class="sar tam-serit"><div><h2>${m.tamSurum}</h2><p>${tamAlt(m, d)}</p></div><a class="dugme koyu" href="${A.itch}" rel="noopener">${m.itchGit}</a></section>
<section class="sar iki"><h2>${m.kontroller}</h2><div><h3>${m.bilgisayar}</h3><dl class="tuslar">${m.tuslar.map(([k, v]) => `<div><dt><kbd>${k}</kbd></dt><dd>${v}</dd></div>`).join('')}</dl><h3>${m.telefonda}</h3><p>${m.telefon}</p></div></section>
<section class="sar iki"><h2>${m.sorun}</h2><dl class="sorular">${m.sorular.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
<section class="sar"><p class="uyari">${m.uyari}</p></section></div>`; };

// ---------- stüdyo sayfaları ----------
const stDuyuruSatir = (x, d) => `<li><a href="${x.yol[d]}"><span class="kucuk">${resim(x.gorsel, { sizes: '(max-width: 820px) 30vw, 260px', stil: x.konum ? `object-position:${x.konum}` : '' })}</span><span class="bilgi"><b style="color:${OYUN[x.oyun].renk}">${OYUN[x.oyun][d]}</b> <time datetime="${x.zaman}">${tarih(x.zaman, d)}</time></span><h3>${esc(x[d])}</h3><p>${esc(x['ozet-' + d])}</p></a></li>`;
function stAna(d) {
  const t = ST[d], m = M[d], S = SAYFA[d], yeni = DUYURU.find((x) => x.oyun === 'dreamstage');
  const perde = (ek, sinif, once) => `<picture${sinif ? ` class="${sinif}"` : ''}><source media="(max-aspect-ratio: 4/5)" srcset="${varlik(`gorsel/ds-dik${ek}-720.webp`)} 720w, ${varlik(`gorsel/ds-dik${ek}-1080.webp`)} 1080w" sizes="100vw" width="1080" height="1620"><img src="${varlik(`gorsel/ds-serit${ek}-1944.webp`)}" srcset="${[1296, 1944, 2592].map((e) => `${varlik(`gorsel/ds-serit${ek}-${e}.webp`)} ${e}w`).join(', ')}" sizes="max(100vw, 240vh - 370px)" width="2592" height="1080" alt=""${once ? ' fetchpriority="high"' : ' loading="lazy"'}></picture>`;
  const yayinda = YENI && `<a class="gs gs-fragman" href="#fragman" data-izle="${YENI.ad}"><span class="gs-yazi"><b>${OYUN[YENI.oyun][d]}</b> <span>${YENI[d].yayinda ?? t.yayinda}</span> <small>${YENI[d].sure}</small></span><span class="dugme">${t.izle}</span></a>`;
  const sayaclar = [FRAGMAN ? geriSayim(d, 'fragman', yeni.yol[d]) : DS.yayinda ? `<a class="gs gs-fragman gs-ds" href="${DSYOL[d].ana}" data-yayin="dreamstage"><span class="gs-yazi"><b>${DSM[d].ad}</b> <span>${DSM[d].yayinda}</span></span><span class="dugme">${YK[d].sayfa}</span></a>` : geriSayim(d, 'dreamstage', DSYOL[d].ana), SAYAC && geriSayim(d, 'paket', S.ana)].filter(Boolean);
  return `${ykAcilis(d, true, sayaclar.length ? `<div class="st-sayaclar" role="group" aria-label="${t.sayaclar}">${sayaclar.join('\n    ')}</div>` : '')}
<section class="st-acilis ikinci-sahne" data-perde>
  <div class="st-sahne" aria-hidden="true">${perde('', '', true)}${perde('-alti', 'alti')}</div>
  <div class="st-yazi">
    <h2><span>${t.yeni[0]}</span> <span>${t.yeni[1]}</span>${YENI ? ` <span>${YENI[d].altBaslik}</span>` : ''}</h2>
    <p>${t.yeniAlt}${DEMO ? ` <b data-demo>${DSM[d].demo.var}</b>` : ''}</p>
    <div class="dugmeler">${DEMO ? `<a class="dugme" href="${DS.link}" rel="noopener">${DSM[d].demo.dugme}</a>` : ''}${YENI && !DEMO ? `<a class="dugme" href="#fragman" data-izle="${YENI.ad}">${t.izle}</a>` : ''}<a class="dugme${YENI || DEMO ? ' ikinci' : ''}" href="${DSYOL[d].ana}">${YK[d].sayfa}</a><button class="dugme ikinci" type="button" data-otur>${t.otur}</button></div>
    <p class="st-cevap" role="status" data-soz="${esc(t.oturdu)}"></p>
  </div>
</section>
${YENILER.map((f, i) => yeniFragman(d, f, i)).join('\n')}
<section class="st-oyunlar" id="${d === 'tr' ? 'oyunlar' : 'games'}">
  <div class="sar">
    <h2>${t.oyunlar}</h2>
    <article class="st-oyun">
      <a class="uclu" href="${S.ana}" aria-label="${t.kdGit}">${KAHRAMAN.map((k) => resim(k.gorsel, { sizes: '(max-width: 820px) 33vw, 20vw' })).join('')}</a>
      <div class="st-oyun-yazi">
        <h3><a href="${S.ana}">${m.oyun}</a></h3>
        <p class="buyuk">${t.kdAlt}</p>
        <p class="dugmeler"><a class="dugme" href="${S.ana}">${t.kdGit}</a><a class="dugme ikinci" href="${S.indir}">${t.kdDemo}</a></p>
      </div>
    </article>
    <div class="st-ikili">${[[YKYOL[d], 'yk-kapak', YK[d].tamAd, (Y.yayinda ? YK[d].kartAltYayin : YK[d].kartAlt) + (INDIRIM ? ` <b data-bitis="${INDIRIM}">${YK[d].indirimKisa}</b>` : ''), '#ffc478', Y.link], [DSYOL[d].ana, 'ds-tabela', OYUN.dreamstage[d], t.dsKart + (DEMO ? ` ${DSM[d].demo.kart}` : ''), '#ff8f66', DS.link, DEMO && DSM[d].demo.dugme]].map(([h, g, ad, alt, renk, itch, itchAd]) => `<article><a class="kare" href="${h}" tabindex="-1" aria-hidden="true">${resim(g, { sizes: '(max-width: 820px) 100vw, 46vw' })}</a><h3><a href="${h}" style="color:${renk}">${ad}</a></h3><p>${alt}</p><p class="tumu"><a class="gec" href="${h}">${YK[d].sayfa}</a><a class="gec" href="${itch}" rel="noopener">${itchAd || YK[d].itchAd}</a></p></article>`).join('')}</div>
  </div>
</section>
<section class="st-haberler">
  <div class="sar">
    <h2>${t.sonDuyuru}</h2>
    <ul class="duyuru-liste resimli">${DUYURU.slice(0, 5).map((x) => stDuyuruSatir(x, d)).join('')}</ul>
    <p class="tumu"><a class="gec" href="${STUDYO_SAYFA[d].duyurular}">${t.tumDuyuru}</a></p>
  </div>
</section>
<section class="st-biz" id="${d === 'tr' ? 'hakkimizda' : 'about'}">
  <div class="biz-yazi">
    <h2>${t.menu.hakkimizda}</h2>
    <p class="biz-bas">${t.biz}</p>
    <p>${t.bizAlt(`<a href="${S.ana}">${m.oyun}</a>`, `<a href="${YKYOL[d]}">${YK[d].ad}</a>`, `<a href="${DSYOL[d].ana}">${OYUN.dreamstage[d]}</a>`)}</p>
  </div>
  <picture><source media="(max-width: 820px)" srcset="${[720, 1310].map((e) => `${varlik(`gorsel/biz-dik-${e}.webp`)} ${e}w`).join(', ')}" sizes="100vw" width="1310" height="1000"><img src="${varlik('gorsel/biz-serit-1800.webp')}" srcset="${[1200, 1800, 2400].map((e) => `${varlik(`gorsel/biz-serit-${e}.webp`)} ${e}w`).join(', ')}" sizes="100vw" width="2400" height="1000" alt="${esc(t.bizResim)}" loading="lazy" decoding="async"></picture>
</section>
<section class="st-takip">
  <div class="sar"><h2>${t.takip}</h2><ul>${sosyal(A.itchProfil).map((x) => `<li>${x}</li>`).join('')}</ul></div>
</section>`;
}
const stDuyurular = (d) => `<section class="st-haberler sayfa">
  <div class="sar">
    <h1>${ST[d].sonDuyuru}</h1><p class="buyuk">${ST[d].duyurularA}</p>
    <ul class="duyuru-liste resimli">${DUYURU.map((x) => stDuyuruSatir(x, d)).join('')}</ul>
  </div>
</section>`;

// ---------- Yelkovan ----------
const ibreler = (sinif, ek = '') => `<svg class="ibreler ${sinif}" viewBox="-1 -1 2 2" aria-hidden="true">${ek}<path class="ak" d="${IBRE.akrep}"/><path class="yel" fill-rule="evenodd" d="${IBRE.yelkovan}"/><circle class="gobek" r=".05"/></svg>`;
const ykAd = (d) => `<span class="gizli">${YK[d].ad}</span><span class="yk-ad${d === 'en' ? ' yk-en' : ''}" aria-hidden="true">${d === 'en' ? '' : 'YELK'}<svg viewBox="-1 -1 2 2"><circle r=".865" fill="none" stroke="currentColor" stroke-width=".27"/><path class="yel" d="M0 .12V-.6" stroke="currentColor" stroke-width=".13"/><path class="ak" d="M0 .12V-.42" stroke="currentColor" stroke-width=".19"/></svg>${d === 'en' ? 'WINDCHASER' : 'VAN'}</span>`;
// itch.io indirimi (ayarlar.json yelkovan.indirimBitis): bitiş saatinde site.js yazıyı kaldırır, sonraki kurulumda hiç yazılmaz
const INDIRIM = Y.yayinda && Y.indirimBitis && Date.now() < Date.parse(Y.indirimBitis) ? Y.indirimBitis : '';
const ykYayinda = (d) => `<div class="yk-yayinda" data-yayin="yelkovan"><p>${YK[d].yayinda}</p><a class="dugme" href="${Y.link}" rel="noopener">${YK[d].indir}</a>${INDIRIM ? `<p class="yk-indirim" data-bitis="${INDIRIM}">${YK[d].indirim}</p>` : ''}</div>`;
// açılış: canlı ibreli saat kulesi. Saat 11.48'de durur; çıkışa 12 dakika kala yürümeye başlar, çıkışta iki ibre on ikide buluşur (site.js)
function ykAcilis(d, anaSayfa, alt = '') {
  const t = YK[d], h = anaSayfa ? 'h2' : 'h1';
  return `<section class="yk yk-acilis${alt ? ' seritli' : ''}" data-kule="${Y.cikis}">
  <div class="yk-sahne"><div class="yk-kare"><picture><source media="(max-aspect-ratio: 4/5)" srcset="${[720, 1080].map((e) => `${varlik(`gorsel/yk-dik-${e}.webp`)} ${e}w`).join(', ')}" sizes="100vw" width="1080" height="1620"><img src="${varlik('gorsel/yk-serit-1944.webp')}" srcset="${[1296, 1944, 2592].map((e) => `${varlik(`gorsel/yk-serit-${e}.webp`)} ${e}w`).join(', ')}" sizes="max(100vw, 200vh)" width="2592" height="1296" alt="${esc(t.kapakAlt)}" fetchpriority="high"></picture>${ibreler('kule-ibre')}</div></div>
  <div class="yk-yazi">
    ${anaSayfa ? `<h1 class="gizli">${ST[d].ad}</h1>` : ''}<${h}><span class="yk-seri">${t.seri}</span> ${ykAd(d)}</${h}>
    <p class="yk-kanca">${t.kanca}</p>
    ${Y.yayinda ? ykYayinda(d) : geriSayim(d, 'yelkovan')}
    <p class="dugmeler">${anaSayfa ? `<a class="dugme" href="${YKYOL[d]}">${t.sayfa}</a>` : `<a class="dugme" href="${YKSAYFA[d].hikaye}">${t.oku}</a>`}${Y.yayinda ? '' : `<a class="dugme ikinci" href="${Y.link}" rel="noopener">${t.itchAd}</a>`}<button class="dugme ikinci" type="button" data-it>${t.it}</button></p>
    <p class="st-cevap" role="status" data-durgun="${esc(t.kipirdamaz)}" data-yuruyor="${esc(t.isliyor)}"></p>
  </div>
  ${alt}
</section>`;
}
// ---------- iki yeni oyunun ortak parçaları ----------
const osResim = (ad, d) => (ad.startsWith('*') ? `${ad.slice(1)}-${d}` : ad); // altyazısı resmin içinde olanın iki dilde ayrı resmi var
const osKareler = (L, d, sizes) => `<ul class="kareler">${L.map(([ad, tr, en]) => { const a = osResim(ad, d), y = d === 'tr' ? tr : en; return `<li><a href="${varlik(`gorsel/${a}-${G[a].en.at(-1)}.webp`)}" data-y="${esc(y)}">${resim(a, { sizes, alt: y })}</a></li>`; }).join('')}</ul>`;
const galeriBag = (d) => `data-galeri data-onceki="${M[d].onceki}" data-sonraki="${M[d].sonraki}" data-kapat="${M[d].kapat}"`;
const osGaleri = (ad, d, g, konum) => { const t = OSITE[ad].m[d]; return `${kapak(g, t.fotoB, t.fotoA, konum)}\n<section class="galeri" ${galeriBag(d)}>${osKareler(ad === 'yelkovan' ? YKG : DSG, d, '(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw')}</section>`; };
const osFoto = (ad, d, L) => { const t = OSITE[ad].m[d]; return `<section class="os-foto" ${galeriBag(d)}><div class="sar"><h2>${t.fotoB}</h2>${osKareler(L, d, '(max-width: 820px) 50vw, 25vw')}<p class="tumu"><a class="gec" href="${OSITE[ad].yol[d].galeri}">${t.fotoGit}</a></p></div></section>`; };
const osHaber = (ad, d, L) => `<section class="st-haberler yk-haber"><div class="sar"><h2>${OSITE[ad].m[d].haberB}</h2><ul class="duyuru-liste resimli">${L.map((x) => stDuyuruSatir(x, d)).join('')}</ul></div></section>`;
const osDuyurular = (ad, d, L) => { const t = OSITE[ad].m[d]; return `<section class="st-haberler sayfa"><div class="sar"><h1>${t.haberB}</h1><p class="buyuk">${t.duyurularA}</p><ul class="duyuru-liste resimli">${L.map((x) => stDuyuruSatir(x, d)).join('')}</ul></div></section>`; };
const tusListe = (L) => `<dl class="tuslar">${L.map(([k, v]) => `<div><dt><kbd>${k}</kbd></dt><dd>${v}</dd></div>`).join('')}</dl>`;
const bilgiListe = (L) => `<dl class="tuslar">${L.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

const ykKapakSaat = (i) => `<svg class="ibreler kucuk-saat" viewBox="-1.1 -1.1 2.2 2.2" aria-hidden="true" style="--yel:${i * 30}deg;--ak:${330 + i * 2.5}deg"><circle r="1" class="cember"/><path class="ak" d="M0 .1V-.5"/><path class="yel" d="M0 .14V-.8"/></svg>`;
const ykCikis = (d) => { const t = YK[d]; return `<section class="yk-cikis"><div class="sar">
  <div><h2>${Y.yayinda ? t.yayinda.replace(/\.$/, '') : t.cikisB}</h2><p class="buyuk">${Y.yayinda ? t.cikti : t.cikis}</p></div>
  <a class="dugme" href="${Y.link}" rel="noopener">${Y.yayinda ? t.indir : t.itch}</a>
</div></section>`; };
const yelkovan = {
  ana: (d) => { const t = YK[d]; return `${ykAcilis(d, false)}
<section class="yk-hikaye"><div class="sar">
  <h2>${t.hikayeB}</h2>
  <div class="yk-metin">${t.hikaye.map((p) => `<p>${p}</p>`).join('')}</div>
  <blockquote><p>${t.soz}</p><footer>${t.sozAlt}</footer></blockquote>
  <div class="son"><p class="buyuk">${t.hikaye2}</p><p class="tumu"><a class="gec" href="${YKSAYFA[d].hikaye}">${t.hikayeGit}</a></p></div>
</div></section>
<section class="yk-ruzgar">${resim('yk-sehir', { sizes: '100vw', alt: '' })}<div class="sar"><div><h2>${t.zB}</h2><p class="buyuk">${t.zA}</p><p class="tumu"><a class="gec" href="${YKSAYFA[d].oynanis}">${t.zGit}</a></p></div></div></section>
${osFoto('yelkovan', d, YKG.slice(0, 4))}
${ykCikis(d)}
${osHaber('yelkovan', d, YK_DUYURU)}`; },
  hikaye: (d) => { const t = YK[d]; let n = 0;
    const kadran = `<circle class="cember" r=".985"/>${Array.from({ length: 60 }, (_, i) => `<path class="ciz${i % 5 ? '' : ' kalin'}" d="M0-.95V${i % 5 ? '-.905' : '-.875'}" transform="rotate(${i * 6})"/>`).join('')}${Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${(Math.sin(a) * .735).toFixed(3)}" y="${(-Math.cos(a) * .735).toFixed(3)}" data-n="${i + 1}">${i + 1}</text>`; }).join('')}`;
    return `${kapak('yk-kule', YK[d].menu.hikaye, t.hikayeA, '50% 18%')}
<section class="yk-hikaye"><div class="sar">
  <h2>${t.hikayeB}</h2>
  <div class="yk-metin">${t.hikaye.map((p) => `<p>${p}</p>`).join('')}</div>
  <blockquote><p>${t.soz}</p><footer>${t.sozAlt}</footer></blockquote>
  <p class="buyuk">${t.hikaye2}</p>
</div></section>
<section class="yk-ibreler"><div class="sar">
  <div class="bas"><h2>${t.ibreB}</h2><p>${t.ibreA}</p></div>
  <div class="yk-iki">${t.ibreler.map(([k, ad, y]) => `<article class="${k}"><svg viewBox="${k === 'akrep' ? '-.125 -.6 .25 .86' : '-.1 -.92 .2 1.24'}" aria-hidden="true"><path fill-rule="evenodd" d="${IBRE[k]}"/></svg><div><h3>${ad}</h3><p>${y}</p></div></article>`).join('')}</div>
</div></section>
<section class="yk-dost">${resim('yk-guguk', { sizes: '(max-width: 820px) 100vw, 58vw', alt: '' })}<div class="yk-dost-yazi"><h2>${t.dostB}</h2>${t.dost.map(([ad, y]) => `<h3>${ad}</h3><p>${y}</p>`).join('')}</div></section>
<section class="yk-bolumler" data-bolumler><div class="sar">
  <div class="yk-kadran"><div class="bas"><h2>${t.bolumB}</h2><p>${t.bolumA}</p></div>${ibreler('buyuk-saat', kadran)}</div>
  <div>${t.perdeler.map(([ad, L]) => `<h3>${ad}</h3><ol start="${n + 1}">${L.map(([b, y]) => { n++; return `<li data-b="${n}">${ykKapakSaat(n)}<div><h4>${b}</h4><p>${y}</p></div></li>`; }).join('')}</ol>`).join('')}</div>
</div></section>
${ykCikis(d)}`; },
  oynanis: (d) => { const t = YK[d]; return `${kapak('yk-ucus', t.menu.oynanis, t.oynanisA, '50% 50%')}
<section class="yk-hikaye"><div class="sar"><h2>${t.zB}</h2><div class="yk-metin"><p>${t.zA}</p></div></div></section>
<section class="yk-ibreler yk-yet"><div class="sar"><h2>${t.yetB}</h2><dl>${t.yet.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></section>
<section class="yk-dost">${resim('yk-korfez', { sizes: '(max-width: 820px) 100vw, 58vw', alt: '' })}<div class="yk-dost-yazi"><h2>${t.sehirB}</h2><p>${t.sehirA}</p>${t.sehir.map(([ad, y]) => `<h3>${ad}</h3><p>${y}</p>`).join('')}</div></section>
<section class="yk-hikaye"><div class="sar"><h2>${t.dukB}</h2><div class="yk-metin">${t.duk.map((p) => `<p>${p}</p>`).join('')}</div></div></section>
<section class="os-tus"><div class="sar iki"><div class="sol"><h2>${t.tusB}</h2><p>${t.tusA}</p></div>${tusListe(t.tus)}</div></section>
${ykCikis(d)}`; },
  galeri: (d) => osGaleri('yelkovan', d, 'yk-korfez', '50% 50%'),
  duyurular: (d) => osDuyurular('yelkovan', d, YK_DUYURU),
  indir: (d) => { const t = YK[d]; return `<section class="os-indir"><div class="sar"><h1>${t.tamAd}</h1><p class="buyuk">${Y.yayinda ? t.indirAYayin : t.indirA}</p>${Y.yayinda ? ykYayinda(d) : `${geriSayim(d, 'yelkovan')}<p class="dugmeler"><a class="dugme" href="${Y.link}" rel="noopener">${t.itch}</a></p>`}</div></section>
<section class="os-tus"><div class="sar iki"><h2>${t.kurB}</h2><ol class="os-adim">${t.kur.map((x) => `<li>${x}</li>`).join('')}</ol></div></section>
<section class="os-tus"><div class="sar iki"><h2>${t.bilgiB}</h2>${bilgiListe(t.bilgi)}</div></section>
<section class="os-tus"><div class="sar iki"><div class="sol"><h2>${t.tusB}</h2><p>${t.tusA}</p></div>${tusListe(t.tus)}</div></section>`; },
};

// ---------- Dreamstage ----------
// açılış: oyundaki ışıklı tabela. E ile A sönük; oyun çıkınca ikisi de yanar (site.js). Geri sayım tabelanın altındaki panoda.
function dsAcilis(d) {
  const t = DSM[d], kat = (k) => `<img class="k-${k}" src="${varlik(`gorsel/ds-kapi-${k}-1380.webp`)}" srcset="${[690, 1380].map((e) => `${varlik(`gorsel/ds-kapi-${k}-${e}.webp`)} ${e}w`).join(', ')}" sizes="max(72vw, 128vh)" width="1380" height="290" alt="" decoding="async">`;
  return `<section class="ds-acilis${DS.yayinda ? ' tam' : ''}" data-tabela="${DS.cikis}">
  <div class="ds-sahne"><div class="ds-kare">${resim('ds-kapi', { once: true, sizes: 'max(100vw, 178vh)', alt: t.tabela })}${['e', 'a', 'tam', 'sonuk'].map(kat).join('')}
    <div class="ds-pano">${DS.yayinda ? `<p class="ds-pano-yazi" data-yayin="dreamstage">${t.yayinda}</p>` : geriSayim(d, 'dreamstage')}</div></div></div>
  <div class="ds-yazi">
    <p class="st-cevap" role="status" data-soz="${esc(t.onarCevap)}"></p>
    <h1><span class="gizli">${t.ad}: </span>${t.alt}</h1>
    <p class="ds-kanca">${t.kanca}${DEMO ? ` <b data-demo>${t.demo.var}</b>` : ''}</p>
    <p class="dugmeler">${DS.yayinda || DEMO ? `<a class="dugme" href="${DS.link}" rel="noopener">${DEMO ? t.demo.dugme : t.indir}</a>` : ''}<a class="dugme${DS.yayinda || DEMO ? ' ikinci' : ''}" href="#fragman" data-izle="oynanis">${t.izle}</a>${DS.yayinda ? `<a class="dugme ikinci" href="${DSYOL[d].hikaye}">${t.oku}</a>` : `${DEMO ? '' : `<a class="dugme ikinci" href="${DS.link}" rel="noopener">${t.itchAd}</a>`}<button class="dugme ikinci" type="button" data-onar>${t.onar}</button>`}</p>
  </div>
</section>`;
}
const dsBilet = (d, h = 'h2') => { const t = DSM[d], b = t.bilet; return `<section class="ds-bilet-yer"${DS.yayinda ? ' data-yayin="dreamstage"' : ''}><div class="ds-bilet">
  <div class="govde"><p class="koltuk">${b.koltuk} <b>${b.no}</b></p><div><${h}>${t.ad}</${h}><p class="ne"><span>${b.gun}</span> <span>${b.saat}</span></p><p>${DS.yayinda ? b.yaziYayin : DEMO ? t.demo.bilet : b.yazi}</p></div></div>
  <div class="kocan"><a class="dugme" href="${DS.link}" rel="noopener">${DS.yayinda ? t.indir : DEMO ? t.demo.dugme : t.itch}</a></div>
</div><p class="ds-uyari"><b>${t.uyariB}:</b> ${t.uyari}</p></section>`; };
// altı koltuk: beşi dolu, altıncısı boş
const dsKoltuklar = `<svg class="ds-koltuklar" viewBox="0 0 660 150" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<g transform="translate(${i * 110} 0)"${i === 5 ? ' class="bos"' : ''}><path class="k" d="M18 62q0-16 16-16h42q16 0 16 16v56H18z"/><path class="o" d="M8 104h12v40H8zM90 104h12v40H90zM14 116h82v22H14z"/>${i < 5 ? `<path class="b" d="M55 ${[20, 26, 16, 24, 22][i]}a17 17 0 0 1 9 31q17 5 17 27v30H29v-30q0-22 17-27a17 17 0 0 1 9-31z"/>` : ''}</g>`).join('')}</svg>`;
const dsFragman = (d, ad, anahtar) => { const f = YENILER.find((x) => x.ad === ad); return f ? yeniFragman(d, f, 0, DSYOL[oteki(d)][anahtar]) : ''; };
const dreamstage = {
  ana: (d) => { const t = DSM[d]; return `${dsAcilis(d)}
<section class="ds-yan"><div class="ds-yan-yazi"><h2>${t.koltukB}</h2>${t.koltuk.map((p) => `<p>${p}</p>`).join('')}<p class="tumu"><a class="gec" href="${DSYOL[d].hikaye}">${t.oku}</a></p></div>${resim('ds-11', { sizes: '(max-width: 820px) 100vw, 62vw', alt: '' })}</section>
${dsFragman(d, 'oynanis', 'ana')}
<section class="ds-uc"><div class="sar"><div class="bas"><h2>${t.ucB}</h2><p>${t.ucA}</p></div>
  <div class="uclu-duzen">${t.uc.map(([g, b, y], i) => `<article>${resim(osResim(g, d), { sizes: i ? '(max-width: 820px) 100vw, 36vw' : '(max-width: 820px) 100vw, 56vw', alt: '' })}<h3>${b}</h3><p>${y}</p></article>`).join('')}</div>
  <p class="tumu"><a class="gec" href="${DSYOL[d].oynanis}">${t.ucGit}</a></p></div></section>
${dsBilet(d)}
${osFoto('dreamstage', d, [DSG[0], DSG[3], DSG[8], DSG[12]])}
${osHaber('dreamstage', d, DS_DUYURU)}`; },
  hikaye: (d) => { const t = DSM[d]; return `${kapak(osResim('*ds-13', d), t.menu.hikaye, t.hikayeA, '50% 30%')}
<section class="ds-masal"><div class="sar"><h2>${t.masalB}</h2><div>${t.masal.map((p) => `<p>${p}</p>`).join('')}${dsKoltuklar}</div></div></section>
<section class="ds-yan ters"><div class="ds-yan-yazi"><h2>${t.yilB}</h2>${t.yil.map((p) => `<p>${p}</p>`).join('')}<blockquote><p>${t.telefon}</p><footer>${t.telefonAlt}</footer></blockquote></div>${resim('ds-09', { sizes: '(max-width: 820px) 100vw, 62vw', alt: '' })}</section>
<section class="ds-kim"><div class="sar"><h2>${t.kimB}</h2><div class="kimler">${t.kim.map(([g, ad, y]) => `<article>${resim(g, { sizes: '(max-width: 820px) 100vw, 60vw', alt: ad })}<h3>${ad}</h3><p>${y}</p></article>`).join('')}</div></div></section>
<section class="ds-kural"><div class="kagit"><h2>${t.kuralB}</h2><ol>${t.kural.map((x) => `<li>${x}</li>`).join('')}</ol><p class="imza">${t.kuralImza}</p></div><p class="kaynak">${t.kuralAlt}</p></section>
${dsFragman(d, 'hikaye', 'hikaye')}
${dsBilet(d)}`; },
  oynanis: (d) => { const t = DSM[d]; return `${kapak('ds-06', t.menu.oynanis, t.oynanisA, '50% 50%')}
<div class="oyku-liste">${t.yap.map(([g, b, y], i) => `<article class="oyku${i % 2 ? ' ters' : ''}"><div class="oyku-gorsel">${resim(osResim(g, d), { sizes: '(max-width: 900px) 100vw, 56vw', alt: '' })}</div><div class="oyku-yazi"><h2>${b}</h2><p class="buyuk">${y}</p></div></article>`).join('')}</div>
<section class="os-tus"><div class="sar iki"><h2>${t.tusB}</h2>${tusListe(t.tus)}</div></section>
${dsFragman(d, 'oynanis', 'oynanis')}
${dsBilet(d)}`; },
  galeri: (d) => osGaleri('dreamstage', d, 'ds-12', '50% 60%'),
  duyurular: (d) => osDuyurular('dreamstage', d, DS_DUYURU),
  indir: (d) => { const t = DSM[d]; return `<section class="os-indir"><div class="sar"><h1>${t.tamAd}</h1><p class="buyuk">${DS.yayinda ? t.indirAYayin : DEMO ? t.demo.indirA : t.indirA}</p>${DEMO ? `<p class="dugmeler"><a class="dugme" href="${DS.link}" rel="noopener">${t.demo.dugme}</a></p>` : ''}${DS.yayinda ? '' : geriSayim(d, 'dreamstage')}</div></section>
${dsBilet(d)}
<section class="os-tus"><div class="sar iki"><h2>${DEMO ? t.demo.kurB : t.kurB}</h2><ol class="os-adim">${(DEMO ? t.demo : t).kur.map((x) => `<li>${x}</li>`).join('')}</ol></div></section>
<section class="os-tus"><div class="sar iki"><h2>${t.bilgiB}</h2>${bilgiListe(t.bilgi)}</div></section>
<section class="os-tus"><div class="sar iki"><h2>${t.tusB}</h2>${tusListe(t.tus)}</div></section>`; },
};

// ---------- yaz ----------
const YAZITIPI = (() => {
  const L = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
  const X = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
  const y = (ad, dosya, w) => [['latin', L], ['latin-ext', X]].map(([a, r]) => `@font-face{font-family:'${ad}';font-weight:${w};font-display:swap;src:url(${varlik(`yazi/${dosya}-${a}-${w}-normal.woff2`)}) format('woff2');unicode-range:${r}}`).join('');
  return y('Limelight', 'limelight', 400) + y('Special Elite', 'special-elite', 400) + y('Anton', 'anton', 400) + y('Barlow', 'barlow', 400) + y('Barlow', 'barlow', 500) + y('Barlow', 'barlow', 600);
})();
fs.rmSync(CIK, { recursive: true, force: true });
fs.cpSync('statik', CIK, { recursive: true });
const adresler = [];
function yaz(yol, html, listele = true) {
  const f = path.join(CIK, DILLER.some((d) => yol === SAYFA[d].ana || yol === STUDYO_SAYFA[d].ana || yol === YKYOL[d] || yol === DSYOL[d].ana) ? `${yol}/index.html` : `${yol}.html`);
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
  if (listele) adresler.push(yol);
}
for (const d of DILLER) {
  const m = M[d], S = SAYFA[d], O = SAYFA[oteki(d)];
  const oyunLd = { '@context': 'https://schema.org', '@type': 'VideoGame', name: m.oyun, alternateName: M[oteki(d)].oyun, url: A.adres + S.ana, image: `${A.adres}/gorsel/og-${d}.jpg`, description: m.aciklamaAna, inLanguage: ['tr', 'en'], genre: ['Action', 'Adventure'], gamePlatform: ['Windows', 'Android', 'Linux'], softwareVersion: A.surum, author: { '@type': 'Organization', name: m.studyo, url: A.adres + STUDYO_SAYFA[d].ana }, sameAs: [A.itch, A.youtube] };
  const st = ST[d], SS = STUDYO_SAYFA[d], SO = STUDYO_SAYFA[oteki(d)];
  const studyoLd = { '@context': 'https://schema.org', '@type': 'Organization', name: st.ad, alternateName: ST[oteki(d)].ad, url: A.adres + SS.ana, logo: `${A.adres}/gorsel/logo-512.png`, description: st.aciklamaAna, sameAs: [A.itchProfil, A.youtube, A.x, A.instagram] };
  yaz(SS.ana, sayfa({ d, bolum: 'studyo', anahtar: 'ana', yol: SS.ana, otekiYol: SO.ana, baslik: st.baslikAna, aciklama: st.aciklamaAna, govde: stAna(d), sinif: 'st-ana', og: `og-studyo-${d}`, jsonld: studyoLd }));
  yaz(SS.duyurular, sayfa({ d, bolum: 'studyo', anahtar: 'duyurular', yol: SS.duyurular, otekiYol: SO.duyurular, baslik: st.sonDuyuru, aciklama: st.duyurularA, govde: stDuyurular(d), og: `og-studyo-${d}` }));
  const ykLd = { '@context': 'https://schema.org', '@type': 'VideoGame', name: YK[d].tamAd, alternateName: YK[oteki(d)].tamAd, url: A.adres + YKYOL[d], image: `${A.adres}/gorsel/og-yelkovan-${d}.jpg`, description: YK[d].aciklama, datePublished: Y.cikis.slice(0, 10), author: { '@type': 'Organization', name: st.ad, url: A.adres + SS.ana }, sameAs: [Y.link] };
  const dsLd = { '@context': 'https://schema.org', '@type': 'VideoGame', name: DSM[d].tamAd, alternateName: DSM[oteki(d)].tamAd, url: A.adres + DSYOL[d].ana, image: `${A.adres}/gorsel/og-dreamstage-${d}.jpg`, description: DSM[d].aciklama, datePublished: DS.cikis.slice(0, 10), genre: ['Horror'], gamePlatform: ['Windows'], author: { '@type': 'Organization', name: st.ad, url: A.adres + SS.ana }, sameAs: [DS.link] };
  for (const [ad, P, og, ld] of [['yelkovan', yelkovan, 'og-yelkovan', ykLd], ['dreamstage', dreamstage, 'og-dreamstage', dsLd]]) {
    const o = OSITE[ad], t = o.m[d];
    for (const k of ['ana', ...OSAYFA, 'indir']) yaz(o.yol[d][k], sayfa({ d, bolum: ad, anahtar: k, yol: o.yol[d][k], otekiYol: o.yol[oteki(d)][k], baslik: k === 'ana' ? t.tamAd : t.menu[k], aciklama: { ana: DEMO && ad === 'dreamstage' ? t.demo.aciklama : t.aciklama, hikaye: t.hikayeA, oynanis: t.oynanisA, galeri: t.fotoA, duyurular: t.duyurularA, indir: o === OSITE.yelkovan && Y.yayinda || o === OSITE.dreamstage && DS.yayinda ? t.indirAYayin : DEMO && ad === 'dreamstage' ? t.demo.indirA : t.indirA }[k], govde: P[k](d), sinif: k === 'ana' ? 'anasayfa' : `s-${k}`, og: `${og}-${d}`, jsonld: k === 'ana' ? ld : undefined }));
  }
  yaz(S.ana, sayfa({ d, anahtar: 'ana', yol: S.ana, otekiYol: O.ana, baslik: m.baslikAna, aciklama: m.aciklamaAna, govde: ana(d), sinif: 'anasayfa', jsonld: oyunLd }));
  for (const [k, f, b, a] of [['duyurular', duyurular, m.duyurularB, m.duyurularA], ['hikaye', hikaye, m.hikayeB, m.hikayeA], ['paketler', paketler, m.paketlerB, m.paketlerA], ['galeri', galeri, m.galeriB, m.galeriA], ['surumler', surumler, m.surumlerB, m.surumlerA], ['indir', indir, m.indirSB, m.indirSA]])
    yaz(S[k], sayfa({ d, anahtar: k, yol: S[k], otekiYol: O[k], baslik: b, aciklama: a, govde: f(d) }));
  for (const x of DUYURU) yaz(x.yol[d], sayfa({ d, bolum: OSITE[x.oyun] ? x.oyun : OYUN[x.oyun].sayfasi ? 'kd' : 'studyo', anahtar: 'duyuru', yol: x.yol[d], otekiYol: x.yol[oteki(d)], baslik: x[d], aciklama: x['ozet-' + d], govde: duyuru(x, d), og: x.og ? `${x.og}-${d}` : undefined }));
}
const yok = M.en, yokT = M.tr;
fs.writeFileSync(`${CIK}/404.html`, sayfa({ d: 'en', bolum: 'studyo', anahtar: '404', yol: '/404', otekiYol: '/tr', baslik: yok.bulunamadi, aciklama: yok.bulunamadiA, govde: `<section class="yok">${resim('hero-kapali', { once: true })}<div class="kapak-yazi"><h1>${yok.bulunamadi}</h1><p>${yok.bulunamadiA}</p><p lang="tr">${yokT.bulunamadiA}</p><p class="dugmeler"><a class="dugme" href="/en">${yok.eveDon}</a><a class="dugme ikinci" href="/tr" lang="tr">${yokT.eveDon}</a></p></div></section>` }));
fs.writeFileSync(`${CIK}/index.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Land of Heroes Studios / Kahramanlar Diyarı Studios</title><link rel="canonical" href="${A.adres}/en"><script>location.replace(/(^|; )dil=tr/.test(document.cookie)||(!/(^|; )dil=/.test(document.cookie)&&/^tr/i.test(navigator.language))?'/tr':'/en')</script><meta http-equiv="refresh" content="1;url=/en"><p><a href="/tr">Türkçe</a> <a href="/en">English</a></p></html>`);
fs.writeFileSync(`${CIK}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${A.adres}/sitemap.xml\n`);
fs.writeFileSync(`${CIK}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${adresler.map((y) => `<url><loc>${A.adres}${y}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`${adresler.length} sayfa hazır (${CIK}/)`);
