# Mantık Kontrolü ölçüm taslağı: bağımsız peer review

**Tarih:** 2026-12-02  
**Kapsam:** `research/measurement/scoring-and-session-protocol-draft.md`, `quiz-blueprint.md`, `learning-study.md`, `assets/js/quiz-data.mjs` ile izin notları. Uygulama ve quiz değiştirilmedi; katılımcı verisi kullanılmadı.

## Önceki denetim ve bağımsızlık sınırı

Önceki quiz denetimi `quiz-blueprint.md` ve `ce89a00` geçmişinde kayıtlı: ilk sürümde cevap konumlarının B/C'ye yığılması ve paralellik maddelerinin kapı hesabına indirgenmesi saptanmış; p2 eklenmiş, anahtar/skill eşlemesi dengelenmişti. Bu review, o denetimi yeni bulgu saymıyor. Ayrı çalışma dalı `night/measurement-scoring` ve PR #62 yalnızca puanlama/oturum taslağının oluşturulup kayda alınmasını gösteriyor; önceki bir peer-review raporu bulunmadı.

## Madde bazında ölçüm

| Maddeler | Taslak becerisi | İçerikten çıkarılabilen ölçüm |
|---|---|---|
| p1, p3 | AND/XOR veya AND/OR çıkışlarını aynı girişte bulma | Kapı doğruluk tablosu uygulaması. Seçenekler bağımsız yolların bekleşip bekleşmediğini sormuyor. |
| p2 | İki `assign` çıkışını ve yol ilişkisini birlikte seçme | Birincil kazanımı doğrudan hedefleyen tek madde. İlişki metni açıkça “iki yol birlikte” dediği için tanıma/okuma ve seçenek eleme de puana karışır. A/B'de Verilog ifadeleri ve seçenek yapısı aynı; yalnız giriş vektörü değişir. |
| p4 | İki NOT kapısının çıkışını bulma | Temel NOT uygulaması. “Birincisi … sonra ikincisi” çeldiricisi zaman sırası sezgisini yokluyor, ancak soru kökü bekleme ilişkisini doğrudan sormuyor. |
| v1 | `^`/`&` ile kapıyı eşleme | Operatör hatırlama; devre kurma veya genel Verilog okuma becerisini tek başına göstermiyor. |
| v2 | Kapı çıkışını `assign` ile porta bağlama | Kombinasyonel atama biçimini tanıma. A/B aynı bağlantı yapısının farklı kapı/isim sürümü. |
| s1 | Yükselen kenarda D→Q | Kenar anında değer güncelleme. |
| s2 | Kenar öncesi D değişince Q'nun tutulması | Register hold davranışı. |

Sonuç: mevcut dört maddelik “paralel yollar” puanının yalnız p2 maddesi açıkça bağımsız paralel çalışmayı sorguluyor; p1/p3/p4 çoğunlukla Boolean hesaplamasıdır. Dört madde, öğrencinin farklı devrelerde paralelliği açıklayabildiğini veya yeni bir duruma aktarabildiğini göstermez. Çoktan seçmeli tek doğru yanıt, becerinin gerekçesini ya da yanılgının nedenini açığa çıkarmaz.

## Puan ve 100'e çeviri

100'lük toplam puan sekiz soruyu eşit ağırlıklandırır: birincil kazanımdaki her madde toplamın 12,5 puanı; iki ikincil alanın her biri 25 puan ağırlığındadır. Bu, araştırma sorusundaki birincil kazanımın toplam puanda yalnız yarım ağırlıkta kalması demektir. Bir maddenin değişmesi 12,5 puan oynatır; yuvarlanmış 63/100 gösterimi 62,5 ham puanın basamağını gizleyebilir ve puana ölçülmemiş bir hassasiyet görünümü verir.

Birincil ham 0–4 sonucu 25 puanlık basamaklarla, ikincil 0–2 sonuçları 50 puanlık basamaklarla değişir. Bu kısa alt ölçekler bireysel başarı etiketi veya ince beceri farkı için uygun değildir. Üç ayrı yapıyı tek “başarı” sayısında toplamak yorumlanabilirliği azaltır.

