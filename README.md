# Kahramanlar Diyarı Studios

Kahramanlar Diyarı Studios'un resmi sitesi. Türkçe ve İngilizce.

- Stüdyo: https://kahramanlar-diyari.vercel.app
- Kahramanlar Diyarı: https://kahramanlar-diyari.vercel.app/tr/kahramanlar-diyari
- Demo dosyaları: `statik/demo/` (sitede https://kahramanlar-diyari.vercel.app/tr/kahramanlar-diyari/indir)
- Tam sürüm: https://kahramanlar-diyari-std.itch.io/kahramanlar-dyari-land-of-heores

## Yeni duyuru eklemek

1. `icerik/duyurular/` klasörünü aç, **Add file > Create new file**'a bas.
2. Dosyaya `2027-01-15-kisa-ad.md` gibi bir ad ver ve şunu doldur:

```
---
tarih: 2027-01-15
oyun: kahramanlar-diyari
tr: Türkçe başlık
en: English title
ozet-tr: Listede görünen tek cümle.
ozet-en: The one sentence shown in the list.
gorsel: g27
---
Türkçe yazı.

- Madde de olur.
---en---
English text.
```

3. **Commit changes**'a bas. Site bir dakika içinde kendini yeniler.

`gorsel` için kullanılabilecek adlar `icerik/gorseller.json` dosyasında yazıyor.

`oyun` duyurunun kime ait olduğunu söyler: `kahramanlar-diyari`, `dreamstage` ya da `studyo`. Stüdyonun duyurular sayfası hepsini gösterir, Kahramanlar Diyarı'nın sayfası yalnızca kendi duyurularını gösterir. Satırı yazmazsan duyuru Kahramanlar Diyarı'nın sayılır. Yeni bir oyun eklemek için `icerik/metin.mjs` içindeki `OYUN` listesine bir satır ekle.

## Neyi nereden değiştiririm?

| Ne | Nerede |
| --- | --- |
| Sürüm notları | `icerik/surumler/` (her sürüm ayrı dosya) |
| Hikâye yazıları | `icerik/hikayeler/` |
| Ek paket tanıtımları | `icerik/paketler.json` |
| Kahramanlar | `icerik/kahramanlar.json` |
| Fotoğrafların altındaki yazılar | `icerik/galeri.json` |
| Demo dosyalarının yeri, itch.io, YouTube, X ve Instagram adresleri, son sürüm numarası | `icerik/ayarlar.json` |
| Düğme ve başlık yazıları (stüdyo sayfaları: `ST`, oyun sayfaları: `M`) | `icerik/metin.mjs` |

## Bilgisayarda denemek

Node.js 22 yeterli, başka paket gerekmez:

```
npm run dev
```

Sonra tarayıcıda http://localhost:4173 adresini aç.

© 2026 Kahramanlar Diyarı Studios. Oyunun adı, karakterleri, görselleri ve yazıları izinsiz kullanılamaz.
Yazı tipleri: Anton ve Barlow (SIL Open Font License 1.1).

## Geri sayım

`icerik/ayarlar.json` içindeki `sayac` bölümü Kahramanlar Diyarı'nın ana sayfasındaki geri sayımı açar (stüdyo sayfasında da kalan süre yazar): `hedef` bitiş anı, `baslangic` başlangıç anı (sonundaki `+03:00` Türkiye saati), `tr` ve `en` başlık yazısı. Sayfadaki küçük ışık bu iki an arasında şehirden fenere doğru ilerler. Süre dolunca yazı kendiliğinden `bitti-tr` ve `bitti-en` yazısına döner. Tam sürüm itch.io'ya yüklenince `itchSurum` değerini yeni sürüm yap, geri sayım siteden kalkar.

Aynı dosyadaki `fragmanSayac` bölümü yeni oyunun fragmanına kalan süreyi stüdyo ana sayfasında ve oyunun duyurusunda gösterir (`hedef` bitiş anı, `tr` ve `en` yazı, `bitti-tr` ve `bitti-en` süre dolunca çıkan yazı). Fragman yayınlanınca bölümü sil, sonraki fragman için yeniden ekle.
