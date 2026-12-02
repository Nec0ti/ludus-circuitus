# İş listesi

Bu dosya güncel iş panosudur. Yalnızca açık kararları ve son doğrulama durumunu gösterir; tamamlanan işlerin tarihçesi `backloglog.md` içindedir.

## Açık işler

- [x] 2026-12-02 `.bp` içe aktarma ve localStorage güven sınırı kod/test incelemesi tamamlandı; somut açık bulunmadı. Hata kodları, sınırlar, metin/DOM kullanımı ve doğrulanmış koruma davranışları raporlandı; hedefli yerel Playwright çalışmadı, ancak aynı kaynak snapshot'ının ana dal CI'sında tam E2E geçti. PR #89 merge SHA `941594c5b5a8acf39d2693005dda6ac870e15e64`; final PR head `487402eac0286886576df7ad5231bff98e2393e2` CI run `46774706246` başarılı (deploy atlandı), main Pages run `46775010207` build/deploy başarılı. Rapor: [`bp-import-trust-boundary-2026-12-02.md`](raports/bp-import-trust-boundary-2026-12-02.md).
- [x] 2026-12-02 Türkçe başlangıç yolu içerik incelemesi raporlandı. Maddi kavram/sıra kusuru bulunmadı; ders içerikleri değiştirilmedi. Yaklaşık 50 dakika hesabının ayrı 6 dakikalık yerel kurulum bölümünü içerdiği, temel+atölye toplamının 44 dakika olduğu kaydedildi; yaş grubunda anlaşılabilirlik, okuma süresi veya öğrenme etkisi doğrulanmadı. PR #86 merge SHA `1c484b407d8fb90cfe00b8b8790c738169589585`; PR build run `46771009734`, main Pages run `46771254576` başarılı. Rapor: [`beginner-curriculum-content-review-2026-12-02.md`](raports/beginner-curriculum-content-review-2026-12-02.md).
- [x] 2026-12-02 Devre Atölyesi ilk kullanım klavye akışı denetlendi. Port bağlantısı ve giriş değiştirme sonrası odak kaybı düzeltildi; giriş/çıkış özeti mevcut simülasyon durum alanında duyuruluyor. E2E ve tam doğrulama geçti; ayrıntı backloglog kaydında.
- [x] Atölye BP sekmelerinde roving odak, sarımlı sol/sağ ok gezinmesi ve tıklama/klavye sonrası odak korunması eklendi. Sekme kapatma düğmeleri tablist dışında ayrı erişilebilir kontroller olarak kaldı; E2E ve tam doğrulama geçti.
- [x] BP dosya kapatma sonrası odak korunuyor: etkin sekmeyi kapatınca kalan seçili sekmeye, iptal edilen onayda aynı kapatma düğmesine dönüyor; etkin olmayan dosya kapatılınca seçili sekme korunuyor. Masaüstü ve 390 px mobil E2E ile doğrulandı.
- [x] Saat/yazmaç dersi örneğinin `Yeni BP` → içe aktarma → başlangıç X → reset/tik akışı gerçek tarayıcı E2E'siyle doğrulandı; önceki `top.bp` belgesi korunuyor.

- [x] Başlangıç dersindeki çok bitli ikilik örneklerden önce basamak değerleri açıklandı; E2E, ilk dersteki ikilik yazım işaretini ve `1001₂` / `10₂` örneklerini koruyor.

### Görsel kalite kapısı

- [x] 2026-12-02 landing, hata kataloğu/detayı, quiz ve tam ekran Playground 1440×900 ile 390×844 ekranlarında incelendi; yalnız hata detayındaki içerik bağlantısı okunabilirliği düzeltildi. Playwright 59/59; yatay taşma yok. Ekran görüntüleri `/tmp/ludus-audit-*.png`; ayrıntı backloglog kaydında.

### Devre Atölyesi güvenli düzenleme

