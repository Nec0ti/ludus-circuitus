# 500 blok sınırında Devre Atölyesi performans denetimi

**Tarih:** 2026-12-02
**Kapsam:** Geçerli sentetik `.bp` projelerinde `evaluateProject`, `generateProjectVerilog` ve Devre Atölyesi'nin ilk çizimi/giriş değişimine yanıtı. Bu, öğrenme etkisi veya gerçek cihaz performansı ölçümü değildir.

## Sonuç

`research/quality/benchmark-gates.md` içindeki sınırlar kaynak kodla doğrulandı: proje en fazla 8 `.bp` belgesi içerebilir; her dosya en fazla 500 blok ve 2.000 bağlantı tutabilir; flatten edilmiş tasarımın üst sınırı 500 bloktur. `tests/project.test.mjs`, birleşik 500 bloğu kabul edip sonraki büyüklüğü reddeden testi içeriyor.

`evaluateProject` ve `generateProjectVerilog` 500 blokta bu makinede yaklaşık 4 ms medyan sürdü. Kullanıcıya görünen maliyet, her giriş değişiminde tüm Atölye görünümünün yeniden çizilmesindeydi: 500 blok/499 kabloda giriş düğmesine tıklama ve sonraki iki kareye kadar yanıtın medyanı iki bağımsız temel çalıştırmada 824–878 ms oldu.

Chrome DevTools trace'i kök nedeni doğruladı. Eski `renderWires()` her kablo yolunu SVG'ye ekleyip sonraki kablonun port koordinatlarını `getBoundingClientRect()` ile okuyordu. Bu, 499 kablolu etkileşimde 504 `Layout` ve 504 `UpdateLayoutTree` olayı üretti. En küçük düzeltme, tüm port koordinatlarını önce okuyup SVG yollarını ikinci geçişte eklemektir. Düzeltme sonrası trace'te 6 `Layout` ve 6 `UpdateLayoutTree` olayı kaldı.

Aynı etkileşim ölçümünün düzeltme sonrası medyanı 500 blokta iki çalıştırmada 279 ve 284 ms oldu; yaklaşık üç kat iyileşme. Bu makinada bile 500 blok sınırı render sırasında yüzlerce milisaniyelik yanıt süresine yol açıyor. Bu ölçüm tek başına makineden bağımsız eşik veya CI zaman şartı oluşturmaz.

## Tasarım ve ölçüm yöntemi

- Fixture: 1 giriş, 498 NOT, 1 çıkış; 500 blok, 499 kablo. Tasarım sabit üreticiyle kurulmuştur, rastgele değer veya seed yoktur. 498 NOT ile sonuç girişle aynıdır; beklenen çıkış 0, giriş 1'e çevrildiğinde 1'dir. Üretilen Verilog uzunluğu 19.175 bayttır.
- 50 ve 250 blok kontrolleri aynı zincir düzeninde, sırasıyla 49 ve 249 kabloyla üretildi.
- Node ölçümü: her boyutta işlem başına 5 warm-up ve 25 ölçüm; `performance.now()` ile işlem çağrısı çevrelendi. Değerlendiricide giriş `a=0`, Verilog çıktısında doğrulama sabitidir. Raporlanan p95, 25 örneğin yukarı yuvarlanmış 95. yüzdelik sırasıdır.
- Tarayıcı ölçümü: Chromium 156.0.8078.47 headless, 1440×1000 viewport. Her boyut için 3 giriş tıklaması warm-up, ardından 10 ölçüm; tıklama olayının `render()` işleyicisi ve iki `requestAnimationFrame` tamamlanana kadar geçen tarayıcı içi `performance.now()` süresi alındı. Medyan 10 değerin sıralanmış 5. ve 6. değerlerinin ortalamasıdır; p95 bu örnek sayısında en büyük gözlenen değerdir. Temel değerler iki ayrı çalıştırma, düzeltme sonrası değerler iki ayrı çalıştırmadır.
- Başlangıç navigasyonu ayrıca ölçüldü: her boyutta bir warm-up ve 5 navigasyon; `page.goto(load)` başlangıcından iki kare sonrasına kadar 50/250/500 blok için medyan sırasıyla 90/89/91 ms oldu. Bu makine/yerel statik sunucu koşuluna özgü olduğundan ana karşılaştırma etkileşim yanıtıdır.
- Profil: Chromium CDP `Tracing` kategorileri `devtools.timeline,blink,v8,disabled-by-default-devtools.timeline`; 500 blok giriş tıklaması sırasında trace alındı. Trace dosyaları geçici olarak `/tmp/ludus-cdp-profile.json` içine yazıldı.

