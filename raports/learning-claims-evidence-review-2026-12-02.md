# Kullanıcıya görünen öğrenme iddiaları: kanıt sınırı denetimi

**Tarih:** 2026-12-02  
**İncelenen kaynak kodu:** `dddb06edd777df39bb63dc971310a8f17980c873` (`main`)  
**Kapsam:** Tanıtım (`index.html`), quiz (`quiz/index.html` ve davranış/metinleri), dokümantasyon girişi ve ders sayfalarındaki kullanıcıya görünen eğitim/öğrenme kazanımı dili. Ürün işleyişi, müfredat doğruluğu ve tüm TÜBİTAK/MEB uyumunun yeniden denetimi kapsamda değildir.

## Sonuç

İncelenen metinlerde Ludus'un öğrenme etkisini ölçülmüş veya kanıtlanmış sonuç gibi sunan somut bir ifade bulunmadı. Tanıtım sayfası etkiyi açıkça hedef olarak niteliyor ve ölçülmeden öğrenme artışı iddia edilmediğini söylüyor. Araştırma bandı sonucu değil, açık bir araştırma sorusu olarak yazılmış. Quiz kendisini kısa alıştırma olarak tanımlıyor; puanın tek başına öğrenme düzeyini veya Ludus etkisini kanıtlamadığını ve araştırma aracı olarak henüz onaylı olmadığını belirtiyor. Dokümantasyon başlıkları, ders akışı ve yönergeleri öğretilecek içerik ile aracın özelliklerini açıklıyor; öğrenci başarısı hakkında sonuç bildirmiyor.

### Görünür ifadeler ve değerlendirme

| Yer | İfade türü | Değerlendirme |
|---|---|---|
| `index.html`, öğrenme bandı | Verilog ile donanım bağını kurmanın zor olabileceği; Ludus'un ilişkiyi anlaşılır kılmayı **hedeflediği** | Genel zorluk bağlamı ve ürün amacı. Etkinin ölçüldüğünü iddia etmiyor. İddia sınırını aynı bölümde açıkça koruyor. |
| `index.html`, araştırma bandı | “Katkı sağlar mı?” sorusu ve quiz/karşılaştırmalı etkinlikle araştırma niyeti | Bulguyu değil, araştırma sorusunu ve gelecekteki planı ifade ediyor; sonuç ilan edilmeyeceği belirtilmiş. |
| `quiz/index.html` | Yaklaşık dört dakikalık yerel öğrenme alıştırması; üç içerik alanı; puan uyarısı | Alıştırmanın işlevini açıklıyor. Quiz/ölçüm taslakları bunun geçerli araştırma ön-son testi olmadığını, kazanımın birincil alt ölçümünde de yalnızca bir maddenin paralellik ilişkisini doğrudan yokladığını kaydediyor. |
| `docs/index.html` ve ders sayfaları | Öğrenme yolu, ders hedefleri ve yaklaşık okuma süreleri | İçerik/niyet ve tahmini süreler. Öğrenme etkisi iddiası yok. Okuma süreleri kullanıcılarla doğrulanmış ölçüm olarak sunulmamalı; süre tahmini olarak yazılmış. |

README, footer, docs nav, quiz açıklamaları ve docs metinlerinde “hedef”, “öğrenme yolu”, “alıştırma” veya içerik tanımı biçimindeki ilgili diğer eşleşmeler de tarandı. Ölçülmüş kazanım bildiren bir ifade saptanmadı. Bu nedenle kullanıcıya görünen metin ve E2E testlerinde değişiklik yapılmadı.

## Kanıtın izin verdiği ve vermediği sonuçlar

- TÜBİTAK'ın erişilebilir en son 2204-A ölçütleri için depodaki resmî kaynak eşlemesi, açık ve ölçülebilir hedefi; yöntemin ve kanıtın hedefle bağını; sonuçların ve sınırlılıkların tartışılmasını bekliyor. Bu, başvuruya uygun yöntem tasarlama ihtiyacını destekler; Ludus'un öğrenme etkisini göstermez. 2027 için yeni değerlendirme formu yayımlanıp doğrulanmadığından ağırlıklar koşullu kalır (`research/tubitak/evaluation-alignment-2027.md`).
- Depo testleri ve Icarus oracle'ları seçilmiş blueprint, simülasyon, Verilog ve tarayıcı akışlarının teknik tutarlılığına kanıt sağlar. Bunlar öğrenme kazanımını, ürün üstünlüğünü veya gerçek FPGA üzerinde çalışmayı göstermez (`research/tubitak/evidence-map.md`).
- Canlı quiz bir ürün alıştırmasıdır; yanıtlara geri bildirim verir ve puanı sayfada hesaplar. Madde kapsamı, pedagojik geçerlik, puan güvenilirliği, A/B form denkliği ve hedef grupta anlaşılabilirlik kanıtlanmış değildir (`research/measurement/quiz-blueprint.md`, `research/measurement/scoring-and-session-protocol-draft.md`, `raports/measurement-peer-review-2026-12-02.md`).
- Yaklaşık 20 kişilik erişim tahmini güç analizi veya yeterli örneklem kanıtı değildir. Lise katılımcılarından elde edilecek sonuçlar ortaokul hedef grubuna genellenemez; bir grup ön-son artışı da tek başına ürüne nedensel etki atfetmez (`research/measurement/learning-study.md`, `research/references/education-studies.md`).
- Eğitim teknolojisi ve Verilog öğrenme kaynakları ürün amacı/araştırma sorusu için bağlam sağlayabilir; başka araçlardaki veya farklı yaş/alan örneklemlerindeki bulgular Ludus'a ait sonuç değildir. Yakın araç taraması da “ilk”, “tek” ya da “daha etkili” iddialarını desteklemiyor (`research/references/related-tools.md`).

## Açık kalan kararlar

Danışman/alan öğretmeni incelemesi; hedef davranışın ve ölçüm aracının onayı; örneklem ve analiz gerekçesi; çalışmanın etik/MEB izin sınıflandırması; gerekli izin ve onamlar; veri sorumlusu, KVKK işleme amacı, erişim, saklama/imha planı ve olası istatistik yayımlama kararı çözülmüş değildir. Bu rapor bu konularda karar vermez. Onaylı protokol ve gerekli izinler olmadan insan katılımcılı ölçüm başlatılmamalı; quiz ürün alıştırması olarak kalmalıdır.

## Yeniden üretim

Denetim statik dosya/metin incelemesi ve mevcut araştırma kayıtlarının çapraz kontrolüdür. Metin veya uygulama değişmediğinden E2E ve test komutu çalıştırılmadı; bu kayıt bir canlı uygulama/yayın doğrulaması değildir.