- [x] Geri al/yinele geçmişi eklendi: blok, kablo, konum, yeniden adlandırma ve açık `.bp` dosyası değişiklikleri 80 adımlık oturum geçmişinde tutuluyor; araç çubuğu, Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z ve Ctrl/Cmd+Y çalışıyor. E2E, kabloyu kaldırıp geri getirmeyi ve yenileme sonrasında kaydı doğruluyor. İzole dal: `feat/workbench-undo-redo`.
- [x] Geri al/yinele güvenilirliği: yerel kayıt başarısızlığında Kaydet başarısızlığı duyuruyor; Yeni BP geri alındığında önceki etkin sekme korunuyor. İki E2E ve güncel ana dalda tam kontrol paketi geçti.
- [x] Etkin BP sekmesi yenileme sonrasında korunuyor. Seçili belge kimliği ayrı localStorage anahtarında tutuluyor; ana belge dizisinin JSON şeması değişmedi ve yok/eski/okunamayan kimlikte ilk belge seçiliyor. E2E ve güncel ana dalda tam kontrol paketi geçti; ayrıntı backloglog kaydında.
- [x] Tek bitli yarım toplayıcı için node sırası/konumu metamorfik motor testi eklendi; tüm 4 giriş vektörü ve tek clock tick ile yazmaç yakalaması, ayrıca bilinen tek geçişli node-array evaluator mutasyonu sınandı. PR #82 merge SHA `bde694a817d4e23aaa3ba25b995a74ae3861b7c1`; PR CI run `46764720241`, main Pages run `46765003006` başarılı. Kapsam yalnız bu testteki 1-bit devre ve dört binary vektördür.
- [x] 2026-12-02 modüler 1-bit yarım toplayıcı için blueprint→`evaluateProject`→üretilen Verilog oracle karşılaştırması eklendi; dört binary giriş vektörü denetleniyor. [PR #88](https://github.com/Nec0ti/ludus-circuitus/pull/88) `10833ed25ade02f98a0deac6f2090d9d050b50db` SHA'sında main'e alındı; final PR head `2c1746e` CI run `46773074702` başarılı (deploy atlandı), main Pages run `46773305252` build/deploy başarılı. Kapsam yalnız bu fixture ve dört vektördür.

### Danışmanla netleştir

- [ ] Danışman öğretmeni belirle; iki ekip üyesinin 2204-A lise/yaş uygunluğunu ve danışman koşullarını doğrula.
- [x] Kullanıcı 1–32 bit kapsamını teyit etti; uygulama kapsamı bu aralıkta sürer.
- [~] Kullanıcı önerilen bir birincil (paralel yolların çıktısını tahmin etme) ve iki ikincil (blok↔Verilog eşlemesi; clock/yazmaç davranışı) kazanımı kabul etti. Quiz aracı, puanlama ve araştırma yöntemi danışman/alan öğretmeni incelemesine açık.
- [ ] Kullanıcının tahmini yaklaşık 20 erişilebilir katılımcı; sayı kesin değil ve güç analizi değildir. Danışmanla iki kola ayrılmanın uygunluğunu değerlendir; küçük/dengesiz örneklemde pilot ve sınırlı iddia seçeneğini kararlaştır.
- [ ] Araştırma düzenini ve gönüllü davet biçimini danışman/okul ile seç: eşit süreli Ludus/metin-şema karşılaştırması veya uygun görülürse nedensellik iddiasız tek grup pilotu.
- [~] Quiz maddeleri, A/B anahtarı, puanlama örnekleri ve ipucusuz oturum yönergesi danışman/alan öğretmeni incelemesi için taslaklandı: [`scoring-and-session-protocol-draft.md`](research/measurement/scoring-and-session-protocol-draft.md). Danışman/izin onayı, A/B anlaşılabilirlik ve eşdeğerlik değerlendirmesi bekliyor. Mevcut `/quiz/` geri bildirimli ürün alıştırmasıdır; doğrudan araştırma ön/son testi olarak kullanılmamalıdır.
- [~] 2026-12-02 resmî sayfa kontrolünde ölçüt formları hâlâ `2025` adlı PDF'lere, TYBS kılavuzu ise `tybs_basvuru_kilavuzu_2026-2027.pdf` dosyasına gidiyor; ağırlıklar erişilebilir son formlardan koşullu kaydedildi. Aynı dönem benzer yarışma başvurusu ve başvuru belgelerinde marka öne çıkarma kuralları not edildi. Başvurudan önce form bağlantılarını ve canlı TYBS ÜYZ beyan alanlarını tekrar doğrula.
- [x] Bağımsız ölçüm peer review raporu eklendi: [`measurement-peer-review-2026-12-02.md`](raports/measurement-peer-review-2026-12-02.md). Ana bulgu: p1/p3/p4 çoğunlukla kapı değeri hesabı; dört maddelik “paralel yollar” bileşiği ve 100'lük genel puan birincil kazanımı tek başına temsil etmiyor. Araç geçerliği, A/B denkliği, güç ve izin onayı hâlâ açık.
- [x] Ölçüm peer review raporu [PR #79](https://github.com/Nec0ti/ludus-circuitus/pull/79) ile `9f34a9a50045f136823dcee55beddcc8c6635d9a` SHA'sında main'e alındı; PR CI [run `46760109312`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46760109312) ve ana dal Pages build/deploy [run `46760522509`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46760522509) başarılı. Rapor yalnızca taslak maddeler/puanlama için betimleyici peer review'dür; quiz/test kodu değişmedi, katılımcı denemesi veya verisi yoktur.

### İzin ve veri koruma

- [ ] Quiz/ön-son test uygulamasının MEB araştırma izni ve etik kurul bakımından hangi yola girdiğini danışman, okul ve ilgili izin merciiyle teyit et. Bu sınıflandırma netleşmeden katılımcı uygulaması yapma.
- [ ] Onaylı örneklem ve araçlara göre MEB izin dosyasını, tarafsız gönüllü davetini, 18 yaş altı için veli onamını ve öğrencinin kendi gönüllü katılımını hazırla.
- [ ] Veri sorumlusunu, amaç ve hukuki işleme şartını, en az veri alanlarını, saklama/imha süresini ve başvuru/çekilme akışını netleştir; gerekiyorsa KVKK aydınlatmasını ve açık rızayı ayrı hazırla. Quiz'e ad-soyad koyma.
- [ ] Kullanıcının “ekip veri sorumlusu” niyetini gerçek/tüzel kişi ve irtibat bilgisi olarak danışman/okul/KVKK uzmanıyla doğrula; amaç ve araçları fiilen kimin belirlediğini tespit et.
- [ ] Landing istatistiğini ayrı ve açık bir yayımlama amacı olarak onaylı protokol/katılımcı bilgilendirmesine ekle. Tek okul ve yaklaşık 20 kişilik örneklemde alt grup kırılımı yayımlama; toplam istatistiği de KVKK anonimlik ölçütüne göre yeniden tanınma riski açısından gözden geçir.
- [ ] “Yarışma sonrası” ifadesini kesin imha tarihi/olayına dönüştür; ham yanıt, eşleştirme anahtarı, onam evrakı, yedek/log ve yayımlanacak istatistiğin saklama/imha planını ayrı tanımla.
- [ ] Sunucu, HTTPS erişimi, ağ günlükleri, güvenlik ve silme akışı onaylanmadan quiz API'sini veya canlı veri toplamayı açma. Şimdiki quiz puan/süre/yanıtları göndermiyor; bu hâlini koru.
- [x] 2026-12-02 veri akışı denetimi ve browser-level regression E2E eklendi: [rapor](raports/browser-data-flow-audit-2026-12-02.md), [test](tests/e2e/privacy-flow.spec.mjs). Quiz sayfa belleğinde kalıyor; Atölye yalnız blueprint ve seçili BP kimliğini localStorage'a yazar. E2E quiz+reload+Atölye akışında yalnız açık statik GET yollarına izin verir; EventSource/WebSocket denemelerini engeller; blueprint/node/wire/port şemasıyla storage ve IndexedDB durumunu denetler. Kullanıcı metni olabilen BP/node adları taranmaz; bu, izin veya KVKK uygunluk onayı değildir.

### Araştırma kanıtı

- [x] Teknik doğrulama kanıt haritası eklendi: her iddia için kaynak dosya/komut ve kanıt sınırı listeleniyor; üç dakikalık demo akışı prova kartına bağlandı. Bu, yazılım kanıtlarını erişilebilir kılar; eğitim etkisi veya özgünlük sonucu üretmez. Ayrıntı: research/tubitak/evidence-map.md.
- [x] 01_parallel_paths.v örneği için doğrudan kaynak dosyasını Icarus Verilog ile derleyen 8 birleşimli oracle, npm run test:verilog kapısına eklendi; kanıt yalnız örneğin tanımlı ikili giriş kümesini kapsar.
- [x] Saat/yazmaç dersinin tam `assets/examples/one-bit-register.bp` fixture'ı için üretilen Verilog'u Icarus'ta bağımsız sabit `x,0,0,1,1,1,0` iziyle sınayan oracle `npm run test:verilog` kapısında; D'nin clock yüksek ve düşük fazlarda değiştirilmesine karşı tutmayı ve yükselen kenar davranışını kapsar, yalnız bu ders fixture'ı/izini doğrular.
- [x] Saat/yazmaç fixture oracle PR #76, `aa72967a950a6a8e3a7f709b64702862050f2647` merge commit'iyle main'e alındı. Sabit `I=x, Z=0, H=0, T=1, L=1, K=1, N=0` izi için PR CI run `46757538652` ve main build/deploy run `46757834448` geçti; canlı `/playground/` rotası HTTP 200 verdi. Ayrıntı backloglog'da; kanıt bu fixture/izle sınırlıdır.

- [~] Yakın araçları aynı başlangıç göreviyle karşılaştır ve olası dar katkıyı sınamayı sürdür. HDLBoard, VeriSim ve Verilog Labs'te yarım-toplayıcı çalıştırıldı; CircuitVerse'te aynı görev güvenilir biçimde bitirilemedi, HDLPath görevi kilitli kaldı, VPLAS incelemesi makaleyle sınırlı. Bu gözlemler tam kıyas veya üstünlük kanıtı değildir. Ayrıntı: [`research/references/related-tools.md`](research/references/related-tools.md).
- [~] Geçmiş yarışma örneklerini araştırmayı sürdür. 2023 ve 2024 Konya bölgesi derece listeleri tarihli Internet Archive kopyalarından indirildi/hash'lendi; 2023–2025 dokuz başlık sınırlı biçimde tarandı. 2025 listesi ve 2026 başlıksız davet PDF'si için doğrudan/Wayback dosya erişimi bulunamadı; Konya MEM kaynakları bazı derece kayıtlarını kısmen destekliyor. Bu tarama başvuru için güncel TÜBİTAK arşivi değildir ve özgünlük kanıtı sayılmaz. Ayrıntı: [`research/tubitak/past-award-title-scan.md`](research/tubitak/past-award-title-scan.md).
- [ ] Ölçüm yapılmadıkça tanıtımda öğrenme artışını sonuç gibi ileri sürme. İzinli çalışma biterse ölçüm, sınırlılık ve örneklemle birlikte raporla.
- [ ] TÜBİTAK ÜYZ rehberine göre geliştirme ve başvuru hazırlığında kullanılan yapay zekâ/dış araç desteğini danışmanla doğru beyan et; öğrenci katkısını olduğundan farklı göstermeme. Ayrıntı: [`research/tubitak/2027-2204-a.md`](research/tubitak/2027-2204-a.md).

## Son sürüm durumu

- 2026-12-02: Atölye BP sekmeleri klavye odağını tıklama/ok gezinmesi ve sekme kapatma boyunca koruyor. PR #74 (`46d9d63`) CI `46753443678`, Pages build/deploy `46753762609` başarılı. Canlı `/playground/` HTTP 200; iptal edilen kapatmada odak kapatma düğmesinde, etkin/etkin olmayan sekme kapatmada seçili sekmede kaldı. 390×844 uzun adlı sekme yatay kaydırılıp kapatıldığında da seçili sekme odağı ve görünürlüğü korundu; gerçek ekran okuyucu testi yapılmadı.

- 2026-12-02: Atölye yerel kayıt mesajı gerçek localStorage sonucuna bağlandı ve Yeni BP geri alındığında önceki etkin sekmeye dönülüyor. PR #72 (`5a64571`) CI `46750055670` ve main Pages `46750375579` başarılı. Canlı `/playground/` HTTP 200; Chromium'da kaydetme mesajı ve Yeni BP/sekme değiştir/undo akışı doğrulandı. E2E sonucu: undo öncesi `devre4.bp`, undo sonrası `devre2.bp` etkin. Öğrenci verisi/öğrenme etkisi yok.

- 2026-12-02: Dokümantasyon gezintisi dar ekranlarda mevcut ders adını gösteren kapalı menüye dönüştürüldü; masaüstünde gruplu yan menü görünür. PR #70 (`026d802`) CI ve main Pages `46748300077` başarılı. Canlı `/docs/` ve `/docs/paralel-yollar/` HTTP 200 döndü; 390 px'de menünün açılıp kapanması, ders bağlantısı, masaüstü genişliğinde otomatik açılması ve yatay taşma olmaması Chromium ile doğrulandı. Playwright 50/50; bu arayüz doğrulamasıdır, öğrenme etkisi ölçülmedi.

- 2026-12-02: İlk dijital sinyaller dersine ikilik basamak değeri açıklaması PR #68 ile eklendi (`33ab652`). PR CI `46744731874` ve main Pages build/deploy `46745452641` başarılı. Canlı `/docs/dijital-sinyaller/` HTTP 200 döndü; 1, 2, 4, 8 basamakları, `1001₂ = 8+1=9` ve `10₂ = 2` açıklaması yayımlanmış HTML'de doğrulandı. Öğrenci öğrenme etkisi ölçülmedi.

- 2026-12-01: Saat/yazmaç dersi indirilebilir tek bitlik BP örneğine ve gerçek Atölye tick akışına bağlandı; PR #66 (ddf9dc1), CI 46742742920 ve Pages 46743022922 başarılı. Canlı ders/fixture HTTP 200; örnek Q=X, reset 0, D değişiminde hold ve clock tikinde güncelleme için E2E ile kapsanıyor; öğrenci öğrenme etkisi ölçülmedi.

- 2026-12-01: Paralel mantık örneği doğrudan Icarus fixture'ı ile doğrulanıyor; PR #64 (5a91f8c), PR CI 46741496403 ve Pages build/deploy 46741816331 başarılı. Atölye, paralel-yol dersi ve saat/yazmaç docs canlı rotaları HTTP 200 döndü. Doğrulama örnek devrenin sekiz giriş birleşimini kapsar; genel Verilog/FPGA veya öğrenme etkisi iddiası değildir.

- 2026-12-01: Öğrenme sayfasında paralel yol çıkış tahmini ve atölyede tekrar akışı PR #60 ile eklendi (5038b2c). PR CI 46737030106, main Pages build/deploy 46737429707 başarılı; canlı /docs/paralel-yollar/ HTTP 200 ve yeni soru/link yayımlanmış HTML içinde doğrulandı. Bu öğrenme görevinin ürün adımıdır; öğrenci öğrenme etkisi ölçülmedi.
- MVP'nin web uygulaması, Devre Atölyesi, altı modüllü başlangıç kursu ve yerel quiz'i GitHub Pages'te yayında. Teknik doğruluk benchmarkları ve Playwright kapıları geçmiştir; bunlar öğrenme etkisini kanıtlamaz.
- Referans alınan son ana ürün yayını PR #43 (`f1d7f4b`). CI `45315138623` başarılı; Pages build/deploy tamamlandı. Son yayında Tanıtım, Dokümantasyon ve Devre Atölyesi rotaları HTTP 200 döndü.
- Pages concurrency PR #49 (`db10412`) ile workflow/ref'e göre ayrıldı. En son kapsam notu PR #54 (`702acf5`) build CI `45323331670` ve main Pages build/deploy [`45323463002`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45323463002) ile geçti. Değişiklik kayıt düzeyindedir; sonrasında tanıtım, docs ve atölye rotaları HTTP 200 döndü.
- Hata dokümantasyonu navigasyonu ve görünümü PR #58 (`28c140f`) ile güncellendi; PR CI [`45393047000`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45393047000) ve Pages yayını [`45393398657`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45393398657) başarılı. Canlı `/docs/errors/vl5001/` rotası HTTP 200 verdi; kategori/kod bağlantıları bulundu, ham Markdown kalmadı.
- Hata konsolu ve sürükleyerek bağlantı PR #56 (`2970a2e`) ile `main`e alındı. PR CI [`45384667043`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45384667043) ve main Pages build/deploy [`45384922831`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45384922831) geçti; canlı atölye, hata kataloğu ve VL0001 sayfası HTTP 200 verdi. Ayrıntı [`backloglog.md`](backloglog.md) içindeki 2026-11-24 kaydında.
- Araştırma yöntemi, yaklaşık 20 kişilik tahminin yeterliliği, ölçme aracının geçerliği, katılımcı izinleri, KVKK veri akışı, veri sorumlusunun kimliği, istatistik yayımlama güvenliği ve öğrenme etkisi hâlâ çözülmemiştir. Ayrıntılı kanıt ve geçmiş görevler [`backloglog.md`](backloglog.md) ile [`raports/overnight-quality-review-2026-11-24.md`](raports/overnight-quality-review-2026-11-24.md) içinde.
