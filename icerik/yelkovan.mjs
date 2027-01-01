// Kahramanlar Diyarı: Yelkovan sayfasının yazıları. Oyunun sürprizleri (Akrep kim, o gece ne oldu, sonlar) bilerek yazılmadı.
export const YOL = { tr: '/tr/yelkovan', en: '/en/yelkovan' };
// saatin ibreleri: birim kadranın yarıçapı, ikisi de 12'yi gösterir (kapak resmindeki çizimin aynısı)
export const IBRE = {
  yelkovan: 'M-.017 .2L-.021 0L-.014-.42C-.05-.5-.05-.6-.012-.72L0-.88L.012-.72C.05-.6 .05-.5 .014-.42L.021 0L.017 .2C.05 .215 .05 .285 0 .285C-.05 .285-.05 .215-.017 .2ZM0-.47C-.022-.53-.02-.59 0-.66C.02-.59 .022-.53 0-.47Z',
  akrep: 'M-.026 .15L-.032 0L-.02-.25C-.075-.262-.118-.325-.108-.4C-.103-.44-.088-.465-.066-.49C-.078-.44-.078-.4-.062-.365C-.05-.338-.032-.322-.014-.315L-.01-.38C-.04-.42-.034-.47 0-.585C.034-.47 .04-.42 .01-.38L.014-.315C.032-.322 .05-.338 .062-.365C.078-.4 .078-.44 .066-.49C.088-.465 .103-.44 .108-.4C.118-.325 .075-.262 .02-.25L.032 0L.026 .15C.055 .17 .048 .225 0 .225C-.048 .225-.055 .17-.026 .15Z',
};
export const YK = {
  tr: {
    ad: 'Yelkovan', seri: 'Kahramanlar Diyarı', tamAd: 'Kahramanlar Diyarı: Yelkovan',
    aciklama: 'On iki yıldır on ikiye on iki kalayı gösteren bir saat kulesi ve ona doğru uçan Ege. Kahramanlar Diyarı’ndan yeni bir hikâye, 2 Ocak’ta itch.io’da.',
    kanca: 'Saat on iki yıl önce, on ikiye on iki kala durdu. O gece Ege ağabeyinin elini tutuyordu.',
    sayac: 'Oyunun çıkışına kalan süre', yer: (z) => `${z}, itch.io`, bitti: 'Yelkovan yayına giriyor.', yayinda: 'Yelkovan yayında.', itch: 'itch.io sayfamızı aç', indir: 'itch.io’dan indir',
    oku: 'Hikâyeyi oku', sayfa: 'Oyunun sayfası', duyuru: 'Duyuruyu oku', it: 'Yelkovanı it', kipirdamaz: 'Kıpırdamıyor. 2 Ocak 19.48’i bekle.', isliyor: 'Saat yeniden işliyor.', kapakAlt: 'Dev bir saat kulesi. Kadran on ikiye on iki kalayı gösteriyor, önünde kanatlı bir zırhla Ege uçuyor.',
    hikayeB: 'On ikiye on iki kala',
    hikaye: ['Saatçi Halil Usta, Körfez’in ortasına şehre enerji veren dev bir saat kulesi yaptı. Açılış gecesi kulenin kalbi olan zemberek patlamak üzereydi. Torunları Tan ile on iki yaşındaki Ege onu elleriyle durdurdu.', 'Sonra zemin çöktü. Ege ağabeyinin elini yakaladı. El kaydı, Tan düştü ve saat durdu.'],
    soz: 'Elini ben bıraktım.', sozAlt: 'Ege bu cümleyle büyüdü.',
    hikaye2: 'Şimdi aradan on iki yıl geçti. Ege, dedesinin çizimlerinden yaptığı zırhla ilk kez havalanıyor. Karşısına maskeli biri çıkıyor: Akrep.',
    ibreB: 'Uzun ibre, kısa ibre', ibreA: 'Saatte iki ibre var. Uzunu yelkovan, kısası akrep. On ikide buluşurlar.',
    ibreler: [['yelkovan', 'Yelkovan', 'Ege. Yirmi dört yaşında, Halil Usta’nın torunu. Kanatlı zırhını dedesinin çizimlerinden kendisi yaptı. Boynunda bir atkı var.'], ['akrep', 'Akrep', 'Maskeli. Ege’nin ilk uçuşunda karşısına çıkıyor. Kim olduğunu bilen yok.']],
    bolumB: 'On iki bölüm', bolumA: 'Üç perde, kadranda on iki durak. Sona yaklaşınca bir seçim yapıyorsun ve iki ayrı son var.',
    perdeler: [
      ['1. Perde: Rüzgâr', [['Rüzgâr Kovalayan', 'Dedenin çizimlerinden yaptığın zırhla ilk kez uçuyorsun. Köprüden bir vagon düşüyor ve onu havada tutman gerekiyor.'], ['Kovan', 'Eski limanda uçan makineler yapan bir fabrika buluyorsun. İçinden çıkan bir çarkta dedenin damgası var.'], ['Kırkayak', 'Gökdelenlerin arasında dev bir makineyi kovalıyorsun.']]],
      ['2. Perde: Lodos', [['Sis', 'Üç yüz yolculu bir vapur sisin içinde kayboluyor.'], ['Rüzgârlık', 'Fırtınanın ortasında dev Kıskaç’la dövüşüyorsun.'], ['Kırık Kanat', 'Kanatların koptu. Denizde tek başınasın.'], ['Tam Kurulu', 'Halil Usta geride bir kayıt bırakmış.']]],
      ['3. Perde: Gece Yarısı', [['Durgun Mahalle', 'Zamanın durduğu sokaklarda kendi yankınla karşılaşıyorsun.'], ['Kuşatma', 'Üç dev makine şehre giriyor. Bu kez bütün şehir senin yanında.'], ['Geriye Sayım', 'Yağmur yukarı yağıyor, vapurlar uçuyor. Enkazın içinden kuleye tırmanıyorsun.'], ['Gece Yarısı', 'Son dövüş ve tek bir seçim.'], ['Sabah', 'Bunu oynarken göreceksin.']]],
    ],
    cikisB: '2 Ocak Cumartesi, 20.00', cikis: 'Oyun itch.io sayfamızda açılacak. Bu sayfadaki saat de onunla uyanacak: ibreler 19.48’de yürümeye başlayacak, tam 20.00’de on ikide üst üste gelecek.', cikti: 'Oyun itch.io sayfamızda. Bu sayfadaki saat de onunla uyandı, artık doğru zamanı gösteriyor.',
    haberB: 'Duyurular', kartAlt: 'On iki yıldır duran bir saat kulesi ve ona doğru uçan Ege. 2 Ocak 20.00’de itch.io’da.', kartAltYayin: 'On iki yıldır duran bir saat kulesi ve ona doğru uçan Ege. Şimdi itch.io’da.', geri: 'Yelkovan’ın sayfası',
  },
  en: {
    ad: 'Yelkovan', seri: 'Land of Heroes', tamAd: 'Land of Heroes: Yelkovan',
    aciklama: 'A clock tower that stopped at twelve minutes to twelve, twelve years ago, and the young man flying toward it. A new story from Land of Heroes, out January 2 on itch.io.',
    kanca: 'Twelve years ago the clock stopped at twelve minutes to twelve. That night, Ege was holding his brother’s hand.',
    sayac: 'Time left until the game is out', yer: (z) => `${z}, on itch.io`, bitti: 'Yelkovan is going live.', yayinda: 'Yelkovan is out.', itch: 'Open our itch.io page', indir: 'Get it on itch.io',
    oku: 'Read the story', sayfa: 'See the game', duyuru: 'Read the announcement', it: 'Push the minute hand', kipirdamaz: 'It won’t budge. Wait for January 2, 7:48 PM Istanbul time.', isliyor: 'The clock is running again.', kapakAlt: 'A giant clock tower. Its dial reads twelve minutes to twelve, and Ege is flying in front of it in a winged suit.',
    hikayeB: 'Twelve minutes to twelve',
    hikaye: ['Halil, a master clockmaker, built a giant clock tower in the middle of the gulf to power the whole city. On its opening night the mainspring, the heart of the tower, was about to burst. His grandsons stopped it with their bare hands: Tan, and Ege, who was twelve.', 'Then the floor gave way. Ege caught his brother’s hand. It slipped, Tan fell, and the clock stopped.'],
    soz: 'I let go of his hand.', sozAlt: 'Ege grew up with that sentence.',
    hikaye2: 'Twelve years have passed. Ege takes off for the first time in a suit he built from his grandfather’s drawings, and someone in a mask is there to meet him: Akrep.',
    ibreB: 'The long hand and the short hand', ibreA: 'In Turkish, a clock’s minute hand is the yelkovan, the wind chaser. Its hour hand is the akrep, the scorpion. They meet at twelve.',
    ibreler: [['yelkovan', 'Yelkovan', 'Ege. He is twenty-four, and Halil is his grandfather. He built his winged suit himself from the old man’s drawings, and he wears a scarf around his neck.'], ['akrep', 'Akrep', 'He wears a mask, and he shows up on Ege’s very first flight. Nobody knows who he is.']],
    bolumB: 'Twelve chapters', bolumA: 'Three acts, twelve stops around the dial. Near the end you make a choice, and there are two endings.',
    perdeler: [
      ['Act 1: Wind', [['Wind Chaser', 'Your first flight, in a suit you built from your grandfather’s drawings. A train car is falling off the bridge, and you have to hold it in the air.'], ['The Hive', 'At the old harbor you find a factory that builds flying machines. One of its gears carries your grandfather’s mark.'], ['The Centipede', 'You chase a giant machine between the skyscrapers.']]],
      ['Act 2: South Wind', [['Fog', 'A ferry with three hundred passengers disappears in the fog.'], ['Windbreak', 'In the middle of a storm, you fight a giant machine called the Pincer.'], ['Broken Wing', 'Your wings have torn off, and you are alone in the sea.'], ['Fully Wound', 'Halil left a recording behind.']]],
      ['Act 3: Midnight', [['The Still Quarter', 'In streets where time has stopped, you come face to face with your own echo.'], ['Siege', 'Three giant machines enter the city. This time the whole city is on your side.'], ['Countdown', 'Rain falls upward and ferries fly. You climb through the wreckage to the tower.'], ['Midnight', 'The last fight, and a single choice.'], ['Morning', 'You’ll see this one when you play it.']]],
    ],
    cikisB: 'Saturday, January 2, 8:00 PM', cikis: 'The game opens on our itch.io page at 8:00 PM Istanbul time. The clock on this page wakes up with it: the hands start moving at 7:48, and at 8:00 sharp they meet at twelve.', cikti: 'The game is on our itch.io page. The clock on this page woke up with it, and now it tells the real time in Istanbul.',
    haberB: 'News', kartAlt: 'A clock tower that stopped twelve years ago, and the young man flying toward it. Out January 2 on itch.io.', kartAltYayin: 'A clock tower that stopped twelve years ago, and the young man flying toward it. Out now on itch.io.', geri: 'The Yelkovan page',
  },
};
