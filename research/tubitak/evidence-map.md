# Proje kanıt haritası

**Kontrol tarihi:** 1 Aralık 2026  
**Amaç:** Jürinin proje iddialarını ilgili kaynak, örnek ve yeniden üretilebilir kontrole hızlıca bağlaması. Bu harita bir puan tahmini değildir.

## Önce iddia sınırını belirleyin

Bu depodaki otomatik kontroller yazılımın seçilmiş davranışlarını ve yayımlanabilir site akışlarını sınar. Hiçbiri öğrencilerin daha iyi öğrendiğini, ürünün rakiplerinden üstün olduğunu veya gerçek FPGA donanımında doğrulandığını tek başına göstermez. Quiz şu an ürün alıştırmasıdır; geçerliği doğrulanmış araştırma aracı değildir. İzinli katılımcı çalışması ve analiz henüz yapılmadı.

## İddia → kanıt → yeniden üretim

| Desteklenebilecek sınırlı iddia | Depodaki kanıt | Yeniden üretim | Kanıtlamadığı |
|---|---|---|---|
| Tek blueprint'ten üretilen kombinasyonel Verilog, seçilmiş mantıksal örneklerde JS simülatörüyle aynı sonucu verir. | tests/verilog-oracle.mjs; 12 deterministik 40 kapılı devre ve 252 ikili/X'li vektör sonucu. | npm run test:verilog | Her Verilog programı, sentezlenebilirlik, fiziksel zamanlama veya FPGA kartı. |
| Seçili çok-bitli operatörler ve yazmaç davranışı Icarus Verilog ile karşılaştırılır. | tests/vector-verilog-oracle.mjs; 1, 2, 7, 31, 32 bit; 1.920 vektör-çıkış karşılaştırması ve register kenar/reset kontrolleri. | npm run test:verilog | Desteklenen küme dışında tüm dil davranışı veya öğrenme artışı. |
| Öğretim örneğindeki paylaşılan girişli iki bağımsız kol ve bunlara bağlı çıkış, sekiz iki-durumlu giriş için Verilog simülatöründe beklenen sonucu verir. | research/examples/01_parallel_paths.v; tests/parallel-paths-oracle.mjs, Icarus ile bütün A/B/C birleşimleri. | npm run test:verilog | Her HDL davranışı, FPGA zamanlaması veya öğrencinin paralelliği kavradığı. |
| Çok dosyalı blueprint hiyerarşisi doğrulanır ve kaynak sınırları uygulanır. | tests/project.test.mjs, tests/project-verilog-oracle.mjs; modül grafiği, flatten sınırı ve proje Verilog oracle'ı. | npm test && npm run test:verilog | Sınırsız büyüklükte tasarım ya da endüstriyel sentez aracı olmayı. |
| Tarayıcı iş akışları test edilmiş senaryolarda çalışır. | tests/e2e/; atölye, dokümantasyon, quiz, ana sayfa ve görsel kontroller. | npm run test:e2e | Her cihaz/tarayıcıda kusursuzluk veya öğrenme kazanımı. |
| Jüri ve ekip test kapılarının kapsamını görebilir. | research/quality/benchmark-gates.md; sabit tohum, fixture ölçeği, CI ve sınırlar. | npm test; npm run test:verilog; npm run build:css; bundle exec jekyll build; npm run test:e2e | Test kapsamı dışındaki davranışları veya testlerin pedagojik etkisini. |

## Jüride açılabilecek örnekler

- [İki paralel mantık yolu](../examples/01_parallel_paths.v): ortak B girişli AND ve OR kollarını, ardından ikisinin çıkışına bağlı XOR hesabını örnekler. Sekiz giriş birleşimi Icarus oracle'ıyla kontrol edilir.
- [Bir bitlik yazmaç](../examples/02_register.v): clock kenarı ve state değişimini gösterir.
- [Ondalık sayaç](../examples/03_decimal_counter.v): sıralı devre örneğidir; Verilog sözdizimi/örneği olarak anlatın, ürünün her davranışı için oracle fixture'ı olduğunu varsaymayın.
- [Test kapsamı ve sınırlar](../quality/benchmark-gates.md): hangi komutun hangi davranışı kontrol ettiğinin ayrıntılı kaydı.