**En küçük güvenli raporlama düzeltmesi:** 100'lük toplamı ana sonuç diye kullanmayın. Ham `doğru/toplam` değerlerini ve özellikle p1–p4 maddelerini ayrı gösterin; varsa 100'lük görünümü yalnız sunum kolaylığı olarak etiketleyin, yuvarlanmamış değeri koruyun. Paralel bağımsızlığı ayrıca geçerli biçimde ölçülmeden toplam puana “paralellik öğrenmesi” anlamı yüklemeyin.

## A/B, öğrenme ve alıştırma etkisi

A/B formları aynı beceri adlarını ve benzer soru şablonlarını taşıyor; bu içerik eşlemesidir, denklik kanıtı değildir. p1/p3'te girişlerin yer değiştirmesi, p4'te girişin terslenmesi, s1/s2'de bitlerin ters yönde seçilmesi ortak kuralları tekrar ettirir. p2'nin A/B'de aynı Verilog ve aynı cevap cümleleri, sadece farklı giriş değerleriyle kullanılması alıştırma/hatırlama etkisine açıktır. Dil yükü ve çeldirici işleyişi de eşitliği kanıtlanmamış durumda.

A→B / B→A sıra dengelemesi, form sırasının etkisini görünür kılar; form eşdeğerliğini veya ön-testin son-test üzerindeki alıştırma etkisini ortadan kaldırmaz. Ön-testte doğru cevap/açıklama göstermeme önerisi yerinde. Her iki öğretim koşulunda aynı süre, yönerge, cihaz, uygulayıcı desteği ve geri bildirim olmalı; karşılaştırma materyali yalnız araştırılan öğrenme bileşeninde farklılaşmalı. Tek grup ön/son artışı öğretimden kaynaklandı diye yorumlanamaz. Yaklaşık 20 kişiyi iki kola ayırmak, grup başına yaklaşık 10 kişi bırakır; bunun yeterli olup olmadığı beklenen fark ve değişkenliğe bağlıdır, mevcut kayıtlardan güç sonucu çıkarılamaz. Böyle bir çalışma önceden gerekçelendirilmiş keşfedici pilot olarak sunulmalı.

## Savunulabilir iddialar ve sınırlar

- **Savunulabilir:** Taslak sekiz maddede üç ayrı içerik alanını, cevap anahtarını ve oturum akışını tanımlar; statik anahtar/ürün kodu tutarlılığı teknik olarak kontrol edilebilir. Mevcut belirtkede p2, iki `assign` yolunun birlikte değerlendirilmesi fikrini bir maddeyle temsil eder.
- **Savunulamaz:** Öğrencilerin paralelliği öğrendiği, quizin geçerli/güvenilir olduğu, A/B'nin eşdeğer olduğu, 100 puanın genel Verilog yeterliği gösterdiği, 20 kişinin etkiyi kanıtlamaya yettiği veya lise sonuçlarının ortaokula genellenebildiği.
- **Henüz bilinmeyen:** Soruların hedef öğrenci grubunca anlaşılması, madde güçlüğü/ayırt ediciliği, puan güvenirliği, form sırası ve öğretim etkilerinin büyüklüğü. Katılımcı denemesi veya uzman incelemesi olmadan tahmin edilemez.

## Minimal sonraki adımlar

1. Alan öğretmeni/danışmanla hedef davranışı tanımlayın: yeni bir devre veya Verilog parçasında bağımsız yol mu, yoksa yalnız kapı değerleri mi ölçülecek? Mevcut p1/p3/p4'ü hedef davranışa göre düzeltin veya onları kapı hesabı olarak ikincil/tanımlayıcı tutup paralellik sonucunu ayrı belirtin.
2. Madde-davranış tablosunu, iki formu, doğru cevapları ve çeldirici gerekçelerini danışman incelemesine verin. İzin gerektiren insan katılımcı denemesi izinsiz yapılmamalı; izin merciiyle onaylı bilişsel anlaşılabilirlik inceleme yolu netleştirilmeli.
3. Karşılaştırmalı tasarım korunacaksa örneklem, önceden seçilmiş ana sonuç, form sırası, eksik veri, analiz ve sınırlandırılmış iddia baştan kararlaştırılsın. Uygun değilse tek grup pilotu betimleyici raporlansın.
4. 100'lük toplamı karar/etki ölçütü olmaktan çıkarın; madde ham cevapları ve kazanım ham paylarını raporlayın. Sonuç/açıklamayı ön-test ve son-test tamamlanana kadar göstermeyin.

