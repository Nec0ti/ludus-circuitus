# Oynat/Duraklat mantıksal sinyal animasyonu denetimi — 2026-12-02

## Kapsam ve karar

Denetimin kaynak kodu ve tarayıcı doğrulaması `44eea6985f29eae2afbc2e86bbabd2737f7dec34` uygulama snapshot'ında, ayrı `audit/playpause-signal-animation-2026-12-02` worktree'de yapıldı. PR #110 önce PR #108 sonrası `343a958` tabanına, ardından PR #109 ana dala alındığında `dddb06edd777df39bb63dc971310a8f17980c873` güncel main tabanına rebase edildi; curriculum review ve mobile touch backloglog kayıtları korundu. Necati'nin ürün sözleşmesi şuydu: Oynat/Duraklat/Durdur giriş bitlerini veya yazmaç durumunu değiştirmemeli; sağ devre görünümündeki mantıksal sinyal animasyonunu yönetmeli. Bağımsız paralel yollar görünür olmalı; clock yalnız Tek tik ile ilerlemeli.

**Sonuç: Bu tabanda sözleşmeye aykırı davranış veya somut regresyon bulunmadı.** Kod ve tarayıcı kanıtı Oynat'ın yalnız `signalAnimation` durumunu değiştirdiğini, sağ görünümdeki bütün bağlantılara animasyon uygulandığını ve simülasyon state'inin sabit kaldığını gösteriyor. Bu PR yalnızca denetim raporu ile backlog ve görev günlüğü kanıt kayıtlarını içerir; uygulama/test kodunda değişiklik yoktur.

## Kod kanıtı

- `assets/js/playground.mjs:54,57`: animasyon durumu `signalAnimation` içinde, giriş/yazmaç/tik durumu ayrı `state` içinde tutuluyor.
- `assets/js/playground.mjs:340-350`: `render()` geçerli blueprint'in hesaplanan sinyal değerlerini sağ panelde gösteriyor; animasyon durumunu yalnızca sağ görünüm sınıflarına aktarıyor. Oynat/duraklat düğmelerinin erişilebilir durumu da aynı animasyon state'ine bağlı.
- `assets/js/playground.mjs:633-644`: sağ SVG, blueprint'teki her geçerli kabloyu `.cad-mini-wire` olarak çiziyor ve rengini o kolun mantıksal değerinden alıyor.
- `assets/js/playground.mjs:900-920,938-944`: Oynat doğrular, animasyon state'ini `playing` yapar ve render eder; Duraklat ve Durdur yalnız animasyon state'ini değiştirip render eder. Clock, ayrı `tickOnce()`/Tek tik handler'ında ilerletilir; reset ayrı handler'dır.
- `assets/css/input.css:825-828`: Oynat tüm mini bağlantı yollarında sinyal hareketi animasyonunu başlatır; Duraklat animasyonu dondurur; Durdur sınıfları kaldırınca animasyon başa döner.
- `const.md` ve `notes.md` içindeki onaylı simülasyon sözleşmesi bu davranışla aynı yöndedir.

## Çalıştırılan doğrulamalar

- `npm test`: 32/32 geçti.
- `npm run build:css`: geçti. Oluşan çıktıda kaynak farkı kalıcı tutulmadı; CSS dosyasının içerik değişikliği yok.
- `nix shell nixpkgs#jekyll -c jekyll build`: geçti.
- Mevcut Playwright akışı `play, pause and stop animate only the right signal view...`: 1/1 geçti. Giriş `1`, tick `000`, Duraklat sınıfı/CSS durumu ve Durdur sonrası animasyonun kalkması doğrulandı.
- Mevcut Playwright akışı `clocked registers change only on a manual tick...`: 1/1 geçti. Başlatma/durdurma sırasında yazmaç `X` kaldı; Tek tik sonrası `1` oldu ve sayım `001`'e çıktı.
- Ek, geçici Chromium tarayıcı kontrolü: hazır yarım toplayıcıdaki 6 SVG bağlantısının tamamında animasyon durumu aynı anda `running`, sonra `paused`, Durdur sonrası animasyon adı `none` oldu. Girişler `1,0`, iki çıkış kolu `1,0` ve sayaç `000` her aşamada korundu. Geçici script `/tmp/audit-playpause-parallel.mjs` içinde kaldı; depoya eklenmedi.
- Playwright'ın kendi indirilmiş Chromium'u sistemde `libglib-2.0.so.0` eksik olduğu için ilk açılışta çalışmadı; repository E2E'si Nix paketindeki Chromium 156 ile yeniden çalıştırıldığında iki hedefli test de geçti.

## Sınırlar

Tam Playwright paketi, Icarus Verilog oracle paketi, farklı tarayıcılar ve fiziksel erişilebilirlik testleri bu denetimde çalıştırılmadı; kapsam, Oynat/Duraklat/Durdur ve Tek tik ürün sözleşmesinin kaynak/test/tarayıcı denetimidir. Kullanıcı veya öğrenme verisi toplanmadı.