### Ortam

- NixOS x86_64, Linux 7.3.0
- Intel Core i5-10210U, 4 çekirdek / 8 iş parçacığı; 15 GiB RAM
- Node.js v26.12.1
- Chromium 156.0.8078.47 (Nix paket yolu)
- Benchmark başlangıç tabanı: `edcf6328836a64417c1c7a377e20509510c6dc03` (PR #97 merge edilmiş `main`); düzeltme aynı worktree'de uygulandı.

## Ham ölçümler

Node sütunları medyan (p95), tarayıcı sütunları `giriş tıklaması → iki kare` medyan (en büyük örnek) biçimindedir. Süreler ms'dir.

| Blok / kablo | `evaluateProject` | Verilog codegen | Tarayıcı temel A | Tarayıcı temel B | Düzeltme A | Düzeltme B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 50 / 49 | 0.584 (1.011) | 0.430 (0.570) | 50.75 (66.4) | 53.05 (60.1) | 40.90 (46.3) | 41.10 (49.4) |
| 250 / 249 | 2.520 (2.946) | 2.378 (2.577) | 283.75 (330.1) | 285.25 (314.3) | 148.65 (177.7) | 149.90 (171.6) |
| 500 / 499 | 4.232 (11.864) | 3.960 (7.317) | 877.75 (980.9) | 824.45 (950.3) | 278.55 (331.5) | 283.75 (329.2) |

Düzeltme sonrası 250 ve 500 kontrol ölçümleri yakın çıktı; 250 ölçümü içerik ve oran bakımından 500'e göre daha düşük. Herhangi bir süre eşiği teste veya CI'a eklenmedi.

### Tam tarayıcı etkileşim örnekleri

| Blok | Temel A | Temel B | Düzeltme A | Düzeltme B |
| --- | --- | --- | --- | --- |
| 50 | 56.7, 51.5, 49.1, 49.1, 50.7, 50.8, 55.3, 66.4, 47.6, 45.9 | 48.7, 53.6, 55.5, 54.3, 49.1, 51.3, 52.5, 60.1, 60.0, 44.8 | 42.5, 42.8, 38.8, 43.2, 40.9, 37.0, 37.5, 40.7, 40.9, 46.3 | 40.9, 41.1, 41.1, 43.9, 43.1, 39.7, 41.7, 40.2, 38.4, 49.4 |
| 250 | 311.7, 257.2, 303.4, 260.8, 289.3, 270.6, 294.5, 278.2, 274.9, 330.1 | 308.2, 277.3, 310.7, 263.6, 299.2, 263.2, 288.3, 273.6, 282.2, 314.3 | 143.1, 177.7, 139.6, 165.7, 168.1, 144.9, 169.7, 146.3, 151.0, 132.1 | 160.1, 164.9, 139.8, 171.6, 139.1, 157.9, 141.9, 137.4, 169.4, 136.8 |
| 500 | 974.7, 980.9, 931.0, 881.4, 801.8, 977.5, 809.4, 835.9, 724.3, 874.1 | 726.1, 950.3, 838.2, 869.9, 740.7, 838.7, 736.1, 838.6, 810.7, 804.0 | 331.5, 274.9, 280.9, 274.7, 316.3, 276.2, 272.3, 319.6, 269.5, 313.9 | 329.2, 278.5, 289.0, 275.6, 318.4, 270.5, 267.5, 311.9, 274.6, 295.9 |

## Değişiklik ve doğrulama

- `assets/js/playground.mjs`: `renderWires()` içindeki DOM port koordinatları ikinci grup SVG DOM yazımlarından önce toplandı; kablo geometrisi ve erişilebilir etiketleme korunuyor.
- `tests/e2e/playground.spec.mjs`: tam 500 blok/499 kabloyu yükleyip ilk görünümü, SVG kablo sayısını ve giriş tıklaması sonrası çıkış değerini kontrol eden küçük E2E regresyonu eklendi. Süre eşiği yoktur.
- Yerel kapılar: `npm test` 32/32; `npm run test:verilog` tüm Icarus oracle'ları geçti; CSS build ve Jekyll build geçti; Playwright E2E 60/60 geçti; `git diff --check` geçti.
- Doğrulama, bu yerel makine ve headless Chromium koşuluna aittir. Başka tarayıcı/cihaz, gerçek etkileşim gecikmesi veya kullanıcı algısı ölçülmedi; makineden bağımsız performans garantisi verilmez.

## Ölçüm komutları ve kayıt sınırı

İlk A/B ölçümünün harness'ları ve Chrome trace'i `/tmp` altında kaldı; o oturumdaki geçici scriptler ve trace arşivlenmedi. Sonradan eklenen `tests/playground-performance-benchmark.mjs`, mevcut 50/250/500 blok zincirlerini yeniden kurar; 3 warm-up sonrasında her boyutta 10 giriş değişimi örneği alır ve ham süreleriyle host/Node/Chromium/viewport bilgisini JSON olarak yazar. Ölçülen aralık, sayfa içindeki `click()` işleyicisi ve iki `requestAnimationFrame` tamamlanana kadardır. Süre eşiği yoktur.

Runner yalnızca güncel checkout'u ölçer; tarihsel düzeltme-öncesi/sonrası A/B değerlerini veya kaydedilmemiş eski trace'i yeniden oluşturmaz. Önceki ham değerler bu rapordaki tarihli ölçüm kaydı olarak kalır; başka makinede yeni çalıştırmalar farklı çıkabilir.

Kod incelemesinde no-op giriş tıklamasının `output === input` kontrolünden geçebileceği görüldü. Runner timer başlamadan önceki giriş değerini kaydedip her örnekte 0↔1 geçişini, ardından çıkışın yeni girişe eşitliğini doğrular. Bu sürüm #106 sonrası main tabanında runner kodu SHA `56c1916402b6e0d61d3924de674b408d806dd7d9` iken iki kez çalıştırıldı; her koşuda 30/30 ölçüm (her ölçümde toggle ve çıkış eşitliği assertion'ı) geçti.

| Blok | Koşu 1 ham örnek (ms) | Medyan / en büyük | Koşu 2 ham örnek (ms) | Medyan / en büyük |
| ---: | --- | ---: | --- | ---: |
| 50 | 39.7, 39.1, 39.5, 39.9, 38.2, 55.1, 42.5, 45.2, 51.9, 37.1 | 39.80 / 55.10 | 37.4, 37.5, 36.6, 39.0, 38.1, 38.3, 39.4, 39.5, 38.1, 36.5 | 38.10 / 39.50 |
| 250 | 144.5, 142.7, 167.9, 145.9, 143.0, 139.1, 189.8, 148.8, 130.6, 133.3 | 143.75 / 189.80 | 140.6, 138.8, 136.2, 173.8, 141.5, 133.4, 169.1, 139.5, 129.7, 172.3 | 140.05 / 173.80 |
| 500 | 286.4, 306.5, 270.9, 271.4, 311.0, 281.6, 259.4, 310.4, 258.4, 265.6 | 276.50 / 311.00 | 273.4, 315.2, 278.3, 271.1, 297.3, 266.2, 298.8, 259.8, 322.9, 279.2 | 278.75 / 322.90 |

Her koşuda aynı NixOS x86_64 / Intel i5-10210U / Node v26.12.1 / Chromium 156.0.8078.47 headless, 1440×1000 ortamı kullanıldı. Ham JSON dosyaları `/tmp/ludus-bench-post106-1.json` ve `-2.json` olarak üretildi. Sonuçlar bu hosttaki örnek ölçümlerdir; gerçek mouse gecikmesi veya başka cihazlardaki performans iddiası değildir. #106 sonrası kaynak ve dokümantasyon için exact-head CI henüz bekliyor.

Önkoşul ve komut:

```sh
npm ci
npm run build:css
bundle exec jekyll build
npm run --silent benchmark:playground > /tmp/ludus-playground-benchmark.json
```

Playwright'ın Chromium indirmesi yoksa `PLAYWRIGHT_CHROMIUM_EXECUTABLE` ile yerel Chromium yolu verilebilir. JSON çıktısında her örnek, host CPU/RAM ve kullanılan Chromium sürümü yer alır. Bu komut yerel ölçüm içindir; CI'a dahil değildir ve makineden bağımsız performans kapısı oluşturmaz.
