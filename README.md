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
| `src/say.js`, `src/tren.js` | Say Say (11 konu) ve Sayı Treni (10 konu): konu yolu, konu başına 4 kısa ders, 8 alıştırma türü. Ortak iskelet `src/ders.js`; yeni konu `K` listesine bir satır. 3D sahne açmazlar, resimler `img/d` (`tools/ders_resim.py`) |
| `src/balon.js` | Balon Patlat |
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

1. `src/<id>.js`: `baslat()` ve `bitir()` dışa açar. Hazır parçalar `motor.js`, `ui.js`, `ses.js` içinde; ders biçimindeki oyunlar için `ders.js`.
2. `src/evsahne.js` içindeki `ADA`: oyunun ana ekrandaki canlı adası.
3. `img/i-<id>.webp`: kesme simge. `tools/simge_oyun.js` gerçek modelden üretir.
4. `src/oyunlar.js`: listeye bir satır, `grup` alanı `eglence` ya da `ogren`.

## Model kuralları
- Kutu, küp ya da düz çokgenli hazır model kullanılmaz (Kenney "cube pets", düşük çokgenli araba setleri gibi). Mehmet'in ilk isteği buydu.
- Araba: `src/araba_motor.js` (kavisli gövde, cam, jant, far; yeni tip `carGeo` içine bir blok, `FILO` listesine bir satır).
- Hayvan: `tools/hayvan_heykel.py` (H sözlüğüne bir satır) → `tools/hayvan_paketle.mjs` → `mdl/hayvanlar.bin`; canlandırma `src/hayvan_model.js`.
- Ağaç, çalı, ot, kaya, bulut, altın: `src/doga_motor.js` (`YAP` listesi).
- Bina, tren, engel, armağan, yiyecek, ev eşyası: `src/esya_motor.js` (`YAP` listesine bir satır).
- Kahraman: `tools/kahraman_heykel.py` → `tools/hayvan_paketle.mjs` → `mdl/kahramanlar.bin`; yüz ve malzeme `src/kahraman_model.js`, hareketler `mdl/kr_iskelet.glb`.
- Oyunlar adları eskisi gibi kullanır (`esya('orman/Tree_1_A_Color1')`, `model('araba/police')`, `hayvan('fox')`); üretimi `motor.js` yapar.

## Akıcılık kuralları
- Sahne başına en çok 400 bin üçgen (gölge dahil). Kalabalıkta `coklu` ve `birles` hafif sürümü (`tekUzak`) kullanır.
- İskeletli modele dokunma `vurKur` elipsleriyle yapılır; üçgen üçgen ışın atma. Çok sayıda küçük parça `InstancedMesh` olur.
- Uzun hesap (satranç) `Worker` içinde. Telefonda cila, kadife, yanardöner katmanları kapalıdır (`__ucuz`).
- Ebeveyn panelindeki gösterge simgeli satır oyun başına kare hızını ve takılma sayısını verir.
- Telefonda model hesaplanmaz: `araba_motor.js`, `doga_motor.js` ya da `esya_motor.js` değişince `python3 tools/pisir.py <yerel adres> <meshoptimizer klasörü>` çalıştır. `mdl/h_*.bin` (modeller) ve `img/h` (küçük resimler) yenilenir; unutulursa yayın durur.
- Yeni ada kendiliğinden açılışta hazırlanır. Oyunda sonradan beliren eşyaları `baslat` içinde `isitAd([...])` ile yükleme perdesi arkasında hazırla.
- Oyun sırasında `foto()` çağırma, `fotoUrl` ya da `fotoCiz` kullan.

## Yayından önce
- Uygulamayı güvenlik kuralı (CSP) açıkken bir kez aç; test tarayıcısında `bypass_csp` kullanma. Model çözücü WebAssembly olduğu için `index.html` içindeki `'wasm-unsafe-eval'` kalmalı.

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