Komutları repo kökünde çalıştırın. Tam kabul kapısı Node testleri, Icarus oracle'ları, CSS build'i, Jekyll build'i ve Playwright E2E'den oluşur. CI'da bu kapılardan biri başarısızsa PR birleştirilmez.

## Başvuru anlatısında henüz sonuç gibi sunulmaması gerekenler

- **Öğrenme etkisi:** Henüz öğrenci sonucu yok. MEB/okul/danışman izinleri ve onaylı ölçme protokolü olmadan veri toplanmamalı. Birincil kazanım paralel kombinasyonel yolların çıkışını tahmin etme; araştırma quiz'i ve analiz planı danışman/alan öğretmeni incelemesine açık.
- **Özgünlük/karşılaştırmalı üstünlük:** İlgili ürün incelemeleri sınırlı ve bazı görevler tamamlanamadı. research/references/related-tools.md gözlemlerini ürün özelliği karşılaştırması olarak aktarın; “ilk”, “tek” veya “daha etkili” sonucuna çevirmeyin.
- **Sunum ve öğrenci katkısı:** Kayıtlar ekip üyelerinin anlayışını yerine koymaz. Her öğrenci kod/test akışını, kendi katkısını ve her testin sınırını kendi cümleleriyle göstermelidir. Üretken yapay zekâ/dış araç katkısını çağrı rehberindeki güncel beyan şartlarına göre danışmanla açıklayın.

## Üç dakikalık demo akışı

1. **0:00–0:35 — Devreyi kur:** Atölyede iki girişin paylaşıldığı XOR ve AND yollarını açın. Bir girişi değiştirip iki çıkışın aynı simülasyon adımında nasıl değiştiğini gösterin.
2. **0:35–1:10 — Paralelliği anlat:** İki yolun aynı girdileri okuyup bağımsız çıkışlar ürettiğini; sinyalin her yol üzerindeki bağımlılık boyunca yayıldığını söyleyin. “Kod satırları sırayla çalışıyor” benzetmesinden kaçının.
3. **1:10–1:45 — Üç görünümü eşleştir:** Blueprint'teki XOR/AND düğümlerini sağdaki mantıksal sinyal görünümü ve Verilog assign ifadeleriyle eşleyin.
4. **1:45–2:20 — Sıralı mantığı ayır:** Hazır yazmaç örneğinde D, Q ve clock kenarını gösterin. Tek tikin state'i değiştirdiğini; Play/Pause'un yalnızca görselleştirmeyi başlatıp durdurduğunu belirtin.
5. **2:20–3:00 — Kanıtın sınırını söyle:** npm run test:verilog oracle'ının kod/simülasyon tutarlılığını test ettiğini; bunun gerçek FPGA veya öğrenme etkisi kanıtı olmadığını açıklayın. Öğrenci sonucu henüz toplanmadıysa bunu açıkça söyleyin.

## TÜBİTAK ölçütleriyle ilişki

Ölçütlerin repo içindeki kapsamlı eşlemesi evaluation-alignment-2027.md içindedir. 1 Aralık 2026 kontrolünde 2026–2027 çağrı sayfası, değerlendirme bağlantılarını dosya adı 2025 olan ön değerlendirme ve bölge/final formlarına yönlendiriyordu. Ağırlıklar bu nedenle erişilebilen son form olarak aktarılmalı; 2027 için kesin/yeni form diye adlandırılmamalıdır. Başvuru öncesi resmî çağrı sayfasını tekrar kontrol edin.

Resmî bağlantılar: [2026–2027 2204-A çağrı sayfası](https://tubitak.gov.tr/tr/yarismalar/2204-lise-ogrencileri-arastirma-projeleri-yarismasi), [çağrı sayfasının bağladığı ön değerlendirme formu (2025)](https://tubitak.gov.tr/sites/default/files/2025-11/on_degerlendirme_kriterleri_2025_web.pdf), [bölge/final formu (2025)](https://tubitak.gov.tr/sites/default/files/2025-11/sergi_kriterleri_2025_web.pdf).
