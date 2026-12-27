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
| `src/satranc.js`, `satranc_tas.js`, `satranc_kural.js`, `satranc_veri.js` | Satranç: ekran, taşlar, kurallar + yapay zekâ, bulmacalar (`tools/satranc_uret.mjs` üretir ve doğrular). Anlatım her dilde Almanca. Taşlar klasik siluet + kontur; boş yerden sürükle = döndür, iki parmak = yakınlaş, çift dokun = ilk görünüm |
| `src/bebek.js`, `bebek_model.js`, `bebek_yuz.js`, `bebek_dolap.js` | Moda bebeği. Yeni elbise, saç rengi, ayakkabı, takı: `bebek_dolap.js` içine bir satır; saç modeli: `bebek_model.js` `SAC` |
| `src/hafiza.js` | Eşini Bul |
| `src/arena.js` | Kartopu Arenası: 3'e 3 takım oyunu, 6 kahraman, 3 alan. Zorluk kazandıkça artar, kaybettikçe azalır |
| `src/lokanta.js` | Minik Lokanta: siparişi sırayla hazırlama, 10 gün |
| `src/raf.js` | Rafları Diz: ayıklama bulmacası, sonsuz bölüm, her bölüm çözülebilir |
| `src/turbino.js`, `turbino/` | Turbino'nun kolay ve internetsiz çocuk sürümü |

## Ortak parçalar

- `src/motor.js`: çizim, ışık, hava (`HAVA`), efektler, model yükleme (`esya`, `model`, `hayvan`, `karakter`, `coklu`)
- `src/ana.js`: ana ekran, süre sınırı, ebeveyn paneli
- `src/evsahne.js`: ana ekrandaki 3D adalar
- `src/ui.js`: düğme, seçim, sonuç, el hareketi. `src/simge.js`: ikonlar
- `src/oyunlar.js`: oyun listesi ve grupları
- `src/soru.js`: işlem soruları, seviye 1-10, başarıya göre kendini ayarlar
- `src/kayit.js`: kayıt yalnız cihazda (`localStorage`). `L('Türkçe','Almanca')` iki dilli yazı
- `src/ses.js`: efektler, müzik, telefonun okuma sesi

## Yeni oyun eklemek

1. `src/<id>.js`: `baslat()` ve `bitir()` dışa açar. Hazır parçalar `motor.js`, `ui.js`, `ses.js` içinde; soruluk turlar için `sinif.js`.
2. `src/evsahne.js` içindeki `ADA`: oyunun ana ekrandaki canlı adası.
3. `img/i-<id>.webp`: kesme simge. `tools/simge_oyun.js` gerçek modelden üretir.
4. `src/oyunlar.js`: listeye bir satır, `grup` alanı `eglence` ya da `ogren`.

## Ekran kuralları

- Çocuk ekranında açıklama cümlesi yok. Öğretme `ipucu(...)` ile: hareket eden el ve ses.
- Düğmeler simgeli: `dugme('ikon adı', ...)`. Emoji yok. Yeni ikon `tools/simge.mjs` listesine eklenir.
- Kare kart, beyaz kutu, çerçeveli küçük resim yok. Ekran canlı sahnenin üstünde durur.
- Oyun sonu `sonuc(...)`, seçim ekranı `secici(...)`, kısa bildirim `olay(...)`.
- Yazı yalnız oyun adı, karakter adı, sayılar ve ebeveyn panelinde.

Süre sınırı, yıldızlar, geri düğmesi ve çevrimdışı çalışma kendiliğinden gelir. Eğlence oyunlarına işlem konmaz.

## Araçlar

- `tools/paketle.mjs`: model paketlerinden kullanılanları seçip `mdl/` içine toplar
- `tools/turbino_al.py <turbino klasörü>`: Turbino'dan çocuk sürümünü üretir, görünüşü `tools/turbino_stil.css`. `turbino/` elle düzenlenmez
- `tools/fosil_heykel.py`: toprak altındaki fosilleri üretir, `paketle.mjs` bunları `mdl/kazi.glb` içine koyar. Yeni araba `src/tepe.js` içindeki `ARA`, yeni gömü `GOM` listesine tek satırla eklenir. Müzede sergilenmesi için `src/muze.js` içindeki `SALON`a da yazılır
- `tools/tom_heykel.py`: Tom'un modelini üretir (`mdl/tom.bin`)

Yerelde denemek için `python3 -m http.server`. Lisanslar: `LISANSLAR.md`.
