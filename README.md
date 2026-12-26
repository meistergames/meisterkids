# Meister Kids

6-10 yaş için reklamsız oyun uygulaması. Satın alma, takip ve dış bağlantı yok; ilk açılıştan sonra internetsiz çalışır (Turbino hariç).

Oynama linki: https://meistergames.github.io/meisterkids/

## Oyunlar

| Dosya | Oyun |
|---|---|
| `src/kosu.js` | Koş Koş: üç şeritli koşu, 6 bölge, 6 karakter, hesap kapıları |
| `src/tepe.js` | Tepe Tırmanışı: fizikli araba, 4 dünya, 5 araç |
| `src/tom.js`, `src/tomkedi.js` | Tom Kedi: 4 oda, konuşma tekrarı. Tüylü modelin kendisi `tomkedi.js` |
| `src/yapboz.js` | Resimli Bulmaca: 6, 12, 24, 40 parça |
| `src/say.js`, `src/tren.js`, `src/balon.js` | Sayı oyunları, soruluk tur iskeleti `src/sinif.js` |
| `src/hafiza.js` | Eşini Bul |
| `src/turbino.js` | Turbino'yu içinde açar, çevrimiçi yarış gizli |

## Ortak parçalar

- `src/motor.js`: çizim, ışık, hava (`HAVA`), efektler, model yükleme (`esya`, `model`, `hayvan`, `karakter`, `coklu`)
- `src/ana.js`: ana ekran, süre sınırı, ebeveyn paneli, oyun listesi (`OY`, `MOD`)
- `src/soru.js`: işlem soruları, seviye 1-10, başarıya göre kendini ayarlar
- `src/kayit.js`: kayıt yalnız cihazda (`localStorage`). `L('Türkçe','Almanca')` iki dilli yazı
- `src/ses.js`: efektler, müzik, telefonun okuma sesi

## Yeni oyun eklemek

`src/` içine `baslat()` ve `bitir()` dışa açan bir dosya koy, `ana.js` içindeki `OY` ve `MOD` listelerine ekle, kapağını `img/k-<ad>.webp` olarak koy.

## Araçlar

- `tools/paketle.mjs`: model paketlerinden kullanılanları seçip `mdl/` içine toplar
- `tools/tom_heykel.py`: Tom'un modelini üretir (`mdl/tom.bin`)

Yerelde denemek için `python3 -m http.server`. Lisanslar: `LISANSLAR.md`.