## İzin ve yarışma dosyası için açık kararlar

2026–2027 TÜBİTAK 2204-A çağrı sayfası, MEB paydaşlarından veri alan araştırmalar için MEB Araştırma Uygulama İzin Belgesi yüklenmesini; veri toplama aracına katılanlardan imzalı gönüllü katılım formunu ve 18 yaş altındakiler için veli onamını açıkça listeliyor. 2027 rehberi de izin, bilgilendirme ve onam kayıtlarının saklanmasını belirtiyor. TTKB'nin 26.06.2025 tarihli Yönergesi kapsamında yayımlanan 15.07.2025 Kılavuzunun SSS 7'si (PDF s.22), zorunlu eğitime devam eden öğrencilerin danışmanları aracılığıyla yaptıkları araştırma uygulama izin başvurularında etik kurul onay belgesi talep edilmediğini belirtiyor; aynı Kılavuz MEB izin başvuru süreci ve veri toplama materyallerini ayrıca düzenliyor. Bu bulgular genel hukuk görüşü değildir: çalışmanın somut sınıflandırmasını danışman ve Konya İl MEM/izin makamı teyit etmelidir.

Başvuru öncesi açıklığa kavuşması gerekenler: araştırma sorusu ve koşullar; lise öğrencilerinin başlangıç düzeyi ölçütü ve hedef iddia; veri toplama aracı ve uygulama süresi; gönüllü öğrenci katılımı/veli onamı; ön-son eşleştirme kodu ve erişim; veri sorumlusu, saklama-imha, çekilme ve olası yayımlama amacı; MEB izninin hangi başvuru türüyle alınacağı; bu taslak quizin ve anlaşılabilirlik incelemesinin izin dosyasındaki yeri. İzin/onam ve veri akışı netleşmeden uygulama, sunucuya veri yazma veya landing'de sonuç yayımlama yapılmamalı.

## Resmî kaynaklar ve güven düzeyi

- TÜBİTAK, [2026–2027 2204-A çağrı sayfası](https://tubitak.gov.tr/tr/yarismalar/2204-lise-ogrencileri-arastirma-projeleri-yarismasi) ve [2027 Proje Rehberi](https://tubitak.gov.tr/sites/default/files/2026-10/2204A_proje_rehberi_2027.pdf), özellikle rehber §3.6.12 ve insan katılımcı izin/onam bölümleri.
- TTKB, [Araştırma Uygulama İzinleri Başvuru ve Değerlendirme Kılavuzu (2025)](https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_07/19211911_arastirmauygulamaizinleribasvuruvedegerlendirmekilavuzu.pdf), özellikle öğrenci proje başvurusu ve SSS 7; [Araştırma Uygulama İzinleri sayfası](https://ttkb.meb.gov.tr/www/arastirma-uygulama-izinleri/icerik/874/tr), son güncelleme 27.03.2026. Canlı SSS ve yerel karar ayrıca teyit edilmeli.

**Güven:** Madde içeriğinin tanımlayıcı incelemesi ve puan aritmetiği için yüksek; bu testin gerçekte hangi öğrencide ne kadar ölçtüğü ve A/B güçlük farkı için düşük/belirlenemez (katılımcı verisi yok). Resmî yayınların metnini aktarmak için yüksek; başvuru türü, etik kurul veya KVKK yükümlülüğünün somut vakaya uygulanması için sonuç çıkarmıyor.
