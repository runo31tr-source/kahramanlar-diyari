# Kahramanlar Diyarı

Kahramanlar Diyarı / Land of Heroes oyununun resmi sitesi. Türkçe ve İngilizce.

- Site: https://kahramanlar-diyari.vercel.app
- Demo dosyaları: `statik/demo/` (sitede https://kahramanlar-diyari.vercel.app/tr/indir)
- Tam sürüm: https://kahramanlar-diyari-std.itch.io/kahramanlar-dyari-land-of-heores

## Yeni duyuru eklemek

1. `icerik/duyurular/` klasörünü aç, **Add file > Create new file**'a bas.
2. Dosyaya `2027-01-15-kisa-ad.md` gibi bir ad ver ve şunu doldur:

```
---
tarih: 2027-01-15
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

## Neyi nereden değiştiririm?

| Ne | Nerede |
| --- | --- |
| Sürüm notları | `icerik/surumler/` (her sürüm ayrı dosya) |
| Hikâye yazıları | `icerik/hikayeler/` |
| Ek paket tanıtımları | `icerik/paketler.json` |
| Kahramanlar | `icerik/kahramanlar.json` |
| Fotoğrafların altındaki yazılar | `icerik/galeri.json` |
| Demo dosyalarının yeri, itch.io ve YouTube adresleri, son sürüm numarası | `icerik/ayarlar.json` |
| Düğme ve başlık yazıları | `icerik/metin.mjs` |

## Bilgisayarda denemek

Node.js 22 yeterli, başka paket gerekmez:

```
npm run dev
```

Sonra tarayıcıda http://localhost:4173 adresini aç.

© 2026 Kahramanlar Diyarı Studios. Oyunun adı, karakterleri, görselleri ve yazıları izinsiz kullanılamaz.
Yazı tipleri: Anton ve Barlow (SIL Open Font License 1.1).

## Geri sayım

`icerik/ayarlar.json` içindeki `sayac` bölümü ana sayfadaki geri sayımı açar: `hedef` bitiş anı, `baslangic` başlangıç anı (sonundaki `+03:00` Türkiye saati), `tr` ve `en` başlık yazısı. Sayfadaki küçük ışık bu iki an arasında şehirden fenere doğru ilerler. Süre dolunca yazı kendiliğinden `bitti-tr` ve `bitti-en` yazısına döner. Tam sürüm itch.io'ya yüklenince `itchSurum` değerini yeni sürüm yap, geri sayım siteden kalkar.
