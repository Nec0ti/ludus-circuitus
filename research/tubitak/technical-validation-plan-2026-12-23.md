# Katılımcısız teknik doğrulama yaklaşımı

**Durum:** Kullanıcı öğrencilere eğitim verip quiz/ön-son ölçümü yapma planının zaman nedeniyle yürümeyeceğini bildirdi. Raporu tamamlanmış yazılım mühendisliği tasarımı ve teknik doğrulama üzerine kurma önerisi hazırlandı. Son araştırma kapsamı, danışman ve MEB/etik izin değerlendirmesi henüz onaylanmadı.

## Rapor için önerilen araştırma sorusu

> 1–32 bit aralığındaki seçilmiş mantık kapısı, yazmaç ve modül örneklerinde, aynı `.bp` tasarımından çalışan tarayıcı benzetimi ile üretilen Verilog aynı giriş ve saat izleri için aynı sonuçları veriyor mu?

Bu soru bir öğrencinin öğrenmesini veya yazılımın sınıftaki etkisini ölçmez. İncelenen şey, bir blueprint'in iki çalıştırılabilir gösteriminin teknik tutarlılığıdır.

## Mühendislik tasarım akışı

1. **İhtiyaç:** Blok tasarımı, sağdaki sinyal benzetimi ve üretilen Verilog aynı devreyi temsil etmeli. Aralarındaki fark kullanıcıya yanlış dijital mantık öğretebilir.
2. **Gereksinim:** Mantık kapıları, bilinmeyen `X` değerleri, 1–32 bit sinyaller, yazmaç clock/reset davranışı ve seçili `.bp` modül hiyerarşisi karşılaştırılmalı.
3. **Çözüm:** Kullanıcının düzenlediği blueprint tarayıcı içinde yürütülür ve aynı blueprint'ten Verilog üretilir.
4. **Doğrulama:** Aynı sabit giriş vektörleri ve saat adımları hem yerel JavaScript değerlendirmesine hem Icarus Verilog'a verilir. Normalize edilmiş çıkışlar bire bir karşılaştırılır.
5. **İyileştirme:** Önceki kapı oracle'ı 1, 2, 7, 31 ve 32 bit genişlikleri kullanıyordu. Test matrisi 1–32 aralığındaki tüm genişlikleri kapsayacak biçimde genişletildi. Bu, ürün arayüzünü veya kullanıcı verisini değiştirmez.

## Tanımlı doğrulama kümesi

| Alan | Düzenek | Ölçülen sonuç |
|---|---|---|
| Çok bitli kombinasyonel kapılar | 1–32 bitin her biri için 48 sabit/tohumlu giriş vektörü ve AND, NAND, OR, NOR, XOR, XNOR, NOT, MUX | 32 × 48 × 8 = **12.288 kapı/vektör sonucu** |
| Çok bitli yazmaç | 1–32 bitin her biri için başlangıç `X`, asenkron reset, clock öncesi tutma, yükselen kenarda örnekleme, kenarlar arasında tutma ve reset durumları | Altı sabit durum noktası, toplam **192 genişlik/durum karşılaştırması** |
| Sabit tohumlu devreler | 12 farklı 40 kapılı devre, 16 binary giriş ve 5 `X` içeren giriş | **252 skaler çıkış karşılaştırması** |
| Paralel yol örneği | Aynı girişlerden beslenen bağımsız AND/OR yolları ve bunlara bağlı XOR sonucu | **8 giriş vektörü** |
| Hiyerarşik blueprint | İki bağımsız 4 bitlik XOR+yazmaç modülü örneği; başlangıç, reset, örnekleme, tutma ve `X` izleri | Dokuz kontrol adımında **18 adet 4 bit çıkış örneği** |

Oracle sonuç sayıları birbirinden bağımsız öğrenci veya deney sayısı değildir. Bunlar kod doğrulaması için tanımlı, yeniden çalıştırılabilir test durumlarıdır.

## Ölçüt ve yorumlama

- Her test vektöründe JavaScript benzetimi ile Icarus'un ürettiği çıkışlar aynı olmalıdır.
- Başarı oranı, eşleşen çıkış karşılaştırmalarının yapılan karşılaştırmalara oranı olarak verilir. Geçerli kapsamda hedef yüzde 100 eşleşmedir.
- Sıfır uyuşmazlık, yalnız belirtilen kod sürümü, test fixture'ları, sinyal genişlikleri, girişler ve saat izleri için eşleşme kanıtıdır.
- Bu düzenek formal eşdeğerlik kanıtı, her olası devre/giriş için kapsamlı ispat, FPGA kartı testi, sentez sonucu, fiziksel zamanlama ya da pedagojik etki ölçümü değildir.
- Icarus Verilog bağımsız bir simülatör karşılaştırıcısıdır; aynı proje tarafından geliştirilen JavaScript evaluator ile bire bir karşılaştırma, bir dil standardı veya fiziksel donanım doğrulamasının yerine geçmez.

