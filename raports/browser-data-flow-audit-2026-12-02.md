# Quiz ve Atölye tarayıcı veri akışı denetimi — 2026-12-02

## Kapsam

Denetim `1635976` tabanında quiz ve Devre Atölyesi kaynaklarını; `const.md`, araştırma/izin notlarını ve 2026-11-24 tarihli [önceki gizlilik incelemesini](privacy-flow-review-2026-11-24.md) kapsar. Bu rapor kaynak ve tarayıcı testidir; hukuki uygunluk veya CDN/hosting logları hakkında sonuç değildir.

## Kod bulguları

- `assets/js/quiz.mjs` cevapları sayfa belleğindeki `answers` nesnesinde tutuyor, puanı `scoreQuiz()` ile hesaplayıp DOM'a çiziyor; reset yanıt nesnesini boşaltıyor. Quiz kaynağında ağ çağrısı, cookie, storage, analytics veya oturum süresi ölçümü yok. Form yalnız radio yanıtları içeriyor; ad, yaş ve sınıf alanı yok. Şablonda “yaklaşık 4 dakika” tahminidir, sayaç değildir.
- `assets/js/playground.mjs` blueprint belgelerini `ludus-circuitus-documents-v1`, seçili belge kimliğini `ludus-circuitus-active-document-v1` anahtarlarıyla `localStorage`'a kaydediyor. Kaydedilen içerik, kullanıcının oluşturduğu blueprint ve adları olabilir; bu sunucuya gönderim değildir. Quiz puanı/cevabı/süresi için alan veya kayıt yok.
- Atölye hata konsolundaki `new Date().toLocaleTimeString()` yalnızca bellek içindeki hata satırını zaman damgalar; toplam oturum süresini ölçmez ve depolamaz. Verilog'u panoya kopyalama özelliği, kullanıcı tıklarsa `navigator.clipboard.writeText()` kullanır.
- İstemci kaynaklarında `fetch`, XHR, `sendBeacon`, WebSocket/EventSource, analytics veya service worker kullanımı bulunmadı. `fetch` yalnızca E2E görsel testinde yerel sayfa durumunu kontrol etmek için kullanılıyor; quiz/Atölye sayfa kodunda değil.

## Tarayıcı casusu

Yeni `tests/e2e/privacy-flow.spec.mjs`, Jekyll çıktısını yerel statik sunucuda Chromium ile çalıştırıyor. Route casusu yalnız quiz/Atölye sayfaları ve testte kullanılan CSS, favicon ve modül dosyalarının açıkça izinli yollarına GET'e izin veriyor; diğer yolları, dış origin'i, query'yi ve gövdeyi abort edip testi başarısız kılıyor. EventSource resource type'ını yolu izinli olsa bile abort ediyor; `routeWebSocket` her WebSocket'i sunucuya bağlanmadan kapatıyor. Test; A formundaki doğru yanıtları tamamlıyor, sonucu görüyor, sayfayı yeniliyor ve ardından Atölye'de yeni blueprint oluşturuyor. Ayrıca izinli `/quiz/` yoluna sentetik EventSource ve dış bir WSS adresine WebSocket denemesi yapıp casusun ikisini de engellediğini doğruluyor.

Quiz ve Atölye akışında sentetik taşıma denemeleri öncesinde yalnız izinli statik GET yolları görüldü; dış origin, izin verilmeyen yol, query, istek gövdesi veya `fetch`/XHR isteği oluşmadı. Quiz sonrası local/session storage, cookie ve IndexedDB boş kaldı; reload sonrası seçimler/sonuç kayboldu. Atölye kullanımı yalnızca iki beklenen yerel blueprint anahtarını yazdı. Test, saklanan JSON değerlerinde üst seviye belge ve blueprint alanlarının kesin anahtarlarını, tiplerini; node/wire/port şemasını; iki beklenen blueprint adını ve etkin belgenin kimlikle eşleşmesini doğrular. Ek payload alanları bu şemada kabul edilmez. Blueprint/node adları ve etiketleri ise kullanıcı metnidir; test bunların içeriğini taramaz ve bu alanlara kişisel bilgi yazılmasını dışlamaz. Atölye sonrasında da session storage, cookie ve IndexedDB boş kalır. Sentetik denemelerde izinli sayfa yoluna giden EventSource abort edildi, WSS denemesi route tarafından kapatıldı; bu bulgu yalnız bu Playwright Chromium testi kapsamındadır.

## Önceki denetime göre test boşluğu

2026-11-24 tarihli kaynak incelemesi doğru uygulama sınırını tarif etmişti. Var olan quiz E2E'si quiz için istek ve storage kontrolü yapıyordu; Atölye akışında browser-level network casusu yoktu. Yeni tek cross-flow E2E bu regresyon boşluğunu kapatır; uygulama/quiz davranışını değiştirmez.

## Doğrulama ve sınırlar

- `npm ci` başarılı; 0 npm açığı raporlandı.
- `npm run build:css` ve `nix shell nixpkgs#jekyll -c jekyll build --destination _site` başarılı.
- Nix Chromium ve `PLAYWRIGHT_PORT=4298` ile güncellenen `tests/e2e/privacy-flow.spec.mjs`: **1/1 geçti**; normal quiz/Atölye akışında yalnız izinli statik yollar görüldü, sentetik EventSource/WebSocket denemeleri engellendi.
- `git diff --check` bu güncellemede başarılı. Bu yeni transport ve nested-schema kontrollerinin PR CI doğrulaması güncel commit için bekleniyor; önceki CI run'ları bu değişiklikleri kapsamaz.
- Tarayıcı casusu bu test sunucusundan sayfa kodunun çıkarmaya çalıştığı istekleri görür; GitHub Pages/CDN erişim günlüklerini, tarayıcı eklentilerini, işletim sistemi ağ davranışını veya paylaşılan cihazdaki yerel dosya saklamasını denetlemez. Kullanıcı, Atölye'deki serbest dosya/blok adlarına kişisel bilgi yazabilir; bu içerik cihazda kalır.

**Sonuç:** Bu incelemede quiz puanı/cevabı, ad/yaş veya oturum süresi için istemciden gönderim ya da kalıcı kayıt görülmedi. Atölye'nin beklenen blueprint saklaması cihaz içindedir. Bu, öğrenci denemesi izni veya KVKK uygunluk onayı değildir.
