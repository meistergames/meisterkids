# Meister Kids

6-10 yaş için reklamsız oyun uygulaması. Satın alma, takip ve dış bağlantı yok; ilk açılıştan sonra internetsiz çalışır.

Oynama linki: https://meistergames.github.io/meisterkids/

## Oyunlar

| Dosya | Oyun |
|---|---|
| `src/kosu.js` | Koş Koş: üç şeritli koşu, 6 bölge, 6 karakter, sürpriz kapıları |
| `src/tepe.js` | Tepe Tırmanışı: fizikli araba, 4 dünya, 5 araç |
| `src/tom.js`, `src/tomkedi.js` | Tom Kedi: 5 oda (salon, mutfak, banyo, bahçe, yatak), konuşma tekrarı. Tüylü modelin kendisi `tomkedi.js` |
| `src/yapboz.js` | Resimli Bulmaca: 6, 12, 24, 40 parça |
| `src/say.js`, `src/tren.js`, `src/balon.js` | Sayı oyunları, soruluk tur iskeleti `src/sinif.js` |
| `src/hafiza.js` | Eşini Bul |
| `src/arena.js` | Kartopu Arenası: 3'e 3 takım oyunu, 6 kahraman, 3 alan. Zorluk kazandıkça artar, kaybettikçe azalır |
| `src/lokanta.js` | Minik Lokanta: siparişi sırayla hazırlama, 10 gün |
| `src/raf.js` | Rafları Diz: ayıklama bulmacası, sonsuz bölüm, her bölüm çözülebilir |
| `src/turbino.js`, `turbino/` | Turbino'nun kolay ve internetsiz çocuk sürümü |

## Ortak parçalar

- `src/motor.js`: çizim, ışık, hava (`HAVA`), efektler, model yükleme (`esya`, `model`, `hayvan`, `karakter`, `coklu`)
- `src/ana.js`: ana ekran, süre sınırı, ebeveyn paneli
- `src/oyunlar.js`: oyun listesi ve grupları
- `src/soru.js`: işlem soruları, seviye 1-10, başarıya göre kendini ayarlar
- `src/kayit.js`: kayıt yalnız cihazda (`localStorage`). `L('Türkçe','Almanca')` iki dilli yazı
- `src/ses.js`: efektler, müzik, telefonun okuma sesi

## Yeni oyun eklemek

1. `src/<id>.js`: `baslat()` ve `bitir()` dışa açar. Hazır parçalar `motor.js`, `ui.js`, `ses.js` içinde; soruluk turlar için `sinif.js`.
2. `img/k-<id>.webp`: oyunun içinden kapak resmi.
3. `src/oyunlar.js`: listeye bir satır, `grup` alanı `eglence` ya da `ogren`.

Süre sınırı, yıldızlar, geri düğmesi ve çevrimdışı çalışma kendiliğinden gelir. Eğlence oyunlarına işlem konmaz.

## Araçlar

- `tools/paketle.mjs`: model paketlerinden kullanılanları seçip `mdl/` içine toplar
- `tools/turbino_al.py <turbino klasörü>`: Turbino'dan çocuk sürümünü üretir. `turbino/` elle düzenlenmez
- `tools/tom_heykel.py`: Tom'un modelini üretir (`mdl/tom.bin`)

Yerelde denemek için `python3 -m http.server`. Lisanslar: `LISANSLAR.md`.