## 23 Aralık doğrulama sonucu

- `npm test` 32/32 geçti.
- `nix shell nixpkgs#iverilog -c npm run test:verilog` geçti. Kapı oracle'ında 12.288/12.288 sonuç eşleşti. Yazmaç başlangıç/reset/tik/tutma kontrolleri 32 genişlikte geçti. Sabit tohumlu ve modüler oracle'lar da geçti.
- `npm run build:css` ve `nix shell nixpkgs#jekyll -c jekyll build` geçti.
- `npm run test:e2e` bu makinede başlatılamadı. Playwright Chromium, `libglib-2.0.so.0` bulunamadığı için kapanıyor. Nix Chromium ile yeniden deneme paketi indirme aşamasında ilerleme göstermedi ve durduruldu. E2E sonucu bu doğrulamada geçer sayılmıyor.

## Rapor iskeleti

TÜBİTAK şablonunun sırasını koruyun ve toplam sayfa sınırını aşmayın.

1. **Başlık:** “BLOK TABANLI VERİLOG ÜRETİMİ VE TARAYICI BENZETİMİNİN TEKNİK DOĞRULANMASI” gibi ürünü/markayı öne çıkarmayan, en fazla 15 kelimelik ad.
2. **Özet:** 150–250 kelime. Amaç, mühendislik yöntemi, tanımlı test kümesi ve gerçekten ölçülmüş sonuçları verin. Kaynakça ve henüz yapılmamış çalışmayı eklemeyin.
3. **Amaç:** Teknik tutarlılık problemini ve soruyu açıklayın. Öğrenme artışı iddiası koymayın.
4. **Giriş:** Verilog öğrenmede kod ile devre davranışını ilişkilendirme ihtiyacını, ilgili araç ve çalışmaları, bunların gözlenen özelliklerini ve Ludus'un sınırlı katkı iddiasını kaynaklarla anlatın. “İlk”, “tek” veya “benzersiz” demeyin.
5. **Yöntem:** Tasarım gereksinimleri, prototip, `1–32` test matrisi, sekiz kapı türü, `X` semantiği, register izleri, 12 seeded devre, hiyerarşi ve Icarus ile karşılaştırma adımlarını yazın. Araç sürümü, test kodu sürümü ve tekrar çalıştırma yolunu belirtin.
6. **Bulgular:** Yüzde eşleşme ve karşılaştırma sayılarını tablolaştırın. Başarısız test, kapsam dışı durum ve tekrar koşullarını saklamayın.
7. **Sonuç ve tartışma:** Sonucu yalnız test edilen yazılım davranışıyla sınırlayın; test kümesi ve Icarus karşılaştırmasının neyi kanıtlamadığını açıklayın.
8. **Öneriler:** Kullanıcı çalışması için sonraki izinli araştırma; daha kapsamlı standart uyumluluğu, tarayıcı/tüm işletim sistemleri ve gerçek FPGA doğrulaması gibi henüz yapılmamış adımlar.
9. **Kaynaklar:** TÜBİTAK şablonunun istediği APA biçimine göre düzenleyin. Ürün belgeleri, alan yazını ve doğrulama aracı kaynaklarını birbirinden ayırın.

## Başvuru ve doğruluk sınırları

- Mevcut quiz sayfası ve katılımcılı ön-son test taslakları bu raporun araştırma sonucu gibi sunulmamalıdır.
- Öğrenci verisi toplanmadıysa MEB izni ve etik gerekliliği, danışmanla son kapsam üzerinden teyit edilmelidir.
- TÜBİTAK 2027 TYBS kılavuzundaki yapay zekâ kullanım beyanı doğru doldurulmalı; öğrenci ekibinin gerçekten yaptığı katkılar açıkça yazılmalıdır.
- Proje raporu ve başlıkta kurum/marka/ticari ürün tanıtımı öne çıkarılmamalıdır. Yakın araçların adları gerektiğinde yöntem veya kaynakça bağlamında tarafsız biçimde anılabilir.

## Resmî ve proje içi kaynaklar

- [2027 TÜBİTAK Proje Rehberi](https://tubitak.gov.tr/sites/default/files/2026-10/2204A_proje_rehberi_2027.pdf), §§2.3, 3.2, 3.3 ve 3.6.12.
- [2026–2027 TÜBİTAK 2204-A çağrı sayfası](https://tubitak.gov.tr/tr/yarismalar/2204-lise-ogrencileri-arastirma-projeleri-yarismasi).
- [2027 TYBS Başvuru Kılavuzu](https://tubitak.gov.tr/sites/default/files/2026-09/tybs_basvuru_kilavuzu_2026-2027.pdf).
- [`benchmark-gates.md`](../quality/benchmark-gates.md), [`related-tools.md`](../references/related-tools.md), [`index.md`](../references/index.md).
