# Görev günlüğü

Her görevden sonra tarihli bir kayıt ekle. Nelerin değiştiğini, hangi kontrollerin yapıldığını ve açık kalanları yaz.

## 2026-12-15 — Öğrenci eğitim oturumu taslağı

- Mevcut altı ders ve ölçüm/quiz taslakları incelendi. Yaklaşık 65 dakikalık öneri `research/measurement/learning-study.md` içine eklendi. Paralel mantık yolları ana bölüm; sinyal ve kapılar ön bilgi, Verilog eşlemesi ve yazmaç kısa ikincil içerik olarak sıralandı.
- Öneri yaklaşık 20 katılımcı için Ludus ve aynı içerik/süreyle basılı çalışma karşılaştırmasını koruyor; eşit koşul, küçük örneklemin pilot niteliği ve tek grup ön-son testinin nedensel sınırı kaydedildi.
- Sitedeki `/quiz/` araştırma ön/son testi için kullanılmıyor, çünkü yanıt sonunda çözüm geri bildirimi veriyor. Ayrı geri bildirimsiz test, A/B form incelemesi ve danışman onayı açık kaldı. MEB/etik izin ve onamlar olmadan uygulama yok.
- `notes.md`, `backlog.md`, `research/measurement/learning-study.md` ve `backloglog.md` güncellendi. `git diff --check` başarılı; uygulama kodu/testleri değişmedi. `research/` Jekyll çıktısında dışlandığı için site derlemesi bu içerikten etkilenmiyor.

## 2026-12-15 — 2204-A çalışma takvimi taslağı

- Kullanıcının önerdiği akış, kesinleşmemiş bir proje takvimi olarak `notes.md` içine işlendi: 16 Aralık öğretmen görüşmesi; belgeleri 21 Aralık'a kadar tamamlama; izinler uygunsa 22 Aralık gönüllü bilgilendirmesi; onay ve onamlar çıkmışsa 24–25 Aralık oturumları; 28–31 Aralık analiz/rapor; 3 Ocak iç kontrol; 4 Ocak 17.30 son başvuru.
- Kritik bağımlılık açıkça işaretlendi. TTKB SSS tek il için MEB izin değerlendirmesinin en fazla 15 gün sürebileceğini söylüyor. Bu nedenle 21 Aralık başvurusu 4 Ocak'a kadar sonuçlanmayabilir. Yazılı izin ve gerekli etik karar/onamlar olmadan gönüllü çağrısı veya öğrenci uygulaması yapılmayacak.
- `backlog.md` içindeki danışman, ölçüm aracı, izin ve veri koruma işleri açık kaldı; herhangi bir izin başvurusu yapılmış gibi işaretlenmedi.
- Değişen dosyalar yalnız `notes.md`, `backlog.md` ve `backloglog.md`. `git diff --check` başarılı. Uygulama testi gerekmiyor; ürün kodu ve veri akışı değişmedi.

## 2026-12-02 — Kullanıcıya görünen Türkçe metin denetimi

- Tanıtım, docs, quiz, hata sayfaları ve Atölye etiket/ARIA/tooltip/toast metinlerinde kazara kalmış İngilizce terimler tarandı. Hata kataloğu açıklamasındaki `compiler` sözcüğü, aynı paragrafta zaten tanımlanan Verilog derleyicisine yönelik anlatımda tek başına İngilizce kalıyordu; cümle `bu işlemlere ait hata kodları` şeklinde açıklandı. `Delete` klavye tuşu adı ve HDL/Verilog terimleri değiştirilmedi.
- `tests/e2e/docs.spec.mjs`, hata kataloğu makalesinde `compiler` sözcüğünün görünmediğini doğruluyor; önceki Verilog derleyicisi açıklaması testi de korunuyor.
- Yerel kontroller: `npm test` 32/32, `npm run build:css`, `nix shell nixpkgs#jekyll -c jekyll build`, `git diff --check` başarılı. Docs Playwright E2E 14/14 geçti; varsayılan Playwright Chromium Nix hostunda `libglib-2.0.so.0` bulunmadığı için açılamadı, Nix Chromium 156 çalıştırılabilir yolu verilince aynı E2E paketi geçti.
- Ürün/test değişikliği yalnız hata dokümantasyonu metni ve geri dönüşü engelleyen bir E2E assertion'ıdır. Diğer teknik adları yerelleştirme amacıyla değiştirmedim.

## 2026-12-02 — Hiyerarşik çok-bit yazmaç izinin bağımsız doğrulaması

- PR [#102](https://github.com/Nec0ti/ludus-circuitus/pull/102), code head `1cd9f1d2d72df65df03094cb21bd79cbe6c24d70`: `tests/project-verilog-oracle.mjs` iki ayrı modül instance'ı olan 4-bit XOR+register projesini ekliyor. `evaluateProject`, `tickProject` ve `resetProject` durum izi, aynı fixture'dan üretilen hiyerarşik Verilog'u Icarus ile karşılaştırıyor. Bu kod head'inde PR CI run `46786826256` build, unit, Icarus, CSS/Jekyll ve Playwright kapılarını başarıyla geçti; deploy PR'da atlandı.
- Dokuz checkpoint ve iki çıkış; başlangıç `X`, reset, yükselen kenarda örnekleme, giriş değişirken yüksek clock fazında tutma, falling edge'de tutma, ikinci yükselen kenar, clock yüksekken asenkron reset, reset bırakılınca saklama ve X bitli giriş durumlarını kapsıyor. Toplam 18 adet 4-bit çıkış örneği karşılaştırıldı. Bu görevde çalışma zamanı kusuru bulunmadı; ürün kodu değişmedi.
- Yerel kontroller: `npm test` 32/32, Nix Icarus 13.0 PATH ile `npm run test:verilog` içindeki tüm oracle'lar ve yeni hiyerarşik iz geçti; `git diff --check` temiz. PR #102 final code head `6834d1b047efdc590d32f47292582aec8d02a839` merge SHA `60929d72a0a7621465aabe2e5692e3e61ba3db25` ile main'e alındı. Final CI run `46787848894` başarılı (PR deploy atlandı); Pages run `46788047449` build ve deploy başarılı, `/`, `/docs/`, `/playground/` ve `/docs/errors/vl0001/` rotaları HTTP 200 verdi.
- `research/quality/benchmark-gates.md` yeni kapsama ve sınıra göre güncellendi. Bu, yalnız sabit 4-bit fixture ve izdir; genel formal eşdeğerlik veya donanım/öğrenme etkisi iddiası değildir.

## 2026-12-02 — 500 blok performans ölçümünü tekrar çalıştırma komutu

- `tests/playground-performance-benchmark.mjs` ve `npm run benchmark:playground` eklendi. Var olan Playwright bağımlılığı ve `_site` üzerinde basit Python sunucusu kullanılır; yeni bağımlılık veya CI süre eşiği yoktur. Runner 50/250/500 blok, sırasıyla 49/249/499 kablolu aynı giriş→NOT zincirini kurar; 3 warm-up ardından 10 ham giriş değişimi→iki `requestAnimationFrame` ölçümü alır. Her örnekte çıkışın girişle eşleştiğini doğrular, JSON'a ham süreleri, medyan/en büyük gözlemi, git commit'i ve host/Node/Chromium/viewport bilgilerini yazar.
- En son ölçüm, güncel `origin/main` üzerine rebase edilmiş runner dalının `01702b730b1e7095b0d6b2bd56cd4dc8d6dcbe73` head'inde iki kez çalıştırıldı; her koşu 30/30 ölçümü tamamladı ve her giriş değişiminde grafiğin çıkışının girişle eşleştiğini doğruladı. Koşu 1/2 medyanları 50 blokta 39.65/37.95 ms, 250 blokta 143.80/141.95 ms, 500 blokta 283.65/278.40 ms; 500 blok gözlenen en büyük değerleri 327.60/321.90 ms oldu. Tek NixOS x86_64 / i5-10210U host ve Chromium 156.0.8078.47 headless koşuluna aittir; gerçek mouse gecikmesi, başka cihazlar, makineden bağımsız eşik veya tarihsel baseline kıyası değildir.
- `raports/project-performance-500-blocks-2026-12-02.md` tekrar çalıştırma adımlarını ve eski A/B harness/trace sınırını açıklar; `research/quality/benchmark-gates.md` isteğe bağlı komuta işaret eder. Eski düzeltme-öncesi/sonrası özel harness'ları ve trace kaydedilmediği için yeni runner yalnız güncel checkout ölçümünü tekrar üretir.
- PR #104'ün önceki head'inde workflow_dispatch run `46788603128` ve PR CI run `46788938682` başarılı oldu. İnceleme, yalnızca `output === input` kontrolünün no-op tıklamayı kaçırabileceğini buldu; runner timer öncesi `before` değerini okuyup 0↔1 değişimini ve yeni output/input eşitliğini assert ediyor.
- Dal #106 main merge SHA `037a5e061815cd993804a70d7a1949fff04baa43` üzerine rebase edildi. Runner kodu SHA `56c1916402b6e0d61d3924de674b408d806dd7d9` üzerinde benchmark iki kez yeniden çalıştırıldı: 30/30 ölçüm başarılı. Koşu 1/2 medyanları 50 blokta 39.80/38.10 ms, 250 blokta 143.75/140.05 ms, 500 blokta 276.50/278.75 ms; en büyük gözlemler sırasıyla 55.10/39.50, 189.80/173.80 ve 311.00/322.90 ms. Ham örnekler raporda kayıtlı. Host NixOS x86_64/i5-10210U, Node v26.12.1, Chromium 156.0.8078.47 headless, 1440×1000; başka makine/gerçek mouse gecikmesi veya performans eşiği iddiası değildir.
- PR #104 final exact head `64693fd070067a07c77e99f9d74101e75085b52b` için CI [run `46791237384`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46791237384) başarılı: unit, Icarus, CSS/Jekyll ve Playwright E2E adımları geçti; PR deploy atlandı. PR, merge SHA `15df53c2c559d4f7eea67c33733901883e218f9b` ile main'e alındı. Main Pages [run `46791483893`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46791483893) merge SHA üzerinde build/deploy aşamalarını başarıyla tamamladı. Canlı `/`, `/docs/`, `/playground/`, `/docs/errors/` ve `/docs/errors/vl5001/` HTTP 200 döndürdü; hata kataloğunda `compiler` yok. Benchmark runner kodu SHA `56c1916402b6e0d61d3924de674b408d806dd7d9` iki kez çalıştırıldı; her koşuda 50/250/500 blok için 30/30 ölçüm, giriş toggle assertion ve çıkış eşitliği geçti. Runner yerel/isteğe bağlıdır, CI süre eşiği yoktur. Ölçümler tek NixOS x86_64 / i5-10210U / Node v26.12.1 / Chromium 156.0.8078.47 headless hostuna özgüdür; gerçek mouse gecikmesi veya evrensel performans iddiası değildir. Ham örnekler [`raports/project-performance-500-blocks-2026-12-02.md`](raports/project-performance-500-blocks-2026-12-02.md) içindedir.

## 2026-12-02 — 500 blok Atölye performans düzeltmesinin yayın kaydı

- Performans denetimi PR #100 exact head `7e9e5343afeab13db3f54b1b8b39e1fa7f1de5eb` ile merge SHA `dcb0a6f9fbbf8fda1e4d259ed3103ff765584d21` üzerinde main'e alındı. PR CI run `46784806015` başarılı (deploy atlandı); ana dal Pages run `46785049007` build ve deploy adımlarını başarıyla tamamladı. Canlı `/`, `/docs/`, `/playground/` ve `/docs/errors/vl0001/` rotaları HTTP 200 döndü.
- `.bp` birleştirme/evaluator sınırları doğrulandı: proje başına 8 belge, her belgeye 500 blok/2.000 bağlantı ve flatten edilmiş tasarıma 500 blok. Deterministik 1 giriş + 498 NOT + 1 çıkış örneğinde 500 blok/499 kablo için Atölye giriş tıklaması → iki kare yanıtı iki temel çalıştırmada conventional median 877.75 ve 824.45 ms; düzeltme sonrasında 278.55 ve 283.75 ms oldu. A/B sıralı örnekler ve Node `evaluateProject`/Verilog ölçümleri raporda tutuluyor. 50/250 blok kontrolleri de raporda yer alıyor.
- Chromium CDP trace'i `renderWires()` içindeki SVG ekleme/DOM koordinat okuma sırasının layout thrashing oluşturduğunu doğruladı: 499 kabloda `Layout`/`UpdateLayoutTree` olayları 504/504'ten 6/6'ya düştü. Düzeltme koordinat okumalarını SVG yazımlarından önce topluyor. 500 blok giriş değişimi ve çıkış doğruluğu için Playwright regresyonu eklendi; süre eşiği eklenmedi.
- Ortam: NixOS Linux 7.3.0, Intel Core i5-10210U (4 çekirdek/8 iş parçacığı), Node.js v26.12.1, Chromium 156.0.8078.47 headless, 1440×1000. Bu süreler yalnız bu host/tarayıcı koşulunu temsil eder; başka cihaz/tarayıcı ve kullanıcı algısı ölçülmedi, donanımdan bağımsız performans garantisi verilmez.
- PR exact-head doğrulaması: `npm test` 32/32, Icarus `npm run test:verilog`, CSS build, Jekyll build, Playwright E2E 60/60 ve `git diff --check` başarılı. Ana dal Pages yayını ve canlı rota yanıtları merge sonrasında doğrulandı. Kalıcı CI süre eşiği yoktur; ham yöntem ve kısıtlar [`raports/project-performance-500-blocks-2026-12-02.md`](raports/project-performance-500-blocks-2026-12-02.md) içinde.
- Bu PR yalnızca `backlog.md` ve `backloglog.md` yayın takibini günceller; ürün kodu veya rapor değiştirmez.

## 2026-12-02 — TTKB kaynak konumu düzeltmesinin yayın kaydı

- PR #98, merge SHA `ef08e2932b86a3bd18b07ef447758f277f54f2f3` ile main'e alındı; exact PR head `265485392c75376c15bbe002a1b41a0e8040a8a7`. PR CI [run `46782945286`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46782945286) başarılı (deploy atlandı); ana dal Pages [run `46783152176`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46783152176), merge SHA üzerinde başarılı. Dört canlı rota HTTP 200 verdi.
- PR #98'de yalnızca `learning-study.md` içindeki TTKB atıf konumu düzeltildi: etik kurul belgesi istisnası için §2.4, basılı s. 6 ve SSS 7, s. 22. Dayanak [TTKB 2025 Kılavuzu](https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_07/19211911_arastirmauygulamaizinleribasvuruvedegerlendirmekilavuzu.pdf) içinde ilgili noktalardır. TÜBİTAK etik değerlendirmesi veya Ludus çalışmasının izin/etik sınıflandırması değiştirilmedi; karar danışman, okul ve ilgili izin merciine açık kalıyor.
- Bu takip PR'ında yalnız `backlog.md` ve `backloglog.md` değişiyor; araştırma notu ve ürün kodu değişmiyor. Yerel doğrulama: `git diff --check` ve `nix shell nixpkgs#jekyll -c jekyll build`.

## 2026-12-02 — Öğrenme çalışması izin/etik kaynak düzeltmesinin yayın kaydı

- PR #96, merge SHA `db07115898de79b7a2d3aa575986ac2e445d2110` ile main'e alındı; PR head `7873cd83e3940ef4057cae70d82bceb6ac318e67`. PR CI [run `46781040939`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46781040939) aynı exact head'de başarılı (deploy atlandı). Ana dal Pages [run `46781280417`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46781280417), merge SHA `db07115898de79b7a2d3aa575986ac2e445d2110` üzerinde build ve deploy aşamalarını başarıyla tamamladı.
- Bulguyu dar tut: TTKB 2025 Kılavuzu §2.4 (s. 6) ve SSS 7 (s. 22), danışman aracılığıyla zorunlu eğitim öğrencilerinin MEB araştırma izni başvurusunda etik kurul onay belgesinin başvuru eki olarak istenmediğini söylüyor ([resmî kılavuz](https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_07/19211911_arastirmauygulamaizinleribasvuruvedegerlendirmekilavuzu.pdf)); TTKB'nin [güncel SSS'si](https://ttkb.meb.gov.tr/www/sss.php?DIL=tr) ilgili izin yönergesinin dayanağını 26.06.2025 tarihli Bakan Oluru olarak veriyor. Bu MEB başvurusu ekiyle sınırlı bilgidir; TÜBİTAK etik izin gerekliliğini belirlemez.
- 2027 TÜBİTAK Proje Rehberi §2.3 (basılı ss. 59–63), etik iznin gerekli olup olmadığını proje sahiplerinin sorumluluğu olarak belirtiyor; tanımladığı insan davranışlarını ölçme deneylerinde destek alınan kurum etik kurulunun yazılı iznini istiyor ([resmî 2027 rehber](https://tubitak.gov.tr/sites/default/files/2026-10/2204A_proje_rehberi_2027.pdf)). Ludus öğrenme çalışmasının bu tanıma girip girmediği çözülmedi; danışman, okul ve ilgili izin merciine bırakıldı. Uygunluk veya etik izin muafiyeti sonucu çıkarılmadı.
- 2027 Çağrı §§4.2.7–4.2.8 (basılı ss. 7–8), MEB paydaşlarını hedefleyen araştırmada MEB izin belgesinin TYBS'ye yüklenmesini, veri toplama aracına katılan kişilerden imzalı gönüllü katılım formu ve hedef kitlesi 18 yaş altındaki öğrencilerse imzalı veli onamı alınmasını, izin/onamların raporda belirtilip talep halinde saklanmasını söylüyor ([resmî 2026–2027 çağrı](https://tubitak.gov.tr/sites/default/files/2026-10/2204_A_cagri_duyurusu_2026-2027.pdf)).
- PR #96 yalnız `research/measurement/learning-study.md` dosyasını değiştirdi. Bu yayın-takip PR'ında yalnız `backlog.md` ve `backloglog.md` değişiyor; ürün kodu, katılımcı ve veri toplama akışı değişmedi. Yerel doğrulama: `git diff --check` ve Nix Jekyll build.

## 2026-12-02 — 2204-A resmî materyal tazelik kontrolü

- Başlangıç ana dalı `3b4be0a6ed429a2967630e4451e9edae5d9cc0f6`; main Pages run `46775748241` aynı SHA'da build ve deploy adımlarıyla başarılı.
- TÜBİTAK'ın güncel 2026–2027 çağrı sayfası, doğrudan [çağrı PDF'si](https://tubitak.gov.tr/sites/default/files/2026-10/2204_A_cagri_duyurusu_2026-2027.pdf) ve [2027 Proje Rehberi](https://tubitak.gov.tr/sites/default/files/2026-10/2204A_proje_rehberi_2027.pdf) yeniden açıldı. Çağrı sayfasında üst TYBS kılavuz kısa bağlantısı 2025–2026 PDF'sine, alt “Kılavuzlar” bağlantısı [2026–2027 kılavuzuna](https://tubitak.gov.tr/sites/default/files/2026-09/tybs_basvuru_kilavuzu_2026-2027.pdf) gidiyor. Alt bağlantıdaki güncel kılavuz §2.3, basılı s. 3, KVKK ve Yapay Zeka kullanım beyanı adımlarını gösteriyor; canlı girişli formun tam metni doğrulanmadı.
- Ön değerlendirme ve bölge/final kriter linkleri hâlâ `2025` adlı resmî PDF'lere gidiyor. Ağırlıklar bu bağlantılardaki erişilebilir son formlara ait; 2027 için yeni kriter yayımlandığı doğrulanmadı ve ağırlıklar koşullu kaldı. Çağrı §5.2.5, önceki ön değerlendirme puanının yalnız bölge aşaması değerlendirmesine %30 etkisini belirtiyor; başka aşamalara genellenmedi.
- Çağrı §§4.2.7–4.2.8, MEB paydaşlı araştırmada izin belgesi ile gönüllü/18 yaş altı katılımcı veli onamı belgelerini ister; 2027 rehberi §2.3 insan davranışı deneylerinde yazılı bilgilendirme/onam ve etik kurul iznini açıklar. TTKB'nin güncel SSS'si 2025 yönergesini ve başvuru sistemini göstermeye devam ediyor. Ayrı sayfanın 27.03.2026 güncelleme tarihinden yeni bir hüküm okunamadı; SSS'nin kısa detay bağlantısı bu kontrolde 404 verdi. Bu durum yeni kural yokluğu varsayımı değildir.
- Araştırma notları ve ölçüt eşlemesi güncellendi; [tazelik raporu](raports/2204-official-materials-freshness-2026-12-02.md) eklendi. Başvuru/ekip uygunluğu, MEB ve etik izin sınıfı, okul onayı, örneklem, onam ve öğrenme ölçümü kararları açık kaldı; hiçbir katılımcı veya veri toplama kararı değiştirilmedi.
- Docs-only kontrol: `git diff --check` ve `nix shell nixpkgs#jekyll -c jekyll build` başarılı. Ürün testi çalıştırılmadı. Başvuru öncesi canlı TYBS beyanı ve kriter bağlantıları yeniden kontrol edilmeli; danışman/okul/izin merci soruları çözülmedi.

## 2026-12-02 — 2204-A kaynak tazelik raporunun yayın kaydı

- Resmî kaynak tazelik güncellemesi PR #91 ile merge SHA `f7c9dc52da7d4c81637d2ab5d76966d0cb5d1237` olarak yayımlandı. PR'ın son başlığı `2e7f41db2cf7699cf3c3c3363dc17d3ead2b356d`; CI run `46777439841` başarılı, deploy adımı atlandı. Ana dal Pages run `46777689996` aynı merge SHA üzerinde başarılı.
- Kaynak sonucu sınırlı: kriter formları 2025 adlarını taşıdığından 2027 kategori ağırlıkları koşullu kalıyor; çağrı §5.2.5'teki %30 yalnız bölge aşaması için. Danışman/MEB uygunluk ve izin, etik kategori ve canlı TYBS beyan alanları karara bağlanmadı. Ayrıntı ve doğrudan resmî bağlantılar `raports/2204-official-materials-freshness-2026-12-02.md` içinde.
- Bu takip kaydı dışında araştırma bulgusu veya ürün kodu değişmedi. Kontrol: `git diff --check`; Jekyll build.

## 2026-12-02 — `.bp` içe aktarma ve yerel kayıt güven sınırı incelemesi

- İncelenen kaynak tabanı `1c484b407d8fb90cfe00b8b8790c738169589585`; PR #87 sonrasında güvenlik incelemesindeki uygulama/test dosyalarının değişmediği doğrulandı. Ayrıntı [`raports/bp-import-trust-boundary-2026-12-02.md`](raports/bp-import-trust-boundary-2026-12-02.md) içinde.
- Import boyut/JSON hataları, `VL6001`/`VL6002` ve validator kodları, önceki belgenin korunması, 8 BP / 500 düğüm / 2.000 bağlantı / 500 genişletilmiş düğüm sınırları, modül (`VL4003`) ve kombinasyonel döngü (`VL1004`), yerel kayıt hata yolu ve DOM metin kullanımı incelendi. Somut açık bulunmadı; bu kapsamlı güvenlik sertifikası değildir.
- Snapshot üzerinde `npm test` 31/31 geçti. Yerel targeted Playwright koşulmadı: taze Jekyll çıktısı bulunmadı ve `bundle` komutu yoktu. Main Pages CI run `46771254576`, aynı `1c484b4` SHA'sında `npm test`, `npm run test:verilog`, `npm run test:e2e` dahil build/deploy adımlarını başarıyla tamamladı.
- Rapor ve kayıt değişikliği docs-only PR #89 ile açıldı; final PR head `487402eac0286886576df7ad5231bff98e2393e2` için CI run `46774706246` başarılı (`npm run test:e2e` dahil; deploy atlandı). PR `941594c5b5a8acf39d2693005dda6ac870e15e64` SHA'sında main'e merge edildi. Main Pages run `46775010207` aynı SHA'da build ve deploy adımlarını başarıyla tamamladı. Bu görev uygulama kodunu, kullanıcı verisini veya localStorage içeriğini değiştirmedi; inceleme kapsamlı güvenlik sertifikası değildir.

## 2026-12-02 — Başlangıç incelemesi ve metamorfik oracle yayın kayıtları

- GitHub kayıtlarıyla PR #82 merge SHA `bde694a817d4e23aaa3ba25b995a74ae3861b7c1` doğrulandı; PR CI run `46764720241` ve main Pages run `46765003006` başarılı. Oracle'ın kapsamı bir-bitlik yarım toplayıcı, dört giriş vektörü ve tek clock tick ile sınırlı.
- GitHub kayıtlarıyla PR #86 merge SHA `1c484b407d8fb90cfe00b8b8790c738169589585` doğrulandı; PR build run `46771009734` başarılı, main Pages run `46771254576` build ve deploy adımlarını tamamladı. Bu yayın beginner curriculum content review handoff raporunu ve takip kayıtlarını içeriyor.
- `backlog.md` içindeki #82 oracle ve #86 handoff maddeleri tamamlandı olarak güncellendi. Açık danışman, örneklem, izin, ölçme aracı ve öğrenme doğrulaması maddeleri değiştirilmedi.
- Yalnızca backlog ve yayın geçmişi güncellendi; uygulama, dersler ve araştırma ölçüm durumu değişmedi. `git diff --check` ve `nix shell nixpkgs#jekyll -c jekyll build` geçti; uygulama testleri bu takip güncellemesi için çalıştırılmadı.

## 2026-12-02 — Modüler proje simülasyonu ve Verilog oracle'ı

- `tests/project-verilog-oracle.mjs` içine modüler 1-bit yarım toplayıcı fixture'ı eklendi. Dört binary giriş vektöründe `evaluateProject` sonuçları beklenen `{sum, carry}` değerleriyle, Icarus ile çalıştırılan üretilmiş Verilog da aynı simülasyon sonuçlarıyla karşılaştırılıyor.
- Geçici mutant kontrolünde yalnızca üretilen Verilog'daki XOR AND'e çevrildi; oracle uyuşmazlığı yakaladı. Mutasyon geri alındı ve üretim kodu değiştirilmedi.
- İlk PR test head'i `84fb30f89e85ef1fba31773ca549647f7d8e3d3b` için CI run `46772638203` build başarılı, deploy atlandı. Yerel doğrulama: `npm test` 31/31; `nix shell nixpkgs#iverilog -c npm run test:verilog`; `npm run build:css`; `nix shell nixpkgs#jekyll -c jekyll build`; Nix Chromium ile tam Playwright E2E 59/59; `git diff --check`.
- PR #88 `10833ed25ade02f98a0deac6f2090d9d050b50db` SHA'sında main'e alındı. Final PR head `2c1746e3cdaaa527aec714e5e0dc227000a314ab` için CI run `46773074702` başarılı, deploy atlandı; main Pages run `46773305252` build ve deploy başarılı. Kapsam yalnız modüler 1-bit yarım toplayıcı fixture'ı ve dört binary vektördür; genel modül doğruluğu veya tüm Verilog davranışı hakkında iddia değildir.

## 2026-12-02 — Türkçe başlangıç yolu içerik incelemesi

- Altı başlangıç dersi ilk olarak `3112a82` tabanında; konu sırası, 0/1 ve ikilik köprü, kapı tabloları, yarım toplayıcı, bağımsız paralel yollar, clock/yazmaç/tik ve bloktan Verilog eşlemesi açısından incelendi. PR #85 `00dd660` olarak main'e girdikten sonra raporun tüm dosya/satır referansları bu güncel tabanda yeniden doğrulandı. Maddi içerik kusuru bulunmadı; ders dosyalarına dokunulmadı.
- Handoff raporu: [`raports/beginner-curriculum-content-review-2026-12-02.md`](raports/beginner-curriculum-content-review-2026-12-02.md). Süre hesabı 24 dakika temel + 20 dakika atölye + ayrı 6 dakika yerel kurulumdur; temel ve atölye tek başına 44 dakikadır. Rapor, öz kontrol E2E kaynağını ve ortaokulda anlaşılırlık, gerçek okuma süresi veya öğrenme etkisinin doğrulanmadığı sınırını kaydeder.
- PR base `00dd660`; rapor commit head'i `345f51b445cbfc05416ccc1d80cf32f106ac144b`. Rebase sonrası rapordaki tüm lesson/index/E2E satır referansları doğrulandı; `git diff --check` ve Jekyll build geçti. E2E kaynağı incelendi, yerelde test çalıştırılmadı; katılımcı/öğrenci verisi kullanılmadı. Peer review rapor/süre/öz kontrol iddialarında uyuşmazlık bulmadı ve test çalıştırmadı.
- PR #86 için rapor commit'indeki GitHub Actions run `46770268534` `build` adımı geçti (1m11s), PR `deploy` atlandı. Bu log ve backlog durumu düzeltmesi yeni PR head'idir; CI sonucu PR üzerinde izleniyor. PR açık kalacak; merge edilmeyecek.

## 2026-12-02 — Tek bitli node sırası metamorfik oracle'ı

- Başlangıç tabanı `1635976103c9d07472602c92ee47451101657f75` idi. `tests/engine.test.mjs` içine yarım toplayıcıyı ters node sırası, değiştirilmiş canvas koordinatları ve ters wire sırasıyla karşılaştıran test eklendi. Dört 1-bit A/B vektöründe tüm çıkışları karşılaştırır; her vektörde tek `tick` ile XOR toplamını yazmaçta yakalayıp Q çıkışını denetler. Üretim motoru ve UI değiştirilmedi.
- Kötü mutant kontrolü: `evaluate` içindeki topolojik sırayı tek geçişli `bp.nodes` sırasıyla değiştiren geçici mutasyon yeni testi beklenen şekilde düşürdü (`toplam/tasima` undefined). Mutasyon dosyası geri yüklendi; commit'e dahil değil.
- Doğrulama: `npm test` 31/31; Icarus `npm run test:verilog` tüm oracle grupları; Playwright playback ve manuel clock semantiği E2E'leri 2/2; Jekyll build; `git diff --check`. Mevcut E2E Play/Pause/Stop'un ilk giriş bitini ve tick sayacını koruduğunu, clocked E2E ise yazmaçların yalnız manuel tick ile güncellendiğini doğrular.
- Test ve task tracking head'i `7ba5967c652f4c6a8c7f5c8400107a169de8e6ac` için GitHub Actions run `46764032330` build job `143059828513` başarıyla tamamlandı (1m12s); PR deploy atlandı. Testin tek tick kısmı yarım toplayıcının XOR toplamını register'a yakalayıp Q çıkışında gösterir. Kapsam yalnız bu 1-bit devre ve dört binary vektördür; genel Verilog paralellik veya donanım zamanlaması iddiası değildir. PR merge edilmedi.

## 2026-12-02 — Ölçüm peer review raporunun yayını

- Rapor [PR #79](https://github.com/Nec0ti/ludus-circuitus/pull/79) ile `9f34a9a50045f136823dcee55beddcc8c6635d9a` merge SHA'sında main'e alındı. PR CI [run `46760109312`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46760109312) build başarılı; Pages deploy PR bağlamında atlandı. Main'in yetkili build/deploy [run `46760522509`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46760522509) build ve deploy adımları başarılı tamamlandı.
- Peer review yalnızca quiz taslağı ve puanlama seçeneklerinin betimleyici incelemesidir; öğrenme etkisi veya ölçme geçerliği kanıtı değildir. Quiz/test kodu ya da içeriği değişmedi; katılımcı testi ve katılımcı verisi yoktur.
- Bu kayıt değişikliğinin amacı raporun merge/yayın kanıtını iş panosuna taşımaktır. `git diff --check` başarılı; yerel uygulama testleri bu docs-only kayıt için çalıştırılmadı.

## 2026-12-02 — 2204-A çağrı ve ölçüt kaynaklarının tazelik kontrolü

- Ayrı `docs/2204-2027-freshness-audit` worktree/branch'inde kaynak düzeltmesi `9ef6826` güncel `origin/main` `b7dd795` üzerine rebase edildi; yeni kaynak commit'i `a9a8b4b` oldu. Yalnızca `research/tubitak/2027-2204-a.md` ve `research/tubitak/evaluation-alignment-2027.md` değişti.
- Resmî çağrının bağlı TYBS kılavuzu 2026–2027 sürümüne güncellendi; aynı başvuru dönemi içinde aynı/benzer projeyi başka yarışmaya sunma yasağı ve başvuru belgelerinde marka öne çıkarmama kapsamı eklendi. Ağırlıklar, sayfada hâlen bağlı 2025 adlı PDF'lere koşullu atfedildi; etik izin sınıflandırması ve canlı TYBS ÜYZ beyan alanlarının tam metni açık kaldı.
- Taban/rebase doğrulaması: iki kaynak dokümanı temiz biçimde taşındı, `git diff --check` geçti. Bu doküman işi için uygulama/test paketi çalıştırılmadı. Backlog maddesi kısmi tamamlandı olarak güncellendi; form ve canlı beyan tekrar kontrolü başvuru öncesi açık.
- Tracking kayıtları ayrı commit olarak hazırlanıyor; docs-only PR açılıp yeşil CI beklenmeden merge edilmeyecek.

## 2026-12-02 — Yazmaç fixture oracle yayını

- Fixture'a özel Icarus oracle PR #76, `aa72967a950a6a8e3a7f709b64702862050f2647` commit'iyle main'e merge edildi. Bağımsız sabit iz: `I=x, Z=0, H=0, T=1, L=1, K=1, N=0`; L, D=0 clock yüksekken, K düşükken yapılan değişimde tutmayı; T ve N yükselen kenar geçişlerini denetler.
- PR başının son yeşil doğrulaması: GitHub Actions run `46757538652`, build job `143037100572` başarılı; PR deploy adımı atlandı. Main commit'inin yetkili doğrulaması: run `46757834448`, build job `143038149243` ve deploy job `143038832430` başarılı.
- Deploy tamamlandıktan sonra `https://nec0ti.github.io/ludus-circuitus/playground/` canlı rotası HTTP 200 döndürdü; sayfa başlığı `Devre Atölyesi | Ludus Circuitus` olarak görüldü. Bu görevde kullanıcı arayüzü veya uygulama davranışı değişmedi; doğrulama yalnız indirilebilir fixture'ın belirtilen yedi adımlı iziyle sınırlıdır, genel Verilog/FPGA zamanlaması veya öğrenme etkisi iddiası taşımaz.
- Değişen dosyalar: `backlog.md`, `backloglog.md`. Bu release kaydı ayrı `docs/register-fixture-oracle-release` worktree/branch'inde hazırlanıyor; docs-only PR CI'si beklenecek, merge edilmeyecek.

## 2026-12-02 — Yazmaç fixture oracle release adayı

- `codex/register-fixture-oracle`, PR #74'ün `46d9d63` commit'ini içeren `origin/main` üzerine rebase edildi; çalışma ağacı temiz kaldı. Oracle, aynı `generateVerilog` üreticisi ve tam `assets/examples/one-bit-register.bp` fixture'ı ile Icarus'ta başlangıç X, reset 0, kenar öncesi tutma, tikte 1, D=0 iken tutma ve sonraki tikte 0'ı doğruluyor.
- Güncel tabanda kontroller: `npm test` 30/30; `nix shell nixpkgs#iverilog -c npm run test:verilog` (paralel, fixture, scalar/seeded, project ve vector oracle'ları); `npm run build:css`; `nix shell nixpkgs#jekyll -c jekyll build`; `nix shell nixpkgs#chromium -c sh -c 'PLAYWRIGHT_CHROMIUM_EXECUTABLE="$(command -v chromium)" PLAYWRIGHT_PORT=4319 npm run test:e2e'` 55/55; `git diff --check` başarılı. CSS derlemesi izlenen dosya farkı üretmedi.
- Aday değişikliği yalnızca yeni fixture oracle testi, `test:verilog` komut bağlantısı ve kalite/backlog kayıtlarından oluşuyor; uygulama davranışına dokunulmadı. PR açıldı; CI `build` ve night_release canlı Pages doğrulaması bekleniyor. Merge edilmedi. CI başarısız olursa teşhis edilip PR güncellenecek.

## 2026-12-02 — PR #75 tabanında tekrar doğrulama

- #74 canlı yayın kaydının PR #75 ile `1e2d076` olarak main'e girmesinden sonra oracle dalı bu tam commit üzerine rebase edildi; #75'in backlog ve backloglog değişiklikleri korundu.
- Taban `1e2d076` üzerinde tam kapılar yeniden geçti: `npm test` 30/30; Icarus `npm run test:verilog` içindeki tüm beş oracle grubu (fixture oracle'ı dahil); CSS build; Jekyll build; Chromium E2E 55/55; `git diff --check`. CSS build izlenen dosyada fark üretmedi.
- PR #75 sonrası bu teyit, daha önceki PR #74 tabanındaki doğrulamayı günceller. Uygulama davranışı değişmedi; ayrı oracle PR'ı açıldıktan sonra yeşil `build` CI bekleniyor; merge edilmeyecek.
- PR #76: head `359ec3a748bb77814c385fa78512fa066a079f32`; GitHub Actions run `46755529540`, `build` job `143029905069` başarılı (1m10s), PR `deploy` job `143030661627` atlandı. Night-release/Pages doğrulaması bu PR merge olduktan sonra oluşur; merge edilmedi.

## 2026-12-02 — Fixture oracle'ında bağımsız beklenen iz

- İncelemede önceki oracle'ın beklenen değerleri aynı engine'den hesapladığı ve clock yüksek fazındaki tutmayı sınamadığı saptandı. `tests/register-fixture-oracle.mjs` artık bağımsız sabit `I=x, Z=0, H=0, T=1, L=1, K=1, N=0` izini denetler; `L`, D=0 iken clock yüksekken tutmayı, `K` clock düşükken tutmayı gösterir. Verilog tam `.bp` fixture'ıyla `generateVerilog` üzerinden üretiliyor.
- `research/quality/benchmark-gates.md`, backlog ve bu kayıt iddiayı yalnız bu fixture/izle sınırlar. Önceki CI run'ları `46755877425`, `46756498303` ve eski head'ler için tarihsel kayıttır.
- Son değişiklikte tam yerel kapılar geçti: `npm test` 30/30; Icarus `npm run test:verilog` bütün grupları (fixture izi `I=x Z=0 H=0 T=1 L=1 K=1 N=0`); CSS build; Jekyll build; Chromium E2E 55/55; `git diff --check`. CSS çıktısı değişmedi. Yeni head CI'si push sonrası beklenecek; PR merge edilmeyecek.
- `784deba` için GitHub Actions run `46757202932`, build job `143036048938` geçti (1m7s); CI Icarus, Jekyll ve 55 E2E dahil tüm adımları tamamladı. PR deploy job `143036790785` PR etkinliğinde atlandı. PR #76 açık ve merge edilmedi.

## 2026-12-02 — Saat/yazmaç ders fixture'ı Icarus oracle'ı

- `tests/register-fixture-oracle.mjs` tam `assets/examples/one-bit-register.bp` dosyasını okur, `generateVerilog` çıktısını geçici dizinde Icarus ile derleyip çalıştırır; beklenen altı Q değeri `createState/evaluate/reset/tick` üzerinden türetilir. Başlangıç X, reset 0, D=1 iken kenar öncesi tutma, ilk tikte 1, D=0 iken tutma ve sonraki tikte 0 denetlenir. `iverilog`/`vvp` yoksa oracle anlaşılır hata ile durur.
- `npm run test:verilog` içine fixture oracle'ı eklendi; `research/quality/benchmark-gates.md` ve bu iş panosu tam öğretim artefaktının kontrol edildiğini ve kanıt sınırını kaydeder. Genel çok-bit register oracle'ı tekrarlanmadı; uygulama arayüzü veya fixture değiştirilmedi.
- İstenen bağımsız worktree başlangıç `4c4e69a` üzerinden açıldı; upstream görev sırasında `026d802`'ye ilerledi ve üç commit bu son `origin/main` üzerine rebase edildi. Rebase sonrası `npm test` 30/30; odaklı fixture oracle'ı ve `npm run test:verilog` (paralel, fixture, scalar/seeded, project, vector) başarılı; `npm run build:css`, Jekyll build ve port 4319'da Nix Chromium Playwright 50/50 geçti. `git diff --check` başarılı; CSS build izlenen CSS dosyasını değiştirmedi.
- Öğrenci/katılımcı verisi yoktur. Oracle örnek fixture'ın motor/üretilen-Verilog tutarlılığını kapsar; genel Verilog/FPGA zamanlaması veya öğrenme etkisi iddiası oluşturmaz.

## 2026-12-01 — Paralel yollar Verilog örnek oracle'ı

- Başlangıç dalı night/parallel-dependency-oracle, base 2a64ffb. Kaynak örneğin testlerde derlenmediği fark edildi; shared-input/sonraki bağımlılık iddiası doğrudan fixture ile doğrulanmıyordu.
- tests/parallel-paths-oracle.mjs kaynak Verilog dosyasını geçici dizinde derleyip çalıştırıyor; sekiz A/B/C ikili birleşiminde AND/OR bağımsız kollarını ve bunların XOR birleşik çıkışını kontrol ediyor. npm run test:verilog yeni oracle'ı diğer Icarus testlerine ekliyor.
- research/quality/benchmark-gates.md, research/examples/README.md ve research/tubitak/evidence-map.md test kapsamı ve iddia sınırını güncelledi; önceki kanıt haritasındaki iki girişli XOR/AND örneği yanlış tanımlaması düzeltilerek gerçek 3 girişli AND/OR→XOR örneğine göre yazıldı.
- Doğrulama: ajanın npm test 29/29; npm run test:verilog doğrudan fixture, scalar/seeded/project/vector oracle'ları geçti; git diff --check geçti. Uygulama arayüzü değişmedi, eğitim etkisi ölçülmedi.
- Ana dala entegrasyon için ayrı release worktree'sinde 852e420 main birleştirildi; fixture/test içeriği değiştirilmedi, özgün iki commit korundu.
- PR/CI sonucu bekleniyor. Öğrenci verisi, FPGA zamanlaması veya bütün Verilog diline yönelik iddia yok.

## 2026-12-01 — Landing ve docs görsel kalite kapısı

- 1440×900, 768×1024 ve 390×844 boyutlarında ana sayfa, docs ana sayfası ve `Paralel yollar` dersinin gerçek Chromium ekran görüntüleri incelendi. Ekran görüntüleri ve ölçümler `/tmp/ludus-visual-evidence/` altında saklandı.
- Tek anlamlı kullanılabilirlik kusuru 390×844 docs ekranlarında bulundu: tüm navigasyon grupları açık kalıyor, menü yaklaşık 498 px yüksekliğe ulaşıyor ve `h1` y=619 px'de başlıyordu. Küçük ekranda varsayılan kapalı “Öğrenme yolu” açıklaması eklendi; etkin sayfa adı görünür ve kullanıcı isterse menüyü açabiliyor. Ders başlığı y=242 px'ye taşındı. Masaüstü ve tablet düzeni korundu.
- Kontroller: `npm run build:css`; Jekyll build; `npm test` 29/29; tam E2E 47/47; dokuz ekranın hepsinde `scrollWidth == viewport width`; `git diff --check` başarılı. Masaüstü/tablet docs h1 y=157 px, mobil docs h1 y=242 px.
- Değişiklikler ayrı `review/landing-docs-visual-2026-12-01` worktree dalında hazırlandı; push yapılmadı. Diğer ekranlarda yüksek etkili hizalama, kırpılma, okuma süresi ya da öğrenme akışı kusuru görülmedi.
- PR #66 (`ddf9dc1`) sonrasında dal güncel `origin/main` üzerine rebase edildi; saat dersi, parallel oracle ve görsel kayıtlar korundu. Güncel tabanda CSS build, Jekyll, `npm test` 30/30, Icarus `npm run test:verilog`, tam E2E 49/49 ve `git diff --check` geçti. Dokuz ekran yeniden alınıp incelendi; 390×844 docs h1 y=242 px ve tüm viewportlarda yatay taşma yok. Güncel ekran kayıtları `/tmp/ludus-visual-evidence/` içinde.

## 2026-12-01 — Devre Atölyesi geri al/yinele

- `playground/index.html` içine erişilebilir Geri al/Yinele kontrolleri eklendi. `assets/js/playground.mjs` blueprint belge dizisinin 80 adımlık geçmişini tutuyor; düzenleme, kablo, blok konumu, içe aktarma, yeniden adlandırma ve dosya yaşam döngüsü değişikliklerinde mevcut `persist()` sınırında durum yakalıyor. Undo/redo mevcut belge durumunu yeniden çizer ve localStorage kaydını günceller. Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z ve Ctrl/Cmd+Y destekleniyor; yazı alanlarında yerel metin düzenleme kısayollarına dokunulmuyor.
- `tests/e2e/playground.spec.mjs` içinde yanlış kabloyu geri alma, yineleme, yeni değişiklikte redo dalının temizlenmesi ve yenileme ardından düzenlenmiş dosya/kablonun kalması için E2E senaryosu eklendi.
- Mobil incelemede, yeni geçmiş kontrolleri dar ekranda üst çubuğu ikinci satıra sardığında sabit 52 px flex basis'in araç çubuklarını üst üste bindirdiği bulundu; `flex: 0 0 auto` ile gerçek yüksekliğe göre düzenlendi ve küçük ekranda geçmiş etiketleri ikon görünümüne alındı. Hata, eklenen kontrollerin oluşturduğu gerçek bir yerleşim regresyonuydu; temiz `origin/main` üzerinde aynı test geçti.
- Kontroller: `npm test` 29/29; `npm run build:css`; `nix shell nixpkgs#jekyll -c jekyll build --destination _site`; geri al/yinele odaklı E2E 1/1; mobil dışa aktarma odaklı E2E düzeltme sonrası geçti; tam Playwright E2E 46/46; `git diff --check` başarılı.
- Başlangıç SHA `a17d23e5fb320ad1c043d8157ab87e9638760618`; `feat/workbench-undo-redo` worktree dalında çalışıldı. Push/merge yapılmadı.
- Yayın çapraz kontrolü için ayrı release worktree'si oluşturuldu; aday 852e420 güncel main üzerine birleştirildi. Yazarın worktree'sine dokunulmadı, üç aday commit'i içerikte korundu.
- Güncel tabanda npm test 29/29; nix shell nixpkgs#iverilog -c npm run test:verilog scalar, hiyerarşik ve 1/2/7/31/32 bit oracle'larını geçti; npm run build:css; nix shell nixpkgs#jekyll -c jekyll build; Nix Chromium ile full E2E 46/46 ve git diff --check başarılı.
- CSS derlemesi tekrarda aynı SHA-256 çıktısını verdi; mevcut derlenmiş CSS'ye yalnızca Tailwind .flex{display:flex} yardımcı kuralını ekledi. Üretilmiş site.css farkı PR'a eşlik ediyor.
- PR henüz açılmadı; sonraki adım bağımsız PR/yeşil CI, ardından Pages yayını ve canlı atölye doğrulaması. Katılımcı verisi veya öğrenme etkisi iddiası yok.
## 2026-11-22 — Çalışma alanının kurulması

- `AGENTS.md`, `const.md`, `backlog.md`, `backloglog.md`, `notes.md`, `README.md` ve `raports/.gitkeep` oluşturuldu.
- Blok tabanlı Verilog öğrenme fikri, ilk sürüm önerisi ve açık sorular `notes.md` içine alındı.
- Başlangıçta Git metadata'sı yoktu ve `gh` kimlik doğrulaması geçersizdi.

### GitHub ve Playwright denemeleri

- GitHub bağlantısının depo okuma/yazma araçları yeni depo oluşturamıyordu; ilk denemede `Nec0ti/ludus-circuitus` bulunamadı.
- İlk Playwright Chromium denemeleri Nix kütüphaneleri ve süreç yalıtımı kısıtları nedeniyle açılamadı.
- Daha sonra `gh auth status` geçerli hesaba döndü. `npx --yes playwright@1.56.1 --version` 1.56.1 verdi. Yeni Chromium arşivi indi, ancak çıkartma alt süreci ilerlemediği için durduruldu.
- Playwright 1.56.1, mevcut Chromium headless-shell 1255 ve onaylanmış `chromiumSandbox: false` ayarıyla çalıştırıldı; GitHub giriş sayfasına ulaştı.
- Yerel Git `main` dalında başlatıldı. İlk commit `df98ea45699295f03412b815ba0bca4dfb5bbfc8` ile özel `https://github.com/Nec0ti/ludus-circuitus` deposu oluşturulup push edildi.
- GitHub deposunun özel olduğu ve varsayılan dalın `main` olduğu; uzak `main` SHA'sinin yerel HEAD ile eşleştiği doğrulandı.

## 2026-11-22 — Ürün ve arayüz dump'ının kaydı

- Site üç ana bölüm olarak kaydedildi: tanıtım, dokümantasyon ve Devre Atölyesi. Yayın kararı GitHub Pages + Jekyll; sunucu tarafı bileşen gerekmiyor.
- Necati'nin ek yönlendirmesiyle tüm kullanıcıya dönük ürün yazılarının ve dokümantasyonun Türkçe olması kalıcı kurala eklendi.
- Tanıtım içeriği, dört dokümantasyon başlığı, çok panelli blueprint editörü, `.bp` modülleri, değişkenler, gerçek zamanlı devre/Verilog çıktısı ve az sayıda blok hedefi `notes.md` içine düzenlendi.
- Playwright ile Hamartia sayfası incelendi. Verilen `necoti` URL'sinde `o` harfi vardı ve 404 verdi; doğru kullanıcı adı `nec0ti` (sıfır), doğru sayfa `https://nec0ti.github.io/hamartia/`. Hamartia yardım sayfasının üst gezinme + sol konu ağacı + ana içerik + sağ sayfa içi başlık düzeni not edildi.
- Unity User Manual dokümantasyon gezinmesi için ikinci referans olarak eklendi.
- Saat/tik kontrollerinin sıralı mantığı kesinleştirmediği; mantık sinyali ile fiziksel akımın farklı kapsamlar olduğu açık soru olarak işaretlendi.
- `AGENTS.md`, `const.md`, `README.md`, `notes.md`, `backlog.md` ve bu günlük Türkçeleştirildi/güncellendi.
- Doğrulama: `git fetch origin` temiz `main` üzerinde yeni upstream commit göstermedi. Dokümantasyon değişiklikleri için benchmark çalıştırılmadı; kod uygulanmadı.
- Kalan işler yeni `backlog.md` içinde sıralandı.

## 2026-11-22–23 — Ürün dump'ı dosyalara işlendi

- `const.md` içine üç bölümlü Jekyll/GitHub Pages sitesi, Türkçe içerik kuralı, blueprint modülleri, editör bölgeleri, doğruluk ilkeleri ve test/benchmark/PR akışı işlendi.
- `notes.md` içine tanıtım sayfasının mesajları, dört Türkçe dokümantasyon konusu, Devre Atölyesi düzeni, `.bp` dosyaları, değişken paneli, görsel referanslar ve çözülmemiş zaman/sinyal soruları eklendi.
- `AGENTS.md`, `README.md`, `backlog.md` ve görev günlüğü Türkçeleştirildi. Yeni işler ve benchmark taslağı backlog'a eklendi.
- Hamartia adresini düzeltip Playwright ile doğru sayfayı açtım: `https://nec0ti.github.io/hamartia/`. Sayfada üst gezinme, sol konu listesi, orta içerik ve sağ sayfa içi gezinme; koyu tema ve mavi vurgu kullanılıyor. Verilen `necoti` adresi 404 veriyor.
- Unity User Manual sayfası açılarak konu hiyerarşisi/gezinme örneği olarak kaydedildi.
- Kontrol: `git fetch origin` öncesinde yerel çalışma ağacı temizdi; fetch sonrası `main` ile `origin/main` arasında gelen commit yoktu. Kod değişmediği için uygulama benchmarkı çalıştırılmadı.
- Açık teknik ve araştırma kararları `backlog.md` içinde sıralandı.
- 2026-11-23 açıklaması: Necati, iç geliştirme notlarının İngilizce olabileceğini; ana uygulama ve istemcinin gördüğü bütün yazıların Türkçe olması gerektiğini netleştirdi. Kural `const.md` ve `notes.md` içinde bu ayrımla güncellendi.

## 2026-11-23 — Sıralı mantık ve FPGA paralelliği kararları

- Necati sıralı mantığın kesinlikle kapsamda olduğunu, FPGA'ların paralel donanım yaklaşımının özellikle anlatılması gerektiğini ve görselleştirmenin akım değil mantıksal sinyal animasyonu kullanacağını netleştirdi.
- `const.md` ve `notes.md` bu kararları; bağımsız yolların eşzamanlılığı, register'ların clock kenarındaki durumu ve veri bağımlılıklarının etkisini doğru anlatacak şekilde kaydetti. `AGENTS.md` proje özetini buna göre güncelledi.
- Benchmark taslağına register clock izleri ve paralel/bağımlı yol davranışı eklendi. Eski açık sorular kapatıldı; saat adımı, reset/başlangıç semantiği ve `X` görünümü gibi henüz kararlaştırılmamış ayrıntılar açık bırakıldı.
- Doğrulama: `git diff --check` ve değişiklik kapsamı incelendi; bu dokümantasyon görevinde uygulama testi/benchmarkı gerekmiyor.
- Kalan: Kullanıcıdan hedef öğrenci/araştırma ölçütü, en küçük blok ve ilk sürüm donanım kapsamı ile temel simülasyon/dosya davranışı tercihlerini al.

## 2026-11-23 — TÜBİTAK araştırması, öğrenen hedefi ve beceri kurulumu

- Necati, lise kategorisinde iki öğrenciyle 2204-A'ya katılım hedefini; ürünü ortaokul başlangıç seviyesine kadar anlaşılır kılmayı, öğrenme kazanımını quiz/test ile ölçmeyi ve MVP'yi yalnız web tarayıcısında tutmayı netleştirdi. FPGA kartına yükleme ve masaüstü uygulaması MVP dışında. Tek tik bir yükselen clock kenarı; duraklat/durdur durumu korur; reset ayrı; başlangıç `X` görünür; `.bp` yerelde saklanır ve içe/dışa aktarılır.
- Resmî 2026–2027 çağrısı ve 2027 rehberi incelendi. İki öğrencilik ekip sınır içinde; öğrenci uygunluğu/yaş, proje tamamlanmışlığı, son başvuru tarihi 4 Ocak 2027 17.30, Yazılım + E-Öğrenme olası eşleşmesi, MEB izni/veli onamı ve 20 sayfalık rapor sınırı `research/tubitak/2027-2204-a.md` içinde kaynak ve bölüm sayfalarıyla kaydedildi. 2025 MEB yönergesi ayrıca doğrulandı: tek ildeki başvuru için 15 güne kadar değerlendirme süresi, 2–6 ilde 60 güne kadar; 90 gün önceden başvuru şartı kaldırılmış. Altı haftalık takvim hâlâ sıkışık ancak tek il için 90 günlük engel yok.
- Özgünlük taramasında doğrudan yakın araç CircuitVerse bulundu: resmi dokümanları browser editor/simülasyon, sequential elemanlar, hiyerarşik alt-devreler, birden çok tab, yerel kayıt, decimal converter ve deneysel Verilog export'u belgeliyor. VPLAS da temel Verilog için web tabanlı öğretim aracı. Bu nedenle yalnızca bu özellikleri birleştirmek “ilk/benzersiz” katkı olarak sunulmayacak; aynı görevlerle karşılaştırma ve daha dar ölçülebilir öğrenme farkı backlog'a eklendi.
- `research/references/` içinde Unreal Blueprint, Unity Docs, IEEE/Accellera, HDLBits, Intel FPGA ve hakemli eğitim araştırmaları etiketlendi. Üç özgün Verilog örneği; bağımsız paralel yollar, clock'lu register ve onluk sayaç için eklendi.
- Kullanıcının verdiği DaisyUI becerisi ve ek olarak Anthropic `frontend-design` becerisi proje kapsamında kuruldu. DaisyUI 5'in Tailwind CSS 4 gereksinimi not edildi; CSS/Node bağımlılığı eklenmedi. Beceri dosyaları yerel tooling olarak `.gitignore`'da hariç tutuldu.
- `AGENTS.md`, `const.md`, `notes.md`, `README.md`, backlog ve bu günlük güncellendi; `research/` indeksi çalışma girişine eklendi.
- Doğrulama: `git diff --check`, link/path ve eski karar metni araması yapıldı. Uygulama kodu değişmediği için benchmark/test çalıştırılmadı.
- Kalan: quiz'in tam kazanımı/soru tasarımı, danışman/iki üyenin uygunluğu, insan katılımcı izin takvimi ve MVP'nin çağrı son tarihine yetişme kararı ekip/danışmanla netleştirilecek. Ön değerlendirme linki 2025 dosyasına gittiğinden 2027 başvurusu öncesi tekrar doğrulanmalı.

## 2026-11-23 — Öğrenme ölçümü, MEB/KVKK ve POST araştırması

- Necati, quiz ve Playground süresinden TÜBİTAK için öğrenme katkısı göstermeyi; ad-soyad, yaş, eğitim düzeyi/sınıf, 100 üzerinden puan ve süreyi kendi sunucusunda saklama fikrini; Konya/Adil Karaağaç MTAL ekibini; danışmanın henüz belli olmadığını ve yaklaşık altı haftalık hedefi paylaştı. Bu mesaj veri toplama/API uygulama onayı değildir.
- TÜBİTAK 2027 sayfasındaki ön değerlendirme linki hâlâ 2025 formuna gidiyor: problem/araştırma sorusu %20, yöntem %20, yaratıcılık/etki %30, sonuç/tartışma %30 görünüyor. 2027 kriterlerinin aynı kalacağı doğrulanmış değil. Yazılım rehberi ürün yanında alan yazını, yöntem, veri analizi, karşılaştırma ve tekrarlanabilir bilimsel bulgu istiyor.
- Ölçüm için dar hipotez taslağı çıkarıldı: blok↔Verilog eşlemesi ve paralel mantıksal sinyal izini kullanmanın, başlangıç öğrencilerinin basit Verilog devrelerinde bağımsız yol/çıktı tahmin başarısına eşdeğer anlatıma göre etkisi. Ön-son eşdeğer quiz ve mümkünse eşit süreli karşılaştırma grubu önerildi. Tek grupta artış Ludus'a nedensel etki atfetmeye yetmez; Playground süresi yalnız ikincil ölçüttür.
- Kritik MEB kuralı doğrulandı: MEB'in 2204-A öğrenci başvurusu için danışmanlı başvuru ve danışman imzalı taahhüt gerekir; proje bilgisi, gönüllü katılım/bilgilendirme, veri toplama aracı ve öğrenci örnekleminde veli onamı yüklenir. Bu özel zorunlu eğitim öğrencisi yolunda etik kurul belgesi istenmez. İmzalı katılım/onam formlarında isim bulunabilir, fakat veri toplama aracında katılımcı adı-soyadı/kişisel bilgi istenmemelidir. Olası ön-son eşleştirme için random kod ve ayrık onam dosyası araştırılmalı.
- TTKB canlı SSS tek il başvurusunu 15 güne kadar değerlendiriyor; okulun seçimi/özel bilgi alanının deneysel araç uygulamasıyla anket/ölçek/görüşme ayrımına göre değişebileceği not edildi. Örneklem okulu henüz belirsiz; Adil Karaağaç MTAL'in ekip okulu mu katılımcı okulu mu olduğu sorulmalı. İzin çıkmadan pilot veya veri toplama yok.
- KVKK'nın 2026/347 ilke kararı aydınlatma ve açık rıza metinlerini ayrı tutmayı vurguluyor. Veri sorumlusu, hukuki sebep, iletişim, aktarım alıcıları, retention/imha süresi ve sunucu/yedek akışı netleşmediğinden nihai KVKK formu yazılmadı; yalnızca form hazırlama girdileri ve veri minimizasyonu planı kaydedildi. KVKK çocuk broşüründeki minimizasyon, yaşa uygun aydınlatma ve güçlendirilmiş güvenlik noktaları eklendi.
- GitHub Pages statik frontend'ten API'ye POST atılabilir, fakat Pages backend çalıştırmaz. `localhost` katılımcının kendi cihazıdır; ev sunucusu internetten HTTPS ile erişilebilir kılınmalı. CORS/preflight, private-network permission, third-party tunnel, endpoint abuse ve veri güvenliği not edildi. Endpoint/veri tabanı kurulmadı, katılımcı verisi toplanmadı.
- Yeni araştırma belgeleri: `research/measurement/learning-study.md`, `research/privacy/data-collection-plan.md`, `research/architecture/github-pages-post.md`; research indeksi, `notes.md` ve `backlog.md` güncellendi.
- Doğrulama: TÜBİTAK çağrı sayfası/kriter PDF'si, 2027 rehberi, TTKB 2025 kılavuzu ve canlı SSS, KVKK ilke kararı/çocuk broşürü/güvenlik rehberi, GitHub Pages ve MDN/Chrome kaynakları okundu. `git diff --check` yapılacak; uygulama veya canlı veri benchmarkı çalıştırılmadı.
- Kalan: danışman; tam araştırma örneklemi/okul/yaş-sınıf; ölçülecek tek kazanım ve kontrol metodu; veri sorumlusu ve hukuki dayanak; gerekli alan/ eşleştirme kodu; ham veriyi görebilecek kişiler, API/host/tunnel ve silme tarihi. Bunlar gelmeden KVKK son metni ve API uygulanamaz.

## 2026-11-23 — Örneklem ve kazanım taslağının güncellenmesi

- Necati, birden çok öğrenme kazanımı ölçmenin değerini sordu; örneklemin Adil Karaağaç MTAL'den lise öğrencileri olacağını ve kendi okulunda gönüllü çağrısının evden katılıma göre daha gerçekçi göründüğünü netleştirdi. Danışman öğretmeni gelecek hafta belirlemeyi planlıyor; isim-soyad veri formundan çıkarılmasını kabul etti, yaş alanının yararını sordu.
- Ölçüm önerisi güncellendi: bir birincil sonuç (paralel bağımsız mantık yollarını ve çıktılarını tahmin), iki ikincil sonuç (blok↔Verilog eşleme/okuma, clock kenarı/register durumu). Puanlama alt boyutları ayrı raporlansın; ikincil analizler örneklem küçükse keşfedici kalsın.
- Örneklemin lise olması araştırma bulgularının lise başlangıç öğrencilerine genellenebileceği, ortaokul etkisini kanıtlamayacağı sınırıyla yazıldı. Tam yaş yerine ön-test başlangıç bilgisini ve gerekiyorsa onaylı kaba sınıf bandını kullanma önerisi kaydedildi.
- Gönüllüler için okul içi, tarafsız davet; MEB izninden sonra uygulama; 18 yaş altı katılımcıda veli onamı ve öğrencinin özgür katılımı önerildi. Mümkünse aynı sınıf düzeyi/benzer başlangıç koşulunda gönüllüleri Ludus ve eşdeğer süreli metin/şema koşuluna rastgele ayırma; sayı yetmezse pilotu nedensel iddia olmadan raporlama önerisi eklendi.
- `research/measurement/learning-study.md`, `research/privacy/data-collection-plan.md`, `notes.md` ve `backlog.md` güncellendi. Danışman, örneklem sınıfları/sayısı, okul onayı, karşılaştırma koşulu, yaş/sınıf alt grup gerekçesi ve veri sorumlusu hâlâ açık.
- Doğrulama: yalnızca araştırma notları gözden geçirildi; uygulama, MEB başvurusu, okul izni, KVKK formu veya veri toplama başlatılmadı. Doküman değişikliklerinde `git diff --check` yapılacak.

## 2026-11-23 — Jekyll sitesi ve ilk playground prototipi

- `index.html` ile Türkçe tanıtım; `docs/` altında Başlangıç, Kullanım, Bloklar, Yerel kullanım ve kurulum; `playground/` altında responsive çok panelli yarım toplayıcı prototipi oluşturuldu. DaisyUI/Tailwind tema ve derlenmiş statik CSS eklendi; `README.md` mevcut durumla uyumlandı.
- Devre Atölyesi'nde A/B girişleri, toplam XOR, taşıma AND, devre yolları, blueprint değişken değerleri ve statik Verilog örneği birlikte gösteriliyor. Dört giriş vektörü, Oynat/Duraklat/Başa al ve hız seçimi çalışıyor. Blok sürükleme, gerçek kod üretimi, sıralı mantık, kayıt ve quiz kapsamda henüz yok; API veya kullanıcı verisi de yok.
- GitHub Pages Jekyll build/deploy workflow'u eklendi. `package.json`/`package-lock.json`, `.gitignore`, `_config.yml`, `Gemfile`, `.github/workflows/pages.yml`, `assets/`, `_layouts/`, `_includes/`, `docs/`, `playground/`, `README.md`, `notes.md`, `backlog.md` ve bu günlük değişti.
- Doğrulama: `npm ci` başarılı (audit: 0 açık vulnerability); `npm run build:css`, Nix Jekyll 4.4.1 `jekyll build`, `node --check assets/js/playground.js` ve `git diff --check` başarılı. Playwright 1.56.1 + Nix Chromium ile 7 route ve iç link, dört doğruluk vektörü, oynatma/hız/duraklat/reset, live-region durumu ve 320/390/768/1440 px taşma kontrolleri geçti; tarayıcı runtime hatası yok. Tasarım incelemesi sonrası landing şemasındaki sinyal gibi görünen animasyon kaldırıldı ve kapı/giriş etiketleri açıklandı.
- Yerel `bundle install` denemesi, Nix Ruby ortamında OpenSSL gem derleme başlıkları bulunmadığından tamamlanmadı; Jekyll build Nix paketli Jekyll komutuyla ayrıca başarıyla doğrulandı. GitHub Actions uzak build henüz çalıştırılmadı. npm `@parcel/watcher` install script'i onaylanmadı uyarısı verdi; mevcut CSS build/watch komutları CSS'i üretti.
- Yerel CSS izleyicisinin standart `--watch` seçeneği stdin kapalı olduğunda sona erdiği görüldü; script `--watch=always` olarak düzeltildi ve açık süreçte dosya değişikliğine yeniden derleme yaptığı doğrulandı.
- Kalan: PR workflow'unu uzak CI'da doğrula; Pages ayarını ve yayının görünürlüğünü kontrol et. Danışman, karşılaştırma grubu, quiz tasarımı, MEB/KVKK izinleri bu frontend görevinden ayrı açık işlerdir.
- PR'daki ilk GitHub Actions build'i, depo Pages ayarı etkin olmadığı için `configure-pages` adımında başarısız oldu. GitHub kaynakları, özel repo kullanılsa bile Pages'in plan koşuluna göre halka açık olabileceğini doğruladı. PR build'i artık Pages ayarından bağımsız çalışıyor; deploy yalnızca Settings/Pages etkinleştirilip `PAGES_ENABLED=true` ayarlanırsa koşacak. Yayın görünürlüğü kararı verilmediği için bu ayar açılmadı.
- PR #1'in sonraki uzak GitHub Actions build'i geçti; deploy gate nedeniyle yayın adımı beklendiği gibi atlandı.
- PR birleşince `main` üzerindeki Jekyll build ve Pages artifact yüklemesi geçti; deploy kapalı kaldı. Node 20 uyarısı sonrası action'lar resmi güncel Node 24 sürümlerine yükseltildi (`checkout@v7`, `setup-node@v7`, `upload-pages-artifact@v5`, `configure-pages@v6`, `deploy-pages@v5`); son action sürümleriyle uzak CI build'i de geçti ve Node 20 uyarısı kalmadı.
# 2026-11-23 — Ölçüm kararları ve açık repo hazırlığı

- Necati'nin onayladığı karşılaştırma yaklaşımı kaydedildi: yeterli gönüllü varsa eşit süreli Ludus/statik anlatım koşullarına rastgele atama; örneklem küçükse nedensel iddiasız tek grup ön-test/Ludus/son-test pilotu. Quiz'de ad-soyad yok; kaba sınıf/eğitim bandı yalnız gerekçelendirilip izin aracında onaylanırsa.
- Değişenler: `notes.md`, `research/measurement/learning-study.md`, `research/privacy/data-collection-plan.md`, `backlog.md`, `.github/workflows/pages.yml`.
- Hazırlık doğrulaması: `git diff --check` geçti; gitleaks 8.30.1 mevcut dosyalar ve tüm yerel Git geçmişinde bulgu döndürmedi. İlk merge commit'inde kişisel yazar metadatası bulunduğu için public depoda görünür; geçmiş yeniden yazılmadı. Araştırma kararları `e92e0a7` ile gönderildi. Repo public yapıldı ve Pages workflow ayarı etkinleştirildi.
- İlk Pages build'i geçti, ancak değişken workflow başlatıldıktan sonra ayarlandığı için deploy işi atlandı; `workflow_dispatch` deploy desteği eklendi. Kalan: bu workflow değişikliğini doğrula ve yayın URL'sini kontrol et. MVP uygulama hedefi açıldı.

## 2026-11-23 — Tam ekran Devre Atölyesi ilk çalışan dilimi

- `playground/` site nav/footer'ından ayrıldı; `_layouts/workbench.html` tam ekran çalışma alanı sağlıyor. Koyu teknik panel düzeni, canlı ızgaralı blueprint tuvali, araçlık, dosya tabları, değişken şeridi, sinyal görünümü ve canlı Verilog paneli eklendi.
- `assets/js/playground.mjs` blok ekleme, 20-birim ızgara sürükleme, port bağlama, giriş değiştirme, kombinasyonel/playclock akışı, duraklat/durdur/reset, localStorage, `.bp` JSON içe/dışa aktarım, kopyalama ve her blok için yeni sekmede hedef docs yardımı sağlıyor. API veya katılımcı verisi yok.
- `assets/js/engine.mjs` dört-durumlu simülasyon ve codegen için doğrulayıcı, 0/1/X kapı mantığı, comb-cycle reddi, yükselen kenarda eşzamanlı yazmaç ve async resetli Verilog üretimi içeriyor. `tests/` altında Node testleri, Icarus oracle ve Playwright uçtan uca akışları eklendi. README ve mevcut kullanım/blok/kurulum dokümanları güncellendi; test dosyaları Pages yayınının dışında bırakıldı.
- Doğrulama: temiz `npm ci` (0 npm vulnerability); `npm test` 6/6; Icarus 4 binary + 4 X yarım-toplayıcı vektörü ve yazmaç reset/tik izi; CSS derlemesi; Jekyll build; `npm run test:e2e` 7/7 (desktop tam yükseklik, 320/390/768/1440 taşma, port kablolama, localStorage, import/export, clock, drag, yardım tooltip/hedef); `actionlint`, `git diff --check` geçti.
- Görsel benchmark ilk turda 320 px'de tooltip'in layout genişliğini taşırdığını yakaladı. Tooltip viewport'a sabitlenip JS ile sınır içinde konumlandırıldı; aynı test turu temiz geçti. Yerel Playwright Chromium için Nix binary kullanıldı çünkü dağıtılan Playwright chromium NixOS'ta `libglib` olmadan açılamıyordu.
- Açık: alt `.bp` belgelerini modül instance olarak çağırma/bileştirme yok; quiz yok; docs henüz içindekiler/süreli modüler eğitim portalı değil; landing ve genel palet araştırma/redesign bekliyor. Bu nedenle henüz MVP değil.

## 2026-11-23 — Saf simülasyon ve Verilog motoru

- `assets/js/engine.mjs` eklendi. Tek bir blueprint JSON'u doğrulanıp 1-bit 0/1/X değerlendirmesi, kombinasyonel döngü reddi, açık reset, yükselen kenarda eşzamanlı register güncellemesi ve Verilog çıktısı üretebiliyor. İlk sabit yarım toplayıcı bu motorun JSON fixture'ı oldu.
- `tests/engine.test.mjs` ve `npm test` eklendi; yarım toplayıcı dört giriş birleşimi, AND/OR/XOR/NOT dört-durum doğruluk tabloları, geçersiz bağlantılar, iki register'ın aynı eski durumdan güncellenmesi ve HDL çıktısı doğrulanıyor.
- Doğrulama: `npm test` 5/5 geçti; `node --check assets/js/engine.mjs` ve `git diff --check` geçti. İlk test koşusunda döngü fixture'ında çoklu sürücüyle erken reddetme ve yalnız register içeren devreye gereksiz giriş şartı yakalandı; test ve doğrulama kökü düzeltildi, sonra tamamı geçti.
- Kalan: Icarus Verilog ile codegen oracle, editör bağlantısı/drag-drop, sinyal SVG, `.bp` kayıt-yükleme, kullanıcıya görünen hata ve sequential UI; Pages dağıtım URL'si hâlâ kontrol bekliyor. Bu dal henüz push edilmedi.
# 2026-11-23 — Blok yardım bağlantısı doğrulaması

- Atölyedeki Giriş, Çıkış, AND, OR, XOR, NOT ve Yazmaç araçlarında soru işareti bağlantısı bulunuyor. İmleçle veya klavye odağıyla kısa Türkçe açıklama gösteriyor; tıklama hedefi ilgili docs başlığına gidiyor ve `target="_blank"` ile yeni sekme açıyor.
- Mevcut Playwright testini kullandım; AND yardımında yeni sekme hedefi, doküman anchor'ı ve tooltip metni doğrulandı. Nix Chromium ile `npm run test:e2e`: 7/7 geçti. Sistem Playwright Chromium'u eksik `libglib` nedeniyle açılamadı; Nix Chromium bu ortam için çalışan test ikilisi oldu.
- Değişen dosyalar: `backlog.md`, `backloglog.md`. Uygulama kodu değişmedi; özellik daha önceki atölye commit'inde yer alıyordu.
- Kalan: yardım davranışı diğer bloklarda aynı ortak görünüm ve anchor yapısını kullanıyor; her blok için ayrı tarayıcı testi henüz yok.

## 2026-11-23 — Blok yardımı kapsam testi

- Giriş, Çıkış, AND, OR, XOR, NOT ve Yazmaç yardımlarının her biri için kısa açıklama, hedef doküman bölümü ve yeni sekme niteliğini tarayıcı testine ekledim. AND yardımına tıklayınca Bloklar dokümanının yeni sekmede açıldığını da doğruladım.
- Açık blueprint modüllerinin yardımında tooltip rolü eksikti; dinamik yardım balonuna `role="tooltip"` eklendi. Test, modül yardımının anchor'ını ve özetini de kontrol ediyor.
- Yerel baseurl ile açılan yeni sekmenin Jekyll çıktısında doğru sayfaya ulaşması için Playwright isteği yönlendirmesi sayfa bağlamına taşındı.
- Doğrulama: CSS üretimi, Jekyll build, tam Playwright E2E 13/13 ve `git diff --check` geçti.
- Kalan: blok yardım davranışı doğrulandı; yeni ürün işi gerekmiyor.
# 2026-11-23 — Birden çok `.bp` modülünü birleştirme

- `assets/js/project.mjs` eklendi: 1–8 blueprint proje doğrulaması, adlandırılmış modül portları, modül döngüsü/eksik port reddi, iç içe blueprint düzleştirme, proje simülasyonu, yazmaç tick/reset ve birleşik Verilog üretimi.
- Devre Atölyesi diğer açık blueprint'leri `BP MODÜLLERİ` araçlığında gösteriyor; modül blokları isimli input/output portlarıyla kablolanabiliyor. Açık proje sekmeleri localStorage'da birlikte korunuyor. Geçersiz içe aktarma mevcut belgeyi değiştirmiyor; açılışta okunamayan yerel kayıt otomatik silinmiyor.
- `tests/project.test.mjs` yarım-toplayıcı modülünü tüm giriş birleşimlerinde, iç içe yazmacı, eksik modül/portu ve bağımlılık döngüsünü denetliyor. `tests/project-verilog-oracle.mjs`, Icarus ile hem kombinasyonel modül hem de iç yazmaçlı sıralı modül çıktısını derleyip simüle ediyor. `npm test`: 9/9; Icarus oracle; Jekyll/CSS build; Playwright: 8/8 geçti.
- Değişenler: `assets/js/project.mjs`, `assets/js/playground.mjs`, `assets/css/input.css`, `playground/index.html`, `tests/project.test.mjs`, `tests/project-verilog-oracle.mjs`, `tests/e2e/playground.spec.mjs`, `package.json`, `README.md`, `notes.md`, `backlog.md`.
- Kalan: dışa aktarma etkin `.bp` dosyasıyla sınırlı; modül bağımlılıkları başka cihaza ayrı dosyalar olarak taşınmalı. Görsel inceleme ve modül API sınırları üzerinde daha geniş kod denetimi henüz yapılmadı.

# 2026-11-23 — Dokümantasyon eğitim portalı

- Sol dokümantasyon menüsü Temeller, Atölyeyi Kullan ve Geliştirici Rehberi adlı açılır konu gruplarına ayrıldı; sayfa ve alt bölüm bağlantıları ile yaklaşık okuma süreleri eklendi. Doküman sayfalarına sayfa süresi, içindekiler ve bölüm süreleri eklendi.
- Kullanım ve Bloklar rehberleri çalışan modül arayüzüne göre güncellendi: açık dosyayı araçlıktan ekleme, isimli portları bağlama, sınırlar ve yerel proje saklama adımları anlatılıyor. Yardım bağlantısı `BP modülleri` anchor'ına gidiyor.
- `tests/e2e/docs.spec.mjs` menü aç/kapa davranışını, okuma sürelerini, 320–1440 px taşma kontrolünü ve yayımlanan sayfalardaki bütün dokümantasyon anchor hedeflerini doğrular. İzole worktree'de E2E test sunucusu çakışmasını çözmek için Playwright portu `PLAYWRIGHT_PORT` ortam değişkeniyle seçilebilir hale getirildi.
- Doğrulama: `npm ci` (0 audit bulgusu), `npm run build:css`, Jekyll build, `npm run test:e2e` 9/9 (Chromium, port 4179), `npm test` 6/6 ve `git diff --check` geçti; 1440 px kullanım rehberi screenshot'ı gözle incelendi.
- Değişen dosyalar: `_includes/docs-nav.html`, dört `docs/*.md`/`docs/index.html` sayfası, `assets/css/input.css`, `assets/css/site.css`, `playwright.config.mjs`, `tests/e2e/docs.spec.mjs`, `backlog.md`, bu günlük.
- Kalan: genel koyu tema ve landing tasarımı; eğitim portalı içeriği geçerli kılındı.

# 2026-11-23 — Yerel anonim quiz prototipi

- `/quiz/` sayfasına sekiz soruluk A/B alıştırma formları eklendi: her formda dört paralel mantık yolu tahmini birincil puanı; iki blok-Verilog eşlemesi ve iki clock/yazmaç sorusu ikincil puanları oluşturuyor. Sonuç ekranı genel yüzdeyi ve alt puanları açıklamalarla sunuyor; form değiştirme ve yeniden deneme var.
- Cevaplar yalnız açık sayfa belleğinde tutuluyor. İsim, yaş, sınıf, süre, puan kaydı, localStorage/sessionStorage, API/POST ve analitik yok; sayfadaki gizlilik notu da alıştırmanın okul onaylı araştırma aracı olmadığını belirtiyor. Quiz masaüstü/mobil gezinmeye eklendi.
- Eş form yapısını ve puanlamayı `tests/quiz.test.mjs`; tamamlama, puan, alt puanlar, sıfırlama, form değiştirme, ağ isteği/kalıcı saklama ve 320/390/768/1440 px taşmayı `tests/e2e/quiz.spec.mjs` doğruluyor. 768 px kontrolü gezinme çubuğunun taşmasını yakaladı; mobil menü eşiği 56 rem'e çıkarıldı.
- Değişenler: `quiz/`, `assets/js/quiz*.mjs`, `assets/css/input.css`, derlenmiş `assets/css/site.css`, `_includes/nav.html`, testler, `playwright.config.mjs`, `package.json`, `README.md`, `notes.md`, `backlog.md`.
- Doğrulama: `npm ci` audit 0 açık bulgu; `npm test` 9/9; `npm run build:css`; Jekyll build; tam Playwright E2E 10/10. Yeni quiz E2E'leri son kalıcı kayıt doğrulaması eklendikten sonra ayrıca 3/3 geçti; `git diff --check` temiz.
- Kalan: A/B formları aynı konu dağılımı ve doğru seçenek konumu ile eşleştirildi, ancak madde güçlüğü/ölçüm geçerliği danışmanla değerlendirilmedi; MEB izin dosyası veya katılımcı araştırma ölçümü olarak kullanıma hazır değiller. Ortaokul öğrencileriyle kullanılabilirlik testi yapılmadı.

# 2026-11-23 — Görsel dil ve sağlıklı öğrenme etkileşimi araştırması

- `research/design/visual-engagement.md` oluşturuldu: renk psikolojisi kanıtının sınırları, öneri paleti ve WCAG 2.2 karşıtlık hesapları, gamification/özerklik-yetkinlik kanıtı ve çocuklara uygun manipülatif olmayan etkileşim önerileri.
- `research/README.md` kaynak dizinine eklendi; `notes.md` öneriyi ve karar durumunu kaydetti; `backlog.md` kaynak araştırması ve etkileşim ilkeleri maddelerini tamamlandı olarak işaretledi.
- Değişenler: `research/design/visual-engagement.md`, `research/README.md`, `notes.md`, `backlog.md`, `backloglog.md`.
- Doğrulama: WCAG göreli parlaklık hesabı Node ile bağımsız hesaplandı; metin kontrastları normal metinde 4.5:1'i, kritik kontur/işaret kontrastı 3:1'i geçiyor. Kaynak iddiaları meta-analizler, hakemli derlemeler, UNICEF Innocenti raporu ve W3C WCAG sayfalarıyla sınırlandırıldı. `git diff --check` geçti; yeni araştırma dosyasında satır sonu boşluğu da bulunmadı.
- Kalan: palet ürün genelinde uygulanmadı ve onaylanmadı; mobil/masaüstü ekranlarda görsel ve erişilebilirlik incelemesi uygulama görevi kapsamında yapılmalı. Tasarım ilkeleri çocuk kullanıcı testi veya öğrenme etkisi kanıtı yerine geçmez.

## 2026-11-23 — Koyu site teması ve etkileşimli landing

- Kaynaklı öneri paleti site teması olarak seçilip uygulandı; Jekyll'in doküman, quiz ve genel sayfaları `ludus`, tam ekran Devre Atölyesi ise kendi `ludus-cad` temasını kullanıyor.
- Landing yeniden düzenlendi: büyük ama üç satıra yakın başlık, paralel AND/XOR yollarını gösteren etkileşimli yarım toplayıcı, A/B giriş kontrolleri, sinyal ve Verilog eşlemesi, dört giriş çiftini yerel sayfa belleğinde izleyen sınırlı keşif göstergesi ve her bölüm için yaklaşık okuma süresi. Araç ilk yüklemede çizgi animasyonu başlatmıyor; kullanıcı giriş değiştirince ilgili mantık yolları hareket ediyor.
- Docs koyu palete taşındı; mantık kapısı katalog örnekleri açık renkli eski prototip görünümünden paletle uyumlu blok örneklerine çevrildi. Public README ve proje notları da güncellendi.
- İlk masaüstü/mobil ekran görüntüleri ve ayrı worktree ön eleştirisi incelendi. Eski başlığın beş satıra çıkması ve statik demo bulguları düzeltilmiş durumda. Tanıtım, docs ve atölye için yeni bağımsız görsel incelemeler ve CI hizalama/kontrast kapıları backlog'da açık.
- Doğrulama: CSS build, Jekyll build, `npm test` 12/12, Icarus Verilog oracle (kombinasyonel + nested `.bp` clock/register), tam Playwright E2E 15/15; landing giriş/output doğruluğu ve 320/390/768/1440 px yatay taşma kontrolü dahil; `git diff --check` geçti.
- Değişenler: `index.html`, `assets/js/landing.mjs`, `assets/css/input.css` ve derlenmiş `assets/css/site.css`, default/workbench layouts, `docs/bloklar.md`, `tests/e2e/home.spec.mjs`, `README.md`, `notes.md`, araştırma/backlog kayıtları.
- Kalan: üç sayfanın yeni bağımsız görsel QA'sı, okunabilirlik/kontrast benchmarklarının CI'a bağlanması, landing sonrası uzaktaki PR kontrolü; bu commit henüz push edilmedi.


## 2026-11-23 — Görsel benchmarkları ve bağımsız arayüz incelemesi

- Landing, docs ve atölye ayrı worktree'lerde masaüstü/mobil boyutlarda incelendi; üç ajanın düzeltmeler sonrası geri kontrolü de geçti. Mobil devre etiketleri büyütüldü; docs yalnız etkin grubu açıyor, menü okuma süresi düzeltildi ve satır aralıkları sıkılaştırıldı; atölye küçük yardımcı metinleri büyütülüp aydınlatıldı.
- Görsel kapılar eklendi: 1440 px ana alan hizaları, landing başlık satırı, docs mobil içerik başlangıcı ve aktif menü, atölye sütun kenarları. Kontrast Node testi site tema renklerini ve seçili atölye yardımcı metinlerini ölçüyor.
- Değişenler: `_includes/docs-nav.html`, `assets/css/input.css`, derlenmiş `assets/css/site.css`, `tests/e2e/visual.spec.mjs`, `tests/visual-colors.test.mjs`, `backlog.md`, `notes.md`, `raports/visual-review-2026-11-23.md`, bu günlük.
- Doğrulama: CSS ve Jekyll build geçti; `npm test` 14/14; Playwright E2E 17/17; Icarus Verilog kombinasyonel ve çok modüllü clock/register oracle'ları geçti; `git diff --check` temiz. Ajan incelemeleri landing/docs/workbench için ayrı worktree'de; son geri kontrollerinde mobil/desktop hizalama ve okunabilirlikte regresyon yok.
- Kalan: mobil Devre Atölyesi tuvali yatay kaydırılır ama kaydırma gereksinimi açıkça işaretlenmiyor. Commit `ebc6b9e` gönderildi; PR #2 CI run `45228751303` build başarıyla tamamlandı, Pages deploy PR aşamasında beklendiği üzere atlandı.


## 2026-11-23 — Görsel kalite kapılarının birleşmesi ve canlı yayın

- PR #2, tüm bölüm incelemeleri ve benchmarklar geçince `bfaf4b18` merge commit'iyle `main`e birleştirildi. PR CI (`45229055964`) başarılıydı; `main` Pages build + Icarus + E2E (`45229361530`) ve deploy adımı da başarılı tamamlandı.
- Yayın adresi `https://nec0ti.github.io/ludus-circuitus/` üzerinde landing ve docs 200 döndü. Canlı Playwright 390×844'te landing temasını ve 20 px SVG yazısını; docs başlığını y=642.875, tek açık grubu ve taşmasızlığı; atölyede `ludus-cad` temasını, 7 blok yardım işaretini ve site nav/footer bulunmadığını doğruladı. Üç sayfada tarayıcı hatası yok.
- Yerel çalışma ağacı `origin/main` ile fast-forward eşitlendi ve temiz. İnsan katılımcılı araştırma/kişisel veri toplama ve API işleri gerekli danışman-okul-MEB/KVKK koşulları tamamlanana kadar açık backlog'da.


## 2026-11-23 — Quiz belirtkesi ve dengeli A/B cevap anahtarı

- Bağımsız quiz denetimi ilk sürümde doğru seçeneklerin yalnız B/C olduğunu, birincil havuzun paralellikten çok doğruluk tablosu hesapladığını buldu. A/B anahtar konumları A–D arasında form başına 2/2/2/2 dengelendi, eşli maddelerin doğru seçeneği farklılaştırıldı; soru beceri anahtarı eklendi.
- p2 iki `assign` ifadesindeki AND/XOR sonuçlarını tahmin eder. Denetim p2'nin ilk düzeltmesinde paralellik bilgisinin doğru seçenek için gerekli olmadığını ayrıca fark etti; artık her seçenek hem değerleri hem yol ilişkisini içeriyor ve doğru cevap ikisini birden gerektiriyor. Bu gereklilik test edildi.
- `research/measurement/quiz-blueprint.md` kazanım belirtkesi, A/B madde haritası, cevap anahtarı, puanlama, geçerlik/eşdeğerlik sınırları ve izin öncesi gereken adımları kaydeder. Kaynak önerileri araştırma dosyasında. Quiz yerel ve anonim kalır; araştırma uygulaması değildir.
- Değişenler: `assets/js/quiz-data.mjs`, `tests/quiz.test.mjs`, `research/measurement/quiz-blueprint.md`, `research/measurement/learning-study.md`, `research/README.md`, `backlog.md`, `notes.md`, bu günlük.
- Doğrulama: CSS build ve Jekyll build geçti; `npm test` 15/15; tüm Playwright E2E 17/17; Icarus Verilog oracle'ları geçti; quiz E2E 3/3; `git diff --check` temiz. Ayrı worktree'deki quiz denetimi anahtarları/form eşlemesini kontrol etti; p2 eleştirisi uygulanıp yeni koda test eklendi.
- Kalan: danışman/alan öğretmeni, öğrencilerle anlaşılabilirlik incelemesi, madde güçlük/eşdeğerlik kanıtı, okul/MEB onaylı protokol ve örneklem. Bunlar tamamlanana kadar quiz araştırma aracı veya öğrenme etkisi kanıtı olarak kullanılmayacak. Commit `ce89a00` PR #3 ile gönderildi; `52ae1ebb` ile `main`e birleştirildi. PR CI ve `main` Pages build/deploy run `45232526762` başarılı oldu. Canlı `/quiz/` sayfasında yeni p2 sorusu, 390 px taşmasızlığı, yerel storage boşluğu ve hiç POST isteği çıkmaması Playwright ile doğrulandı.


## 2026-11-23 — Adlandırılmış ara sinyal

- Devre Atölyesi'ne tek girişli/tek çıkışlı `signal` bloğu eklendi. Kullanıcı bloğu araçlıktan ekler, başlığına çift tıklayıp İngilizce Verilog tanımlayıcısı verir; blok değeri alttaki Değişkenler panelinde canlı görünür. Üretilen HDL'de aynı adla `wire` ve `assign` bulunur. Sinyal 0/1/X'i aynen geçirir, durum saklamaz; feedback kombinasyonel döngü olarak reddedilir.
- Proje/blueprint doğrulaması geçersiz, anahtar kelime, yinelenen ve `clk`/`reset` çakışmalı adları engeller. Modül düzleştirme her modül örneğinin ara sinyaline ayrı kapsam adı verir. Eski `.bp` sürüm 1 dosyaları geçerliliğini korur. Blok yardımı ve Bloklar/Kullanım dokümanları güncellendi.
- Bağımsız kod denetimi bütün entegrasyon noktalarını ve modül ad çakışması riskini belirledi; uygulama ve testler buna göre tamamlandı.
- Doğrulama: `npm test` 16/16; Icarus Verilog iki oracle (yarım toplayıcıda 4 binary + 4 X vektörü, iç ara sinyalli ve iki örnekli `.bp` modülü); CSS build; Jekyll 4.4.1 ile site build; Playwright E2E 18/18; `git diff --check` geçti. Araçlar yerel Nix paketleriyle sağlandı.
- Bağımsız görsel inceleme iki turda yapıldı: 1440×900 ve 390×844 ölçülerinde hizalama/taşma sorunu yok. Ara Sinyal Giriş/Çıkış grubuna alındı; son kontrolde sınıflandırma daha açık, yeni satır ve yardım işareti hizalı. Ekranlar `/tmp/ludus-ab3a75f-1440.png` ve `/tmp/ludus-ab3a75f-390.png` olarak kaydedildi.


- PR #4, son Ara Sinyal yerleşimiyle PR CI (`45236581066`) yeşil olduktan sonra `452c539` merge commit’iyle `main`e alındı. Main build ve Pages deploy (`45236869647`) başarıyla tamamlandı.
- Canlı Pages Playwright kontrolü atölyenin 200 döndüğünü, Ara Sinyal/yardım bağlantısını ve docs `#ara-sinyal` hedefini doğruladı; yalnız GET istekleri oluştu. Öğrenci verisi veya API yok.


## 2026-11-23 — Yerel kurulum kılavuzunun MVP ile eşleştirilmesi

- `docs/yerel-kurulum.md`, güncel package scriptleri ve Pages workflow'u ile karşılaştırıldı. Node.js 22, Python 3 ve Icarus Verilog gereksinimleri eklendi; Ruby sürümü sabitlenmiş gibi gösterilmedi.
- E2E adımlarına önce `bundle exec jekyll build` eklenerek Playwright'ın `_site` klasörünü Python HTTP sunucusuyla servis ettiği açıklandı. Linux için Chromium sistem bağımlılıklarını kuran `npx playwright install --with-deps chromium`, macOS/Windows için tarayıcı kurulum komutu belirtildi. Yayın kapısının PR build'i ve Pages dağıtımıyla ilişkisi güncellendi; okuma süresi ve içindekiler eşleştirildi.
- Yeni docs E2E kontrolü gereken araçları, okuma süresini ve E2E öncesi Jekyll build adımını doğruluyor. Doğrulama: Jekyll build; docs Playwright E2E 3/3; `npm test` 16/16; `git diff --check` geçti.
- Bağımsız görsel inceleme 1440×900/390×844 ölçülerinde geçti; kod satırları taşmıyor. Ekranlar `/tmp/ludus-doc-setup-1440-viewport.png` ve `/tmp/ludus-doc-setup-390-viewport.png`. Mobilde docs menüsü yazının önünde yaklaşık 378 px yer kaplıyor; başlık yine ilk ekranda görünür ve bu mevcut docs düzenidir.


- PR #5, CI build kapısı ve görsel inceleme geçtikten sonra `6276373` merge commit’iyle `main`e alındı. Main Pages build ve deploy (`45238310345`) başarılı. Canlı `docs/yerel-kurulum/` sayfasında Node.js 22, Python 3, Icarus, `bundle exec jekyll build`, Linux Chromium komutu ve 6 dk okuma süresi `curl` ile doğrulandı.


## 2026-11-23 — MVP blok kümesi ve port sözleşmesi

- Bağımsız kod/pedagoji denetimi mevcut blokları MVP kazanımları için yeterli buldu; yeni mantık bloğu eklenmedi. AND/OR/NOT temel işlemleri, XOR parite/yarım toplayıcıyı; Ara Sinyal adlandırılmış gözlemlenebilir `wire`'ı; Yazmaç saatli durumu; açık `.bp` modülü yeniden kullanımı sağlar.
- `docs/bloklar.md` artık giriş/çıkış portlarını tablo halinde tanımlar: kapı girişleri `a`/`b` veya `in`, tek çıkış `out`; yazmaçta `d` ve Q; modül portları açık belgedeki Giriş/Çıkış adlarından türetilir. Ara Sinyal'in state saklamadığı, yalnız Yazmaç'ın sakladığı; saat/reset, `X` başlangıcı, 1-bit değer, mantıksal paralel görünümün fiziksel kapı gecikmesi olmadığı açıklanır. Reset eylemi ile generated Verilog'un aktif-yüksek asenkron reseti eşleştirilir.
- MVP kapsamı sabit, MUX, çok bit ve fiziksel FPGA yüklemesini içermiyor; herhangi biri öğrenme gereksinimi doğurursa ayrı gerekçeyle ele alınacak.
- Docs E2E port tablosunu, süreyi, reset/wire ayrımını, 0/1 onluk→tek-bit Verilog eşlemesini ve 320/390/768/1440 px taşmasızlığını doğruluyor. Jekyll build ve docs E2E 4/4 geçti. Kalan: bağımsız görsel kontrol ve PR CI.

- Son görsel geri kontrolü 390 px mobilde callout'un taşmadan doğal biçimde sarıldığını doğruladı. PR #6 CI (run `45239958700`) geçti ve PR `3d499b5` ile main'e squash merge edildi; main build, Icarus, E2E ve Pages deploy (`45240327987`) başarılı oldu. Canlı atölye HTML'inde Giriş, Çıkış, AND, OR, XOR, NOT, Ara Sinyal ve Yazmaç yardım bağlantıları yeni sekme hedefleriyle doğrulandı; E2E ayrıca `.bp` modül yardımını ve AND bağlantısının açtığı sekmeyi denetliyor. Çalışma ağacı temiz.

## 2026-11-23 — Blok yardımı isteğinin canlı doğrulaması

- İstenen küçük `?` yardımları zaten her statik blok aracında ve dinamik `.bp` modül aracında bulunuyordu. Hover/klavye odağı Türkçe kısa özeti gösteriyor; bağlantı ilgili `docs/bloklar/` başlığını `target="_blank"` ile yeni sekmede açıyor.
- Değişenler: `backlog.md`, `backloglog.md`.
- Doğrulama: mevcut Playwright testi bütün blokların özet ve hedeflerini, AND yardımı popup'ını ve modül yardımını doğruluyor; main Pages build/E2E/deploy geçti; canlı sayfada sekiz yardım bağlantısı yayımlanmış HTML'de görüldü. `git diff --check` geçti.
- Kalan: bu isteğin gerektirdiği ek uygulama değişikliği yok.

## 2026-11-23 — Zorlayıcı doğrulama ve zorunlu main merge kapısı

- `assets/js/project.mjs`, `.bp` hiyerarşisinin birleşmiş blok sayısını tahmini olarak flatten öncesi hesaplıyor ve 500 üstünü reddediyor. Saldırganca 498 fanout'lu, her kaynağı tek başına 500 blokta kalan iç içe tasarım artık büyük ara graph kurmadan durduruluyor.
- Icarus oracle'ı sabit tohumla üretilmiş 12 farklı 40 kapılı AND/OR/XOR/NOT devresini 16 ikili + 5 X giriş vektöründe karşılaştırıyor: 252 devre/vektör sonucu. Sıralı ve çok modüllü oracle'lar önceki örneklerle birlikte çalışmaya devam ediyor.
- Boyut sınırı E2E ile belirtili hâle geldi: tam 1 MiB `.bp` içe aktarımı kabul edilir; 1 MiB üstü reddedilir ve etkin blueprint/code korunur. Kullanım ve yerel kurulum docs sınırı ve merge kapısını açıklar.
- GitHub ruleset `main-requires-green-build` ID `27927079` main için PR ve `build` status check istiyor; bypass aktörü yok, approval sayısı 0. Gerçek dal kuralları API yanıtından doğrulandı. Ruleset `/repos/Nec0ti/ludus-circuitus/rules/branches/main` ile kontrol edildi.
- Değişenler: `assets/js/project.mjs`, `tests/project.test.mjs`, `tests/verilog-oracle.mjs`, `tests/e2e/{docs,playground}.spec.mjs`, `docs/{kullanim,yerel-kurulum}.md`, `research/quality/benchmark-gates.md`, `research/README.md`, `notes.md`, backlog ve günlük.
- Yerel doğrulama: `npm test` 18/18; Icarus oracle (`nix shell nixpkgs#iverilog -c npm run test:verilog`) başarılı, 252 sonuç eşleşti; Tailwind CSS build; Nix Jekyll build; Playwright E2E 21/21; `git diff --check` temiz. Standart Playwright Chromium bu NixOS shell'inde `libglib` yüzünden açılamadı; Nix Chromium ile tüm E2E geçti.
- PR #7 (`45243309555`) `97d1791` ile main'e squash merge edildi; main `build`, Icarus, E2E ve Pages deploy (`45243550641`) başarılı. Canlı `/docs/kullanim/` ve `/docs/yerel-kurulum/` metinleri `curl` ile, atölye URL'si HTTP 200 ile kontrol edildi.
- Kalan: ölçülmüş runtime/bellek profili çeşitli gerçek cihazlarda yapılmadı; 500 düğüm sınırı statik boyut kuralı, makineden bağımsız gecikme iddiası değildir. Quiz etkisi ve insan katılımcı onayları ayrı açık backlog işleridir.
## 2026-11-23 — Rakip araç kanıtlarını düzeltme ve sınırları kayıt

- CircuitVerse resmî dokümanları ve misafir simülatörü yeniden incelendi. Misafir arayüzünde Input/Output/Gates/Sequential Elements paleti ile tuval, timing diagram ve testbench alanları görüldü. Aynı yarım-toplayıcı akışını kurma denemesi tekrarlanan `transformCallback` tarayıcı hataları nedeniyle tamamlanmadı; uygulamalı kıyas tamamlanmış gibi işaretlenmedi.
- VPLAS 2025 makalesinin Related Information alanında kod açıklamalarına devre şeması/zaman waveform'u desteği ve GUP/Value Trace görevleri olduğu kaydedildi. 2026 IEICE raporunda 8 EFP görevi ve 99 lisans öğrencisi bildiriliyor. 2025 makalesinde özetin 50, sonuç kısmının 112 öğrenci bildirmesi kaynak içi sayı tutarsızlığı olarak açıkça işaretlendi.
- Özgünlük ifadesi “blok + Verilog + devre/sinyal görünümü”nden, öğrencinin grafiği kendisinin bloklarla kurması ve bu grafikten kod/değer gösterimlerini birlikte alması şeklinde sınırlı bir ürün hipotezine daraltıldı. Bunun bile tüm araçlar karşısında benzersiz olduğu ileri sürülmüyor.
- Değişenler: `research/references/related-tools.md`, `research/references/education-studies.md`, `research/references/index.md`, `research/measurement/learning-study.md`, `notes.md`, `backlog.md`, bu günlük.
- Doğrulama: birincil CircuitVerse, MDPI ve IEICE web kaynakları incelendi; canlı CircuitVerse simülatörü Nix Chromium ile açıldı ve sınırlı arayüz gözlemi kaydedildi. Proje testleri çalıştırılmadı; bu değişiklik araştırma dokümantasyonu. `git diff --check` geçti.
- PR #9 `05c3be0` ile birleştirildi; CI build geçti, Pages deploy (`45246752372`) başarılı. Canlı `https://nec0ti.github.io/ludus-circuitus/` HTTP 200 döndürdü; yayındaki `/docs/bloklar/` başlığı ve ilgili bölüm metinleri doğrulandı.
- Aynı kayıt güncellemesinde `notes.md` içindeki eski açık kararlar, uygulamadaki reset, `.bp` modül bileşimi, sinyal paneli ve 1-bit semantiğiyle eşleştirildi.
- Kalan: CircuitVerse üzerinde yarım-toplayıcıyı aynı adımlarla kurup sonucu/Verilog görünürlüğünü doğrulamak; VPLAS canlı demosunu bulmak veya makale kapsamıyla sınırlı kaldığını korumak; rakip arayüzlerde aynı görevi gerekirse bağımsız bir gözlemciyle yeniden incelemek. Özgünlük ve öğrenme etkisi onaylanmış/kanıtlanmış değildir.

## 2026-11-23 — Sonsuz blueprint tuvali ve ders yolunun modülerleştirilmesi

- Devre Atölyesi'nde sınırlandırılmış kaydırma alanı yerine kamera ile pan/zoom yapan blueprint düzlemi kuruldu. Mouse tekerleği imlecin altındaki dünya noktasını sabit tutuyor; Space+sürükleme ve orta tuş pan yapıyor. Dokunmatik ekranda sürükleme pan, kısa dokunma blok araması açıyor. Sığdır görünümü mevcut `.bp` node koordinatlarına göre çerçeveliyor; kaydedilmiş sürüm 1 belgeleri değişmedi.
- Araçlıktaki bloklar tıklamayla mevcut ekleme davranışını koruyor; drag/drop bırakıldığı grid koordinatında oluşturuyor. Boş tuval araması isimle blok ekliyor. Ortogonal kablo köşeleri yuvarlatıldı.
- NAND/NOR/XNOR eklendi: port ve geçerli tür sözleşmesi, 0/1/X benzetimi, Verilog kod üretimi, `.bp` modül doğrulama/düzleştirme, yardım ve doğruluk tabloları eşlendi. 12 × 40 sabit tohumlu devre, 16 ikili + 5 X vektörüyle toplam 252 Icarus sonucu kontrol etti.
- Kullanıcı “dokümantasyon hâlâ karışık” geri bildirimi verdi. Başlangıç sayfası kurs haritasına döndü; dijital sinyaller, mantık kapıları, yarım toplayıcı, paralel yollar, saat/yazmaç ve bloktan Verilog'a altı kısa sayfaya ayrıldı. Kullanım, blok kataloğu ve yerel kurulum ayrı katlanabilir gruplar olarak kaldı; yaklaşık toplam rehber süresi 41 dk.
- Bağımsız docs QA: masaüstü/mobilde sıra, etkin menü, sonraki ders bağlantıları, tablo sığması ve taşma kontrol edildi; bloklayıcı sorun yok. Mobilde menü 381 px yüksekliğinde ve konu içindekiler aşağıda kalıyor; ders başlığı ilk ekranda görünüyor. Görseller `raports/docs-curriculum-review-2026-11-23.md` içinde.
- İlk bağımsız workbench görsel incelemesi mobil ölçekte küçük node ve pan eksikliği buldu. İçeriğe göre fit, %58 asgari ilk görünüm, resize'da otomatik sığdırma, dokunmatik pan ve mobil üst satır düzeni eklendi. Son bağımsız workbench görsel geri kontrolü bekleniyor.
- Değişenler: `assets/js/{engine,project,playground}.mjs`, `playground/index.html`, CSS çıktısı/kaynağı, `tests/{engine,project}.test.mjs`, E2E ve iverilog oracle, docs gezinmesi ve altı yeni ders sayfası, `const.md`, `notes.md`, backlog, raporlar.
- Doğrulama: Tailwind CSS build ve Jekyll build geçti; Node **20/20**; Icarus 252 kapı vektörü ve hiyerarşik `.bp` oracle'ları geçti; Playwright E2E **26/26** geçti (tam ekran, mobil fit, arama, imleç-zoom, pan, drag/drop, kayıt/bağlantı, gate yardımı, docs gezinme ve süreler dahil); `git diff --check` temiz.
- İlk ve ikinci uygulama commitleri `a2955cc` ve `30a031b`. Son workbench masaüstü/mobil ekran incelemesi sürüyor; bu log ekinde yalnız koordinat doğrulama güvenlik düzeltmesi `21/21` Node testinden geçti. Kalan: son görsel QA, bu küçük düzeltme için commit, PR CI ve yeşil kontroller sonrası main merge/Pages yayını.

## 2026-11-23 — Mobil yakınlaştırmada node etiketlerini okunur tutma

- Son mobil görsel inceleme node kartlarının sığdığını, fakat kamera transformunun 9 px başlıkları yaklaşık 5 px'e düşürdüğünü belirtti. Node başlığı, ikon, silme düğmesi, değer ve modül port metinleri artık kamera zoom oranına ters ölçeklenerek ekranda sabit ölçüde çiziliyor; graph geometrisi ve node konumu değişmiyor.
- Doğrulama: CSS ve Jekyll build; Playwright **26/26**, mobil test tüm başlangıç bloklarının sığdığını ve etiketin ekranda 9 px kaldığını doğruluyor. Dokunma pan ve tıklama davranışı önceki akışla korunuyor. `git diff --check` geçti.
- Kalan: bağımsız ekran geri kontrolü, bu son görsel düzeltme commit'i, PR CI ve Pages yayın doğrulaması.

## 2026-11-23 — Ana blueprint kablolarını görünür ve portlara hizalı yapma

- Bağımsız inceleme, orta çalışma alanındaki SVG'nin sıfır boyutlu kaldığını ve bu yüzden kabloların görünmediğini buldu; sağdaki minik devre görünümü bunu gizlemişti. SVG'ye blueprint koordinat alanı verildi. Kablo uçları artık çizilmiş node portlarının gerçek DOM merkezlerinden hesaplanıyor; mini devredeki ayrı görünüm korunuyor.
- Yeni E2E testi ana SVG'nin görünür alanını ve altı kablonun iki ucunun da gerçek port merkezlerine 0.75 ekran pikselinden yakınlığını doğruluyor.
- Değişenler: `playground/index.html`, `assets/css/input.css`, derlenmiş `assets/css/site.css`, `assets/js/playground.mjs`, `tests/e2e/playground.spec.mjs`, bu rapor, backlog ve bu günlük.
- Doğrulama: Tailwind CSS ve Jekyll build geçti; Node **21/21**; Icarus 252 seeded kapı vektörü ve hiyerarşik `.bp` oracle'ları geçti; Playwright **27/27**; `git diff --check` temiz.
- Kalan: commit/push, ayrı worktree'de son masaüstü/mobil görsel geri kontrolü, güncel PR CI ve Pages yayın doğrulaması.

## 2026-11-23 — Son atölye masaüstü/mobil görsel kontrolü

- Bağımsız ajan temiz worktree'de `94350c0` commitini inceledi. Ana çalışma SVG'sinde desktop ve mobilde altı kablonun tamamı görünür; uçlar fit/zoom/dokunmatik pan sonrasında gerçek port merkezlerine kayan hata olmadan oturuyor ve yollar tuval dışına taşmıyor. Kablolar yumuşak dirsekli; mobil etiketler okunur; yatay taşma/toolbar çakışması yok.
- Ekran görüntüleri: `/tmp/ludus-wire-94350c0-1440-viewport.png`, `/tmp/ludus-wire-94350c0-390-viewport.png`, `/tmp/ludus-wire-94350c0-1440-canvas.png`, `/tmp/ludus-wire-94350c0-390-canvas.png`, `/tmp/ludus-wire-94350c0-1440-signal.png`. Yalnız küçük akış notu: 390×844 ilk görünüm node sırasının az üstünde biter; kullanıcı biraz kaydırınca tüm devre görünür.
- Güncel PR build'i geçti (`45260520482`). Yerel kontroller: CSS/Jekyll build, Node **21/21**, Icarus **252** seeded kapı vektörü ve hiyerarşik `.bp` oracle'ları, Playwright **27/27**, `git diff --check`.
- Değişenler: bu rapor, backlog ve günlük.
- Kalan: Pages yayın kanıtını bu kayıt dalında PR ile eklemek.

## 2026-11-23 — Atölye güncellemesini yayınlama

- PR #11 (`3ac1ca0`, squash) main'e alındı. Pages run `45261362299` build, 21 Node testi, Icarus oracle'ları, 27 Playwright testi ve deploy adımlarını başarıyla tamamladı.
- Canlı smoke kontrolü doğru Pages alan adından yapıldı: `https://nec0ti.github.io/ludus-circuitus/`, `/docs/` ve `/playground/` üçü de HTTP 200. Ana sayfada başlık/devre, docs sayfasında kurs içeriği ve atölyede standalone uygulama HTML'i mevcut.
- İlk smoke denemesinde alan adı yanlışlıkla `necoti` (harf o) yazıldığı için GitHub Pages'in Site not found yanıtı alındı; yapılandırmadaki doğru kullanıcı adı `nec0ti` (sıfır) üzerinden tekrar kontrol edildi ve tüm sayfalar 200 verdi.
- Değişenler: `backlog.md`, `raports/workbench-redesign-2026-11-23.md`, bu günlük.
- Kalan uygulama işi yok. Araştırma kapsamı, danışman/okul izinleri ve öğrenme ölçümü sonraki proje aşamalarında açık kalıyor.
## 2026-11-24 — Çok bitli çalışma alanı, tema/footer ve 2204-A ölçüt eşlemesi

- Necati'nin kapsam düzeltmesi uygulandı: RISC-V/assembly/CPU yok; dijital mantık ve Verilog içinde 1–32 bit sinyaller. Eski `.bp`'lerde genişlik alanı yoksa 1 bit varsayımı korunuyor. Sabit ve MUX blokları simülasyon, kod üretimi, değişken görünümü ve dokümana bağlandı. Animasyon Play/Pause/Stop ile giriş veya yazmaç tik/reset işlemi birbirinden ayrıldı.
- Tuval düzenlemesinde seçili node genişliği, seçim kutusu, aramalı sağ tık palette, sağ/orta tuş pan, grid snap ve `.bp` rename/delete/module ilişkisi test edildi. Mobilde uzun araçlık erişilebilir bir düğmeyle katlandı; tuval ilk ekranda kaldı ve dokunarak blok ekleme doğrulandı. Bu kayıttaki “drag/drop korunuyor” ifadesi dokunmatik raf sürüklemesini ayrıca sınamıyordu; 2026-12-02 tarihli aşağıdaki follow-up bu ayrımı doğruluyor.
- Landing ve site footer'ı grafit-yeşil ürün görsel diliyle yenilendi; kaynak, öğrenme rehberi ve atölye linkleri sade footer'da. Independent desktop review hizalamayı temiz buldu; landing'de ürünün gerçek devre ve Verilog çıktısı öne çıkıyor. Üretilmiş/ölçülmüş olmayan öğrenme etkisi iddiası eklenmedi.
- TÜBİTAK 2026–27 2204-A çağrı sayfası ve bağlı değerlendirme formları incelendi. Ölçüt-açık iş tablosu `research/tubitak/evaluation-alignment-2027.md` içinde; 2027 sayfasındaki kriter PDF'leri dosya adında 2025 taşıdığı için form sürümü belirsizliği yazıldı. Araştırma sorusu, yöntem, yenilik/etki, tekrarlanabilir sonuç, uygulanabilirlik/karşılaştırma, öğrenci hâkimiyeti ve etik açıkları işaretlendi. Yazılım oracle testinin öğrenme kazanımı kanıtı olmadığı özellikle not edildi.
- Ders denetimi başlangıç örneklerinin tek-bit kapsamını ürün sınırından ayırdı; 4-bit sayı örneği, çok bitli kapıların bitwise/no-carry davranışı ve vector register D/Q açıklaması eklendi.
- Değişen ana dosyalar: `assets/js/playground.mjs`, `playground/index.html`, `assets/css/input.css`, `assets/css/site.css`, `_includes/{footer,nav,docs-nav}.html`, `_layouts/default.html`, `docs/`, `tests/e2e/`, `tests/visual-colors.test.mjs`, `const.md`, `notes.md`, `backlog.md`, `research/tubitak/`.
- Doğrulama: `npm test` 27/27; Icarus scalar/vector + sabit/MUX/register + seeded 12×40 gate oracle, hiyerarşik `.bp` oracle ve çok-bit 1.920 sonuç oracle geçti; CSS ve Jekyll build geçti; güncel CSS/katlanır araçlık/docs ile Playwright 35/35 geçti. Ders ajanının docs testleri de 8/8 geçti. İlk E2E turundaki genişlik menüsü test akışı seçili olmayan node'a tıklıyordu; kullanıcı akışına göre düzeltildi ve tam tur yeşil oldu.
- İşlenen commitler: `15d3f4d` UI entegrasyonu, `9dfb1e1` tasarım/docs/footer, `74ff760` 2204-A ölçüt haritası, `11b928e` çok bitli ders doğruluğu, `34fa13b` seeded vector oracle, `020eb06` bit-merge sınır örneği, `27deb7b` mobil shelf ve `2af6a3c` README. `8f5175b` vektör motoru commit'i daha önce branch'e alınmıştı.
- Icarus kapısı `tests/vector-verilog-oracle.mjs` ile genişletildi: 1/2/7/31/32 bit × sekiz gate/MUX türü × 48 sabit+seeded vektör (1.920 vektör-çıkış karşılaştırması) ve register X/async reset/posedge/hold; X-select MUX ortak bit davranışı deterministik vektörle kapsanıyor. `nix shell nixpkgs#iverilog -c npm run test:verilog` geçti.
- Final görsel geri kontrolü 1440px landing/footer ve docs ile 390px çalışma alanında kontrast, hizalama, taşma ve şablon hissi açısından bloklayıcı bulgu görmedi. Ekran görüntüleri `/tmp/ludus-final-{landing,mobile,docs}.png` (geçici yerel QA kanıtı).
- MIT lisans dosyası eklendi; daha önceki “açık kaynak” açıklamasında lisans dosyası yoktu. Kalan: son içerik güncellemesinden sonra tam kapıları, PR CI ve Pages smoke kontrolünü yeniden çalıştır. İnsan katılımcılı quiz/veri toplama, MEB izin/onam ve danışman onayı olmadan açılmaz.
- E2E hardening: right-click arama testi artık boş grid koordinatı kullanıyor, Escape ile menü kapanmasını ve odağın canvas'a dönmesini sınar. `-0` ile `0` aynı grid koordinatı olduğundan snap assertion'ı mutlak kalan kullanıyor. Hedefli Playwright testi 1/1 geçti.

## 2026-11-24 — Atölye sürümünü yayımlama ve backlog'u güncel tutma

- PR #13 `5a7bf999` ile `main`e birleştirildi. Pages run `45279402440` build ve deploy işlerini başarıyla tamamladı.
- Canlı Pages smoke kontrolünde `https://nec0ti.github.io/ludus-circuitus/`, `/docs/`, `/playground/` ve `/quiz/` HTTP 200 döndürdü. Sayfa kaynaklarında `lang="tr"`; atölye `ludus-cad` temasını kullanıyor.
- Backlog'daki bütünleştirme işi kapatıldı; eski MVP kapsam metni güncel 1–32-bit, sabit ve MUX kapsamıyla eşlendi. Teknik oracle sonuçlarının eğitim etkisi ölçümü olmadığı ve insan katılımcı sürecinin izin/onam beklediği kuralları değişmedi.
- Değişenler: `backlog.md`, `backloglog.md`, `research/references/related-tools.md`, `research/privacy/data-collection-plan.md`, `research/tubitak/evaluation-alignment-2027.md`, `research/tubitak/project-mastery-rehearsal.md`, `research/README.md`, `raports/privacy-flow-review-2026-11-24.md`.
- Doğrulama: canlı HTTP smoke (4/4); `git diff --check`. Kod değişikliği yapılmadı; yeni ürün benchmarkı bu belgeleme işi için gerekli değildi.
- Rakip karşılaştırması aynı AND/XOR görevine bağlandı. CircuitVerse'in resmî belgeleri devre simülasyonu, timing diagram ve deneysel Verilog export özelliğini gösteriyor; bu oturumda canlı görev sonuna dek kurulamadı. VPLAS değerlendirmesi yayımlanmış 2025 makalesine dayanıyor; canlı ürün denenmedi. İki bulgu da benzersizlik veya pedagojik üstünlük sonucu değildir.
- Bağımsız gizlilik akışı incelemesi quiz'de kimlik alanı, kalıcı cevap, puan/süre kaydı veya istemci API gönderimi olmadığını doğruladı. Atölye `.bp` verileri `localStorage` içinde kalabilir; paylaşılan cihaz riski not edildi. GitHub Pages/CDN altyapı logları kaynak denetiminin dışındadır; bu nedenle hiçbir veri işlenmediği iddiası kurulmadı. Ayrıntı `raports/privacy-flow-review-2026-11-24.md` içinde.
- Bölge/final değerlendirmesindeki projeye hâkimiyet ağırlığına yanıt olarak, öğrencilerin notsuz anlatım ve koddan gösterimle kendi anlayışlarını sınayacağı prova kartı eklendi. Hazır cevap veya öğrenci katkı beyanı yazılmadı; her öğrenci gerçek katkısını kendisi açıklamalı. Ağırlığın bağlı PDF sürümü 2025 adını taşıdığı için 2027 başvurusunda tekrar doğrulanacak.

## 2026-11-24 — Bozuk yerel blueprint kaydından güvenli açılış

- Kaynak incelemesinde başlangıçta localStorage'dan gelen kayıtların yalnızca dış nesne biçiminin denetlendiği, `.bp` şemasının ise `documents` ile varsayılan proje değiştirildikten sonra doğrulandığı görüldü. `nodes: null` içeren ama dış kontrolden geçen bir kayıt starter `top.bp`'yi değiştirmiş ve Verilog panelini boş bırakmıştı.
- En küçük düzeltme: yüklenen belgelerin tamamını `documents` ile değiştirmeden önce `validateProject(saved)` çalıştırmak. Geçersiz kayıt hata yolunda kalıyor; varsayılan yarım toplayıcı ve üretilmiş Verilog açılıyor, sayfada JS hatası oluşmuyor. Kullanıcının yerel bozuk içeriği otomatik silinmiyor.
- Yeni E2E testi `tests/e2e/playground.spec.mjs` içinde.
- Doğrulama: regresyon öncesi test, bozuk kayıtta `#verilog-code` boş kaldığını yakaladı; düzeltmeden sonra hedefli test 1/1 geçti. Tam Node **27/27**, Icarus scalar/hiyerarşik/vector oracle (1.920 sonuç), Jekyll build ve Playwright **36/36** geçti. CSS değişmedi. `git diff --check` temiz.
- Bağımsız kod incelemesi aynı kök düzeltmeyi onayladı; bağımsız Playwright gözlemi düzeltme sonrasında yapıldığı için baseline yeniden üretimi sayılmadı.


## 2026-11-24 — Rakip arayüzünde sınırlı canlı görev denemesi

- CircuitVerse misafir simülatöründe input, AND/XOR ve output bileşenleri tuvale sürüklenerek eklendi; bağlantılar görsel olarak kuruldu. Bir input'u değiştirme adımında contention uyarısı oluştu. Kablo güzergâhı/kesişimi denemeyi bozmuş olabileceği için bu bulgu ürün kusuru olarak yorumlanmadı; AND/XOR doğruluk görevi tamamlanmış sayılmadı.
- Aynı oturumda konsolda tekrarlanan `transformCallback` hataları görüldü; yalnızca mevcut oturumun gözlemidir. VPLAS için canlı oturum yok, yalnızca yayımlanmış kaynaklar kullanıldı.
- Değişenler: `research/references/related-tools.md`, `backlog.md`, bu günlük.
- Kontroller: güncel Pages landing, docs, playground ve quiz yolları HTTP **200/200/200/200**; `git diff --check` ve araştırma Markdown bağlantı kontrolü geçti. Ürün kodu değişmedi.
- Katılımcı kullanılmadı; kişisel bilgi, quiz sonucu veya süre toplanmadı.
- Kalan: aynı devre görevini CircuitVerse'te doğru kablo yerleşimiyle yeniden denemek ve VPLAS için erişilebilir canlı uygulama olup olmadığını araştırmak. İki üründe de öğrenme etkisi veya üstünlük sonucu yok.

## 2026-11-24 — Son üç güncellemenin dağıtım kaydı

- PR #14 (`0dcedc3`, research/privacy/mastery notları) ve PR #15 (`087ee9a`, geçersiz yerel `.bp` kaydını reddetme) `main`e alındı. PR #14 Pages run `45281277570`, PR #15 Pages run `45283762587` build ve deploy adımlarını başarıyla tamamladı.
- PR #15 yerel/PR CI kapıları: Node 27/27, Icarus Verilog scalar/hiyerarşik/vector oracle'ları (1.920 vector sonuç karşılaştırması), Jekyll ve Playwright 36/36. Dört canlı rota HTTP 200 verdi.
- Bozuk yerel kaydı doğrulama düzeltmesi kullanıcı verisini otomatik silmez; geçersiz kayıt uyarıyla reddedilip başlangıç devresi korunur.
- PR #16 (`901426a`, canlı CircuitVerse denemesi sınırları) CI'ı geçti; Pages run `45284677384` build ve deploy adımlarını başarıyla tamamladı. Yayın sonrası landing, docs, playground ve quiz HTTP **200/200/200/200** döndü.
- PR #17 (`1f7fe57`) bu metadata düzeltmesini yaptı; dağıtım ve canlı doğrulama aşağıdaki kayıtta tamamlandı.

## 2026-11-24 — Türkçe sayfa metadata düzeltmesi

- Canlı sayfa `<head>` incelemesinde Jekyll SEO Tag'in ürettiği title ve description ile layout'taki el ile yazılmış değerlerin yinelendiği; `og:locale` değerinin `en_US` olduğu görüldü.
- Resmî Jekyll SEO Tag rehberine göre `locale` yapılandırılabilir ve SEO etiketi title/description üretir. İki layout'taki yinelenen etiketler kaldırıldı, `_config.yml` için `locale: tr_TR` eklendi; `lang="tr"` korundu.
- Değişenler: `_config.yml`, `_layouts/default.html`, `_layouts/workbench.html`, `research/references/site-metadata.md`, `research/README.md`, `backlog.md`, bu günlük.
- Önceki Pages artifact'ında dört sayfada da 2 `<title>`, 2 description ve `og:locale=en_US` görüldü. Güncel canlı rotalar HTTP 200; bu kontrol hatanın eski yayında olduğunu kesinleştirdi.
- Yerel `bundle exec jekyll build` başarılı oldu. PR #17 Pages run `45286285879` build ve deploy adımları da başarılı tamamlandı.
- Canlı landing, docs, playground ve quiz rotalarında HTTP **200/200/200/200**; her sayfada tek `<title>`, tek description ve `og:locale=tr_TR` doğrulandı. Tam Pages artifact'ı ayrıca incelendi.

## 2026-11-24 — Mobil Devre Atölyesi dışa aktarma

- Bağımsız Playwright QA'sı 390 px görünümde `.cad-menu-item:nth-of-type(3)` kuralının üçüncü düğme olan `#export-bp` öğesini gizlediğini ve mobil dışa aktarma akışını engellediğini buldu. Üst araç çubuğundaki DOM sırası kontrol edildi; düzeltme yalnızca mobil `display:none` seçicisinden bu öğeyi çıkardı.
- `tests/e2e/playground.spec.mjs` içine 390×844 görünümde Dışa aktar düğmesinin görünürlüğünü ve `top.bp` dosyasının indirilmesini doğrulayan regresyon testi eklendi.
- Doğrulama: `npm run build:css`, Node testleri 27/27, Jekyll build ve Playwright E2E 37/37 geçti; hedefli mobil dışa aktarma testi ayrıca 1/1 geçti. PR CI durumu PR açılışında kaydedilecek.
- Değişenler: `assets/css/input.css`, derlenmiş `assets/css/site.css`, `tests/e2e/playground.spec.mjs`, `backlog.md`, bu günlük.
- PR #18 `a217bf3` yeşil CI sonrası `492a008` olarak birleştirildi. Pages run `45287278491` build ve deploy adımlarını başarıyla tamamladı.
- Canlı Playwright kontrolü 390×844 ölçüsünde `#export-bp` görünürlüğünü doğruladı ve `top.bp` indirmesini aldı; JavaScript hatası yok, document scroll width 390 px kaldı. Aynı smoke turunda landing, docs, playground ve quiz HTTP 200 döndü.
- Ekran görüntüsü `/tmp/ludus-mobile-export-live.png` yerel geçici QA kanıtıdır; öğrenci/quiz verisi kullanılmadı.


## 2026-11-24 — TÜBİTAK 2204-A çağrı ve kriter bağlantılarını yeniden kontrol etme

- Resmî 2026–2027 (58. yarışma) 2204-A sayfası canlı olarak yeniden kontrol edildi. Çağrı 23 Eylül 2026–4 Ocak 2027 tarih aralığını ve 4 Ocak saat 17.30 kapanışını koruyor.
- Sayfadaki ön değerlendirme PDF'si `on_degerlendirme_kriterleri_2025_web.pdf`, bölge/final PDF'si `sergi_kriterleri_2025_web.pdf`; erişilebilir formlardaki puan ağırlıkları 2027 sürümü olarak teyit edilmedi. Araştırma notlarına erişim tarihi ve sürüm belirsizliği eklendi.
- Kaynak: [resmî 2204-A çağrı sayfası](https://tubitak.gov.tr/tr/yarismalar/2204-lise-ogrencileri-arastirma-projeleri-yarismasi) ve sayfadaki kriter PDF bağlantıları.
- Değişenler: `research/tubitak/2027-2204-a.md`, `research/tubitak/evaluation-alignment-2027.md`, `backlog.md`, bu günlük. Ürün kodu ve katılımcı verisi yok.

## 2026-11-24 — Gece MVP kalite kontrolü

- Bağımsız içerik incelemesi canlı docs dizinini, kurs planını, altı dersi, kullanım rehberini ve blok kataloğunu kontrol etti; sayfa hatası, kırık içindekiler hedefi, kavram veya sıra hatası bulmadı. Denetlenenler: kapı tabloları, çok-bitli AND örneği, yarım toplayıcı, clock/yazmaç/X ve reset eşleşmesi.
- PR #15–20 arasındaki uygulama, deploy, mobil dışa aktarma, metadata ve TÜBİTAK kaynak doğrulama sonuçları; açık kanıt sınırlarıyla [`raports/overnight-quality-review-2026-11-24.md`](raports/overnight-quality-review-2026-11-24.md) raporunda toplandı.
- İnsan katılımcı veya kişisel veri kullanılmadı. Teknik testler öğrenme etkisi ölçümü sayılmıyor; CircuitVerse/VPLAS karşılaştırması ve okul izinli araştırma açık durumda.
- Değişenler: `raports/overnight-quality-review-2026-11-24.md`, bu günlük.


## 2026-11-24 — TÜBİTAK ÜYZ rehberi ve başvuru şeffaflığı

- Resmî ÜYZ rehberi proje başvuru sahipleri arasında öğrencileri de tanımlıyor. Kodlama yardımı doğrulama koşuluyla destekleyici kullanım; proje önerisinin hazırlanmasında önemli üretken katkı için beyan, AI ile üretilmiş görseller için belirtme öngörülüyor. Gizli/kişisel verilerin araçlara yüklenmemesi gerektiği ayrıca yazıyor.
- Bu genel TÜBİTAK desteği rehberinin 2204-A TYBS başvuru formundaki güncel sorusuna ve MVP geliştirme katkılarına nasıl uygulandığı bu taramada kesinleşmedi. Danışmanla başvuru öncesi doğrulama açık iş olarak eklendi. Görsel polish ile gerçek katkıyı saklama birbirinden ayrıldı.
- Kaynak: [TÜBİTAK Üretken Yapay Zekâ Rehberi sayfası](https://tubitak.gov.tr/tr/kurumsal/hakkimizda/uretken-yapay-zeka-rehberi), [rehber PDF](https://tubitak.gov.tr/sites/default/files/2025-09/UYZ_Rehberi-v02.pdf).
- Değişenler: `research/tubitak/2027-2204-a.md`, `research/tubitak/evaluation-alignment-2027.md`, `backlog.md`, `raports/overnight-quality-review-2026-11-24.md`, bu günlük.

## 2026-11-24 — Gece yayımlanan artifact doğrulaması

- PR #21, `348d2de` squash commit’iyle birleştirildi. GitHub Pages run `45289698880` build, Node 27/27, Icarus Verilog oracle'ları, Jekyll/Playwright 37/37 ve deploy adımlarının tamamını başarıyla bitirdi.
- Aynı run'ın `github-pages` artifact'ı `/tmp` altında açıldı ve Playwright bu tam artifact'a karşı Nix Chromium ile yeniden koşturuldu: 37/37 geçti. Yerel Node testleri de 27/27; geçici `nix shell nixpkgs#iverilog` ile scalar/vektör, hiyerarşik `.bp`, 1–32-bit, seeded devre ve register/reset oracle'ları geçti.
- Artifact görsel olarak 1440×1000 landing/docs, 1440×900 masaüstü atölye ve 390×844 mobil atölye ölçülerinde incelendi. Stil dosyaları, eğitim gezinmesi, bağlantı grafiği, sinyal görünümü ve mobilde araçlık değişken sırası yüklendi; temel çalışma alanında kesilme görülmedi. Geçici ekran görüntüleri `/tmp/ludus-*-review.png` altında.
- İlk yerel E2E denemesi sistem Chromium'unda `libglib-2.0.so.0` eksikliğiyle başlayamadı. Nix Chromium ile eski, önceki sürümden kalma `_site` klasörüne karşı deneme de eski ders URL'lerinde 404 verdi; bunu ürün hatası saymadım. CI'ın güncel artifact'ına yönlendirilen tam tekrar geçti. Depodaki `_site` değiştirilmedi.
- Canlı Pages smoke kontrolünde `/`, `/docs/`, `/playground/`, `/quiz/` ve altı ders rotası 10/10 HTTP 200, her birinde tek `<title>` döndürdü. `git diff --check` temiz ve çalışma ağacı temiz.
- İnsan katılımcı veya kişisel veri kullanılmadı. Kalan: MEB/okul/veli izinleri ve danışman kararı olmadan araştırma verisi toplama veya API'yi açma.
- Değişenler: `backlog.md`, bu günlük; ürün kodu değişmedi.

## 2026-11-24 — Tarayıcı favicon 404 düzeltmesi

- Canlı tarayıcıda kök `https://nec0ti.github.io/favicon.ico` isteğinin 404 olduğu görüldü; dört ürün rotası ve uygulama etkileşimleri çalışıyordu, başka ağ/JavaScript hatası yoktu.
- Var olan marka işaretini 32×32 vektör favicon olarak kullanan `assets/favicon.svg` eklendi. Varsayılan ve tam ekran Devre Atölyesi layout'larına `relative_url` üzerinden bağlandı.
- `tests/e2e/visual.spec.mjs` iki layout'ta da favicon URL'sini alıp `fetch` ile 200 döndüğünü kontrol ediyor. PR #23'ün ilk tam CI run'ı `45291562074`: Node 27/27, Icarus oracle, Jekyll build ve Playwright 38/38 başarılı.
- PR #23 `97056b0` ile birleştirildi ve Pages run `45292033268` başarılı. Canlı `https://nec0ti.github.io/ludus-circuitus/assets/favicon.svg` `image/svg+xml` ve HTTP 200 döndü. Doğrudan Playwright taramasında landing, docs, atölye ve quiz açıldı; önceden görülen favicon 404'ü ve diğer ağ/JavaScript hataları tekrar oluşmadı.
- Değişenler: `_layouts/default.html`, `_layouts/workbench.html`, `assets/favicon.svg`, `tests/e2e/visual.spec.mjs`, `backlog.md`. Katılımcı veya kişisel veri kullanılmadı.

## 2026-11-24 — CircuitVerse görev denemesinin yeniden kaydı

- Misafir arayüzünde palette sürükleme ve AND/XOR/Output yerleşimi doğrulandı. Başlangıç 00 görünümünde iki çıkış 0/0 gösterdi; diğer vektörler, ortak girişlerin dallandırılması ve iki bağımsız yolun aynı devrede doğru çalışması kesinleştirilemedi.
- Yanlışlıkla Button öğesinin kullanıldığı belirlendi; CircuitVerse'ün resmî rehberine göre Button yalnız basılıyken HIGH, Input tıklamayla LOW/HIGH değiştirir. Input ile sonraki deneme özellik paneli rehber katmanına takıldı. Rehberdeki Ctrl tel dalı adımı bir sonraki kontrollü UI denemesi için not edildi.
- `transformCallback` konsol mesajları ve bir 401 yanıtı iki tarama oturumunda da görüldü; bu, tek başına ürün kusuru iddiası değildir. Katılımcı/veri yok.
- Sonuç hâlâ açık: Ludus'un aynı görevde canlı rakibe göre üstünlüğü/özgünlüğü kanıtlanmadı. Ayrıntı ve resmî UI yönergeleri: `research/references/related-tools.md`.
- Değişenler: `research/references/related-tools.md`, `backlog.md`, bu günlük.

## 2026-11-24 — Bağlantı durumu metni

- Mobil dokunmatik QA'sında iki port seçimiyle bağlantı kurulmasına rağmen `#sim-status` satırında çıkıştan giriş seçme yönergesi kalıyordu. `connectPort()` içindeki başarılı bağlantı yolu, mevcut erişilebilir duyuru yardımcısıyla “Bağlantı eklendi.” mesajını gösteriyor; geçersiz bağlantıdaki hata yolu değişmedi.
- Mevcut blueprint oluşturma/kaydetme E2E'sine başarılı bağlantı sonrası durum metnini doğrulayan tek regresyon beklentisi eklendi. Bağımsız inceleme `#sim-status` rol/status live region kullanımını uygun buldu ve diğer çağrı noktası/fixture ihtiyacı olmadığını doğruladı.
- Yerel kontroller: Node **27/27**, Icarus Verilog scalar/hiyerarşik/vector oracle'ları başarılı, güncel Pages artifact'ına uygulanan Playwright E2E **38/38** ve `git diff --check` başarılı. Playwright sistem Chromium'u eksik `libglib-2.0.so.0` nedeniyle açılamadı; Nix Chromium ile aynı E2E tekrarı geçti.
- PR #26 `d29c018` ile birleştirildi. CI/Pages run `45296241658` build ve deploy adımlarını başarıyla bitirdi.
- Canlı 390×844 Playwright doğrulamasında atölye HTTP 200, başlangıç durumu port seçme yönergesi, bağlantı sonrası “Bağlantı eklendi.”, üretilen Verilog ve sıfır `pageerror` doğrulandı.
- Değişenler: `assets/js/playground.mjs`, `tests/e2e/playground.spec.mjs`, `backlog.md`, bu günlük. Kullanıcı verisi veya ağ API'si yok.

## 2026-11-24 — CircuitVerse aynı görev yeniden denemesi

- Canlı CircuitVerse misafir arayüzünde ilk kullanım Properties paneli kapatıldı. Ayrı Input ve Button palette bileşenleri görüldü; iki Input, XOR, AND ve iki Output tuvale sürüklendi.
- Bu oturumdaki kablo etkileşiminden sonra tam devrenin bağlantıları güvenilir biçimde doğrulanamadı; doğruluk tablosu alınmadı. Bu nedenle karşılaştırma işini kapatmadım ve CircuitVerse'e ait hata iddiası üretmedim.
- Birden çok `transformCallback` console hatası gözlendi, fakat bunların görev başarısızlığına neden olduğunu göstermedim. Misafir oturumu dışında hesap, insan katılımcı veya veri yok.
- Değişenler: `research/references/related-tools.md`, `backlog.md`, bu günlük. Ürün kodu değişmedi.

## 2026-11-24 — 2204-A Proje Rehberi ve TYBS beyan yeniden kontrolü

- TÜBİTAK'ın resmî 2026–2027 çağrı sayfasından güncel Proje Rehberi PDF'si indirildi ve basılı ss. 61–63 metni incelendi. §2.3 insan davranışı deneyleri için bilgilendirme, gönüllü yazılı onam ve etik kurul iznini; anketler için gönüllülük, kurum izni, reşit olmayan öğrencilere veli onayı ve gizlilik koşullarını anlatıyor. Çağrı sayfası MEB paydaşlarını kapsayan araştırmada MEB Araştırma Uygulama İzin Belgesini istiyor.
- Aynı sayfanın TYBS kılavuzu bağlantısı dosya adı 2025–2026 olan 2026 TYBS kılavuzuna gidiyor. §2.4, başvuru ana sayfasında KVKK aydınlatma metni ve “Yapay Zekâ kullanım beyanı” adımı bulunduğunu belirtiyor. Genel beyan adımı doğrulandı; 2027 formunun tam metni/seçenekleri ve bu ekibin yapay zekâ katkısına uygulanma biçimi doğrulanmadı.
- MEB öğrenci başvurusu TTKB kılavuzundaki etik kurul belgesi istisnasıyla TÜBİTAK Proje Rehberindeki insan deneyi koşulu arasındaki kapsam, kısa öğrenme quizine göre danışman/izin merciiyle teyit edilmek üzere açık backlog'a taşındı. İzin/onam olmadan uygulama ve veri toplama yapılmadı.
- Değişenler: `research/tubitak/2027-2204-a.md`, `research/tubitak/evaluation-alignment-2027.md`, `notes.md`, `backlog.md`, bu günlük. Resmî kaynaklar: [çağrı ve proje rehberi](https://tubitak.gov.tr/tr/yarismalar/2204-lise-ogrencileri-arastirma-projeleri-yarismasi), [bağlı TYBS kılavuzu](https://tubitak.gov.tr/sites/default/files/2025-10/tybs_basvuru_kilavuzu_2025-2026_son_0.pdf).

## 2026-11-24 — Güncel Pages artifact doğrulaması ve yakın araçlar

- PR #29 (`c1310db`, 2204-A etik/TYBS kaynak güncellemesi) build kontrolünü geçti; merge sonrası main Pages run `45299489446` build ve deploy adımlarını başarıyla tamamladı.
- Güncel Pages artifact'ı Nix Chromium ile çalıştırılan Playwright E2E'de **38/38** geçti. `npm test` **27/27**; `nix shell nixpkgs#iverilog -c npm run test:verilog` scalar/hiyerarşik/vektör oracle'larını, 1.920 vektör karşılaştırmasını dâhil, geçti. Landing/docs/workbench/quiz canlı rotaları **200** döndü.
- Canlı screenshot QA'sında 1440×900 landing/docs/atölye ile 390×844 atölye incelendi. Dört rota 200; mobil genişlik 390 px'de yatay overflow yok; tarayıcı `pageerror` yok. Görüntüler geçici `/tmp/ludus-*-live.png` dosyalarıdır.
- İlk yerel E2E denemesi eski `_site` içeriğine karşı çalıştığı için eski docs bağlantı 404'leri üretti; yeni CI artifact'ı ayrı worktree'ye açıp yeniden çalıştırınca tüm 38 test geçti. System Chromium yolu da açıkça Nix Chromium olarak verildi. `npm run build:css` başarılı; bu makinede `bundle` komutu olmadığından yerel Jekyll build'i ayrıca çalıştırılamadı; güncel Jekyll/CI build ve Pages deploy başarılıydı.
- Playwright ile HDLBoard canlı Verilog half-adder görevi SW0/SW1→LED eşlemesinde dört giriş vektöründe doğru çalıştı. VeriSim Gate-Level Half Adder örneği dört sonuç ve VCD/waveform akışı verdi. Denenen canlı akışlarda düzenlenebilir blok şeması görülmedi; ayrıntı ve sınırlamalar `research/references/related-tools.md` içinde.
- Değişenler: `research/references/related-tools.md`, `notes.md`, `backlog.md`, bu günlük. Araç incelemelerinde insan katılımcı veya kişisel veri kullanılmadı.

## 2026-11-24 — Eğitim aracı çevre taraması ve görsel QA geri bildirimi

- Kaynak/arayüz taramasına Verilog Labs, HDLPath ve ChipXpert Lab eklendi. Verilog Labs'ın sayaç örneğinde kod+testbench+çıktı/waveform+ders sorusu; HDLPath'te adaptif problem paneli görüldü. İki half-adder problemi de canlı dört vektör karşılaştırmasına açılamadı. ChipXpert özellikleri ürün sayfasından kaydedildi, çalıştırılmadı.
- VeriSim README'si sentezlenmiş gate-level ve RTL şema görünümünü de açıkladığı için karşılaştırma notu düzeltildi: kullanıcı çizimi kaynak blok grafiğinin denenen akışta görünmemesi, aracın başka şematik görünümü olmadığı anlamına gelmez.
- Bağımsız görsel incelemesi landing/docs, masaüstü atölye ve mobil atölyede hizalama, tema, taşma veya kullanılabilirlik bloklayıcısı bulmadı. İzleme notu: 390 px'de blok metinleri küçük olabilir; yakınlaştırma mevcut. Ürün kodu değiştirilmedi.
- Kaynak ve katkı sınırı `research/references/index.md`, `research/references/related-tools.md`, `research/measurement/learning-study.md`, `notes.md`, `backlog.md` ve [`raports/overnight-quality-review-2026-11-24.md`](raports/overnight-quality-review-2026-11-24.md) içine işlendi. `git diff --check` geçti. İnsan katılımcı veya veri kullanılmadı.

## 2026-11-24 — Araştırma PR #31 ve son Pages yayını

- PR #31 (`a07429e`, ek Verilog araçları ve ölçüm planı güncellemesi) CI build run'ı `45302122322` ile geçti ve `a7f3d28` olarak main'e birleştirildi.
- Main Pages run `45302304568` build/deploy adımları başarılı tamamlandı. Canlı landing, docs, playground ve quiz rotaları tekrar HTTP 200 verdi.
- Araştırma özgünlük/öğrenme etkisi sonucu oluşturmadı; aynı görev karşılaştırması, danışman onayı ve izinli öğrenme ölçümü açık kalıyor.

## 2026-11-24 — CircuitVerse son anonim görev denemesi ve PR #32 yayını

- PR #32 (`b1de899`) build/E2E run `45302632818` başarıyla geçti. Main Pages run `45302934279` build ve deploy'u başarıyla bitirdi; landing, docs, playground ve quiz HTTP 200 verdi.
- CircuitVerse'ün resmî Input, wiring ve build yönergelerini izleyerek Button yerine iki Input ile XOR, AND ve iki Output yerleştirildi. Port kabloları ve Ctrl junction adımı denendi; A/B yolları güvenilir biçimde fan-out edilemedi. Dört giriş vektörü ölçülmedi, varsayılan değerler sonuç sayılmadı.
- Console `transformCallback` TypeError'ları görüldü ancak sebep/etki kanıtlanmadı; CircuitVerse kusuru veya Ludus avantajı iddiası yok. Anonim oturumda katılımcı/veri kullanılmadı.
- Değişenler: `research/references/related-tools.md`, `notes.md`, `backlog.md`, bu günlük ve kalite raporu. `git diff --check` yapıldı; ürün kodu değişmedi. Canlı aynı-görev karşılaştırması açık kalıyor.

## 2026-11-24 — Devre Atölyesi klavye erişimi

- Blok kartları artık klavyeyle odaklanabilir; Enter/boşluk seçer, yön tuşları seçili blok(lar)ı bir 20 px grid adımı taşır, Delete siler. Odak kartlar yeniden oluşturulurken korunur ve silme sonrası kalan bloğa/tuvale taşınır; görünür focus halkası eklendi.
- Regresyon: yeni Playwright testi tek başına ve tam E2E takımında **39/39** geçti (güncel Pages artifact'ı üzerine yerel kaynak JS/CSS kopyalanarak, Nix Chromium ile). Node **27/27**, CSS build, Icarus scalar/hiyerarşik/vector ve 1.920 vektör karşılaştırması, `node --check` ve `git diff --check` geçti.
- Bağımsız kaynak incelemesi iç içe buton/select/port davranışında belirgin regresyon veya odak tuzağı bulmadı. PR #34 (`a0610e3`) build run `45304445007` tam CI ile geçti ve birleştirildi; Pages run `45304613058` başarılı deploy etti.
- Canlı Pages'te Nix Chromium/Playwright ile açılmış atölyede `focus-visible` halka 2 px, Enter seçimi, ok tuşuyla 20 px hareket, Delete ile silme, boşlukla seçim ve sıfır `pageerror` doğrulandı. Dört canlı rota HTTP 200 verdi.
- Tam ekran okuyucu/sesli kullanım ve tüm arayüz boyunca klavye turu yapılmadı; bu kontrol çekirdek blok akışıyla sınırlıdır. Atölye değişikliği blueprint/internet verisini sunucuya göndermez.
- Değişenler: `assets/js/playground.mjs`, `assets/css/input.css`, derlenmiş `assets/css/site.css`, `tests/e2e/playground.spec.mjs`, `backlog.md` ve bu günlük. Yerel CSS/Node/Icarus/E2E ve `git diff --check` sonuçları yukarıda.

## 2026-11-24 — Geçmiş 2204-A yazılım projeleri taraması

- TÜBİTAK'ın 2026 Konya Bölge Sergisine davet edilenler PDF'sinde 95–100 kayıt numaralı altı `YAZILIM` alanı projesi ve bunların tematik etiketleri gözlendi. İsimler/başvuru numaraları araştırma notuna kopyalanmadı.
- Listede başlık/özet bulunmadığı için Verilog/FPGA/eğitim benzerliği belirlenemedi; geçmişte aynı projenin bulunmadığı sonucu çıkarılamaz. Bu sınırlı kanıt ve kaynak `research/tubitak/2026-konya-software-scan.md`, kaynak indeksine ve `notes.md`'ye eklendi.
- Doğrulama: resmî TÜBİTAK PDF ve çağrı sayfası okundu; `git diff --check` geçti. Yeni proje/özgünlük iddiası veya öğrenci verisi üretilmedi.

## 2026-11-24 — Temel dersler için sayfa içi öz kontrol

- Dijital sinyaller, mantık kapıları, yarım toplayıcı ve paralel yollar derslerine klavyeyle kullanılabilen çoktan seçmeli mini alıştırmalar eklendi. Yanlış yanıtta açıklayıcı ipucu, doğru yanıtta kısa gerekçe gösteriliyor; seçenek değişince eski geri bildirim siliniyor. Yanıtlar DOM içinde değerlendirilir; ağ isteği, localStorage ve sessionStorage kullanımı yoktur.
- Bölüm bağlantıları ve yaklaşık süreler eklendi. Temel kurs 18'den 22 dakikaya, rehber toplamı 44'ten 48 dakikaya güncellendi. Quiz/araştırma ölçüm akışı değiştirilmedi; bu alıştırmaların öğrenme etkisi veya ölçme geçerliği kanıtlanmış değildir.
- Yerel kontroller: Node **27/27**, CSS build, `node --check`, Playwright Chromium smoke'ta Space/Tab/Enter, yanlış/doğru yanıt, geri bildirim temizleme, sayfa hatası olmaması ve 320 px taşmasız görünüm geçti. CI Jekyll artifact'ında docs E2E **9/9**; yerel suite 320/390/768 px, dört ders, klavye akışı, depolama 0 ve yazan istek 0 doğruladı.
- PR **#37** final build `45309166828` Node, Icarus, Jekyll ve tüm Playwright suite kapılarından geçti. `8713ef7` merge'i sonrası Pages run `45309389309` build/deploy başarılı tamamlandı. Canlı dört ders rotasında yanlış/doğru geri bildirim, 390 px genişlik, depolama 0, yazan istek 0 ve sıfır sayfa hatası doğrulandı. Bağımsız görsel inceleme gerçek 1440/390 px Jekyll artifact'ında hizalama, okunabilirlik ve taşma bloklayıcısı bulmadı.
- Değişenler: `_layouts/default.html`, `assets/js/docs-practice.mjs`, `assets/css/input.css` ve build çıktısı, dört ders ve kurs haritası, `tests/e2e/docs.spec.mjs`, bu kayıtlar. Tam ekran okuyucu denetimi yapılmadı.

## 2026-11-24 — Verilog Labs'te aynı half-adder görevinin doğrulanması

- Anonim tarayıcı oturumunda Verilog Labs → Part 1: adders → Half adder: dataflow açıldı. Verilog editörüne `assign sum = a ^ b;` ve `assign carry = a & b;` girildi, `Run` çalıştırıldı.
- Ürünün görünür testbench'i `i=0..3` döngüsüyle dört ikili girişi uyguluyor ve `{carry,sum}` değerini `a+b` ile karşılaştırıyor. Konsol sırasıyla `00 → sum 0/carry 0`, `01 → 1/0`, `10 → 1/0`, `11 → 0/1` gösterip `PASS: all 4 input combinations correct` yazdı. Sayfanın görünür Learn/Check akışı kod, testbench, simülasyon, waveform ve quiz içeriyor.
- Bu görevde görülen diyagram sabit açıklama görseliydi; kullanıcının yerleştirip bağladığı kaynak blueprint ve bu grafikten kod üretimi görülmedi. Bu sınırlı gözlem Ludus'un benzersizliği, üstünlüğü veya öğrenme etkisini kanıtlamaz. Aynı göreve dair diğer araç bulguları ve kaynak [`research/references/related-tools.md`](research/references/related-tools.md) içinde güncellendi.
- Canlı gözlemde hesap, katılımcı veya kişisel veri kullanılmadı. Değişenler: ilgili araç kaydı, `notes.md`, `backlog.md`, bu günlük ve gece raporu. `git diff --check` geçti; ürün kodu değişmedi.

## 2026-11-24 — Altı temel dersin tamamında öz kontrol

- Saat/yazmaç dersi, yazmaç başlangıçta 0 iken D saat kenarından önce 1'e değiştiğinde Q'nun 0 kalmasını soruyor. Bloktan Verilog'a dersi, XOR toplam çıkışının `assign sum = a ^ b;` eşlemesini soruyor. İki form da yanlış yanıt için kısa bir ipucu ve doğru yanıt için gerekçe verir.
- Kurs haritası 50 dakika olarak, Temeller grubu 24 dakika olarak güncellendi. Altı dersin kart, yan menü ve sayfa okuma süreleri aynı; her içerik sayfasının TOC'sinde öz kontrol bağlantısı var.
- Bağımsız teknik/içerik incelemesi soru cevaplarını, başlangıç düzeyini ve süre eşleşmesini doğru buldu. PR #39 CI build/Jekyll/Icarus/tüm Playwright suite geçti (`45310559485`); CI artifact'ına karşı docs E2E **9/9**, altı ders klavye/yanlış/doğru akışı ve 320/390/768 px taşmasızlığı doğrulandı. Gerçek artifact'ın 1440/390 px görünüm incelemesinde kartlar ve seçenek sarımı geçti. O sırada main merge/deploy doğrulaması henüz bekliyordu; sonrasında PR `bd4d562` ve Pages run `45311425041` ile tamamlandı.
- Değişenler: `_includes/docs-nav.html`, iki ders, `docs/index.html`, `tests/e2e/docs.spec.mjs`, `backlog.md` ve bu günlük. Yeni veri saklama/gönderme yolu eklenmedi. Tam ekran okuyucu denetimi yapılmadı.

## 2026-11-24 — Ana yayın kaydı ve 2204-A geçmiş başlık taraması

- PR #39 (`bd4d562`) `main` dalında. Pages run [`45311425041`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45311425041) başarıyla tamamlandı. Canlı altı ders rotası 200 döndü; sayfadaki/menüdeki süreler 4/4/4/3/4/3 dakika, kurs toplamı 50 dakika. 390 px görünümde taşma yok; her derste yanlış→yeniden dene→doğru akışı çalıştı. `localStorage`/`sessionStorage` boş; yazan ağ isteği ve JavaScript hatası yok.
- Resmî 2025 derece PDF'inin Konya bölümündeki üç Yazılım başlığı (Sinapsis Vision, SmartRun ve TİDAP) gözden geçirildi; başlık düzeyinde Verilog/FPGA öğretimi görünmüyor. 2026 Konya davet PDF'inde altı Yazılım kaydı var, başlık/özet yok. Bulguların kapsamı ve özgünlük iddiası oluşturmadığı sınırı `research/tubitak/past-award-title-scan.md` içinde.
- Resmî kaynaklardan başlık/alan/sonuç bilgisi kullanıldı; kişi adı, okul adı veya başvuru numarası araştırma notlarına taşınmadı. Öğrenci katılımcı veya veri kullanılmadı.
- Değişenler: `backlog.md`, `backloglog.md`, `notes.md`, `research/references/index.md`, yeni geçmiş başlık tarama notu ve gece kalite raporu. `git diff --check` geçti; PR #40'ın tam CI ve yayın sonucu aşağıdaki kayıtta.

## 2026-11-24 — 2024 Konya 2204-A derece başlıkları taraması

- TÜBİTAK'ın 2024 resmî sonuç PDF'inde Konya bölgesi/Yazılım ana alanında üç derece başlığı bulundu: 3D Pulmosim, fMRI/derin öğrenme ile iletişim ve TellCord ses ayırma modeli. Üçünün de tematik alanı Yapay Zekâ; başlıklar dijital mantık/Verilog eğitimiyle doğrudan örtüşmüyor.
- 2024 resmî davet istatistiği yalnızca ana alan/bölge adetlerini verir, proje başlıklarını değil. Bulgular 2024–2025 derece listelerinde toplam altı başlığın sınırlı taramasıdır; bütün başvuru arşivi veya özgünlük kanıtı değildir.
- Kaynak notlarına yalnızca başlık, ana alan, tematik alan ve derece bilgisi eklendi; öğrenci/danışman adı, okul ve başvuru numarası aktarılmadı. İnsan katılımcı/verisi yok.
- Bağımsız kaynak incelemesi üç başlığın alan, tema ve derece sırasını doğruladı; başlıktan çıkarılamayan “cerrahi eğitim” ifadesi simülasyon/yardım olarak daraltıldı. `git diff --check` geçti; tam PR CI bekleniyor.
- Değişenler: `research/tubitak/past-award-title-scan.md`, `research/references/index.md`, `notes.md`, `backlog.md`, `backloglog.md`, gece kalite raporu.
## 2026-11-24 — Ders kapsamı ve başlangıç durumu tutarlılığı

- Bağımsız ikinci içerik incelemesi iki küçük karışıklık buldu: dersin “tek bit” çerçevesinin yanında 4-bit örneklerin ileri düzey not olarak işaretlenmemesi ve yazmaç sorusunda 0 değerinin resetten geldiğinin belirtilmemesi.
- Dijital Sinyaller sayfasında çok bitli sinyaller “Biraz ileri” olarak ayrıldı; Mantık Kapıları sayfasındaki 4-bit AND örneği isteğe bağlı ileri notu oldu. Yazmaç alıştırması reset uygulanıp bırakılmış durumu açıkça belirtiyor. Üç metin için Playwright içerik regresyonları eklendi.
- PR #40 (`c355460`) için Node, Icarus Verilog, Jekyll ve Playwright tam CI geçti; E2E **40/40**. PR `b00df83` olarak birleştirildi, Pages run `45312962052` build/deploy ile başarılı.
- Güncel canlı sayfa için Chromium/Playwright ile altı ders rotası kontrol edildi: tümü 200; yanlış yanıt/yeniden dene/doğru yanıt akışı çalıştı; reset açıklaması, ileri düzey etiketleri, 390 px taşmasızlık ve boş local/session storage doğrulandı. Yazma isteği ve page error yok.
- `git diff --check` geçti. İnsan/veri toplama yok.
- Değişenler: `docs/dijital-sinyaller.md`, `docs/mantik-kapilari.md`, `docs/saat-yazmac.md`, `tests/e2e/docs.spec.mjs`, `backlog.md`, bu günlük ve gece kalite raporu.

## 2026-11-24 — 2024 Konya 2204-A derece başlıkları taraması

- TÜBİTAK'ın 2024 resmî sonuç PDF'inde Konya bölgesi/Yazılım ana alanında üç derece başlığı bulundu: 3D Pulmosim, fMRI/derin öğrenme ile iletişim ve TellCord ses ayırma modeli. Üçünün de tematik alanı Yapay Zekâ; başlıklar dijital mantık/Verilog eğitimiyle doğrudan örtüşmüyor.
- 2024 resmî davet istatistiği yalnızca ana alan/bölge adetlerini verir, proje başlıklarını değil. Bulgular 2024–2025 derece listelerinde toplam altı başlığın sınırlı taramasıdır; bütün başvuru arşivi veya özgünlük kanıtı değildir.
- Kaynak notlarına yalnızca başlık, ana alan, tematik alan ve derece bilgisi eklendi; öğrenci/danışman adı, okul ve başvuru numarası aktarılmadı. İnsan katılımcı/verisi yok.
- Değişenler: `research/tubitak/past-award-title-scan.md`, `research/references/index.md`, `notes.md`, `backlog.md`, `backloglog.md`, gece kalite raporu. `git diff --check` ve bağımsız kaynak incelemesi bekleniyor.

## 2026-11-24 — 2024 başlık taraması kaynak ve yayın kaydı

- Bağımsız inceleme, resmî 2024 PDF'inde kayıtlı üç Konya/Yazılım başlığının adını, tematik alanını ve derece sırasını doğruladı. Başlıktan çıkarılamayan “cerrahi eğitim” ifadesi çıkarılıp “simülasyonu ve yardım” olarak daraltıldı; kişi/okul/başvuru bilgisi notta yer almıyor.
- PR #42 (`b95c0f8`) yeşil tam CI ile merge edildi. CI run `45314389986`: Node, Icarus Verilog, Jekyll ve Playwright **40/40 E2E** geçti. Main Pages run `45314541714` build ve deploy adımlarıyla başarılı tamamlandı.
- Root `main` dalı `origin/main` üzerine fast-forward edildi; çalışma ağacı temizdi. Bu kayıt güncellemesi ayrı PR'da tutuluyor.
- Araştırmanın sınırı değişmedi: yalnız erişilebilir 2024–2025 Konya derece başlıkları (altı proje) incelendi; 2026 Konya listesinde Yazılım başlıkları görünmüyor. Tüm başvurular, rapor içerikleri, başka bölgeler/yıllar incelenmedi; özgünlük veya “ilk/tek” sonucu yok.
- Değişenler: `backlog.md`, `backloglog.md`, `raports/overnight-quality-review-2026-11-24.md`. `git diff --check` ve markdown/Jekyll/CI kontrolü bu kayıt PR'ında çalışacak. İnsan katılımcı veya veri kullanılmadı.
## 2026-11-24 — İş panosu durumlarını sadeleştirme

- `backlog.md` içindeki tamamlanmış 20'den fazla madde “Devam ediyor”/“Sıradaki işler” altında görünüyordu. Geçmişi kaybetmeden açık danışman kararları, izin/veri koruma işleri, sınırlı araştırma işleri ve son sürüm kanıtı olarak yeniden düzenlendi; bitmiş görevlerin ayrıntısı bu dosyada kaldı.
- Açık insan kararları tamamlandı gibi işaretlenmedi: danışman, örneklem, ölçüm aracı, MEB/etik sınıflandırması, KVKK sorumlusu ve AI beyanı bekliyor. API ve katılımcı verisi açılmadı.
- `git diff --check` geçti. Referans alınan son main doğrulaması CI `45315138623` içinde Node, Icarus Verilog, Jekyll ve Playwright **40/40 E2E**; Pages run `45315138623` başarılı ve üç ana rota HTTP 200. Bu görev yalnız kayıt düzenidir, ürün/test davranışı değiştirmez.
- Değişenler: `backlog.md` ve bu günlük. PR CI merge öncesi tekrarlanacak.
## 2026-11-24 — 2023 Konya bölgesi Yazılım derece başlıkları

- TÜBİTAK'ın 2023 resmî bölge sonuç PDF'inde Konya bölgesi/Yazılım kayıtlarının üç başlığı ve derecesi incelendi: OCR tabanlı öğrenci değerlendirme sistemi (1.), beyin kanaması analizi (2.) ve tweet duygu/düşünce analizi (3.). İlk başlık eğitimle genel anlamda ilişkilidir; hiçbirinde başlık düzeyinde Verilog/dijital mantık eğitimi görülmüyor.
- Bağımsız inceleme PDF sıraları 376–378'i doğruladı ve bölge adı ile il sütununun ayrı olduğunu vurguladı. Not yalnız başlık/alan/tema/derece içeriyor; okul, kişi ve başvuru kimliklerini eklemedim.
- Sonuç notu 2023–2025 Konya bölgesi derece listelerinde toplam dokuz Yazılım başlığına genişledi. Tam raporlar, derece almayan başvurular, diğer bölgeler ve başlıksız 2026 Konya kayıtları bu sonuçtan dışarıda; özgünlük iddiası yok.
- Değişenler: `research/tubitak/past-award-title-scan.md`, `research/references/index.md`, `notes.md`, `backlog.md`, `backloglog.md`, gece kalite raporu. `git diff --check` geçti; CI/Pages PR ile doğrulanacak. İnsan katılımcı veya veri kullanılmadı.
## 2026-11-24 — Geçmiş yarışma PDF bağlantılarının erişim kontrolü

- `curl -I` ile TÜBİTAK'ın 2023, 2024, 2025 ve 2026 başlık/davet PDF'leri ile 2024 davet istatistik PDF'si kontrol edildi; tümü doğrudan 404 döndürdü. Web arama dizininde bazı eski PDF metin parçaları hâlâ görünüyor, fakat bu bugün indirilebilir birincil dosya değildir.
- Önceki notlardaki dokuz 2023–2025 başlığı, altı 2026 yazılım kaydı ve tematik etiket bulguları silinmedi; mevcut kaynak sınırlaması eklendi. Başvuruda kullanmadan önce kalıcı resmî kaynağı yeniden bulma işi açık kaldı. Bu arşiv taraması özgünlük kanıtı değildir.
- Değişenler: `research/tubitak/past-award-title-scan.md`, `research/tubitak/2026-konya-software-scan.md`, `research/references/index.md`, `notes.md`, `backlog.md`, gece kalite raporu ve bu günlük. `git diff --check` geçti; önceki sürümün CI/Pages kapıları run `45316552886` ile başarılı (40/40 E2E). Bu kayıt değişikliği CI/Pages PR'ında tekrarlanacak. Katılımcı verisi yok.


## 2026-11-24 — Geçmiş derece kayıtları için alternatif MEB teyidi

- TÜBİTAK'ın kayıtlı 2023–2026 sonuç/davet PDF adresleri doğrudan 404 verdiğinden Konya İl MEM kaynakları tarandı. Erişilebilir Temmuz 2024 AR-GE bülteni TellCord başlığı ve bölge üçüncülüğünü; 2025 ödül töreni duyurusu TİDAP'ın Yazılım alanında bölge üçüncülüğünü doğruluyor.
- Bu iki kurum kaynağı yalnız ilgili birer kaydı kısmen destekliyor; 2023/2024/2025 tam listelerini veya 2026 başlıklarını geri getirmiyor. Özgünlük iddiası ve tam tarama sonucu hâlâ açık sınırlı kanıt olarak tutuluyor.
- Değişenler: geçmiş başlık taraması, kaynak haritası, notes/backlog, gece kalite raporu ve bu günlük. `git diff --check` CI öncesi çalıştırılacak. İnsan/veri katılımcısı kullanılmadı.


## 2026-11-24 — 2026 Konya sonucu için yerel MEM teyidi

- Meram İlçe MEM'in 2026 2204-A duyurusu Yazılım kategorisinde bir bölge üçüncülüğünü bildiriyor ancak proje başlığını vermiyor. Bu, 2026 başlıksız davet listesine yalnız kategori/derece teyidi ekliyor; aynı projeyi eşleştirme veya içerik benzerliği çıkarımı yapılamıyor.
- Kaynak sınırı `research/tubitak/2026-konya-software-scan.md`, kaynak haritası ve notes/backlog'a işlendi. Katılımcı/okul kimlikleri aktarılmadı; kişi verisi araştırma notuna kopyalanmadı. `git diff --check` ve PR CI bekleniyor.


## 2026-11-24 — 2023–2024 sonuç PDF'lerinin tarihli arşiv kopyaları

- TÜBİTAK'ın doğrudan PDF GET URL'leri 404 verdi; Internet Archive CDX üzerinden 2023 (07.04.2023) ve 2024 (16.04.2024) resmî derece PDF snapshotları bulundu. İki PDF indirildi, `%PDF` imzası ve SHA-256 ile doğrulandı; hash ve snapshot URL'leri kaynak notuna eklendi.
- 2025 derece PDF'i ve 2026 Konya davet PDF'i için aynı CDX sorgusunda snapshot bulunmadı. 2024 davet istatistikleri için katalogda 200 snapshot kaydı görüldü, ancak bu denemede indirme zaman aşımına uğradı; içeriği doğrulanmış diye işaretlenmedi.
- Bu üçüncü taraf arşiv kopyaları yaşayan TÜBİTAK kaynağı değildir; rapor/başvuruda arşiv tarihi ve erişim sınırı belirtilmeli. Değişenler: geçmiş tarama, kaynak haritası, 2026 tarama uyarısı, notes/backlog, kalite raporu ve bu günlük. `git diff --check` CI öncesi çalıştırılacak; insan katılımcı/verisi kullanılmadı.

## 2026-11-24 — Pages workflow concurrency incelemesi

- PR #47'nin test workflow'u ve ana dal Pages workflow'u aynı global `pages` concurrency grubunu kullanıyordu. PR #48 açılınca çalışan main dağıtım run'ı `45318637625` iptal edildi; PR #48'in kendi testleri yeşil olsa da dağıtım kapısı kesildi.
- Çözüm: grubu `${{ github.workflow }}-${{ github.ref }}` yapıp aynı ref'teki eski run'ları iptal etme davranışını koru. Böylece güncel PR testleri main branch run'larını iptal etmemeli; değişikliği PR testinde ve merge sonrası Pages run'ında doğrula.
- Değişenler: `.github/workflows/pages.yml`, `backlog.md` ve bu günlük. `git diff --check` geçti. PR #49 (`db10412`) tam CI run `45320410289` ile geçti. Yeni main run `45320584351` Jekyll, Node, Icarus Verilog, Playwright E2E ve Pages deploy adımlarını başarıyla tamamladı. Sonrasında landing/docs/playground HTTP 200 doğrulandı; çalışma ağacı temiz.

## 2026-11-24 — En son Pages yayın kanıtını kaydetme

- `backlog.md` içindeki son sürüm satırı PR #50 (`f781ff1`) ve onu izleyen main Pages run `45321050779` ile güncellendi. PR #50 CI `45320899184` başarılıydı; Pages run build/deploy adımlarını tamamladı ve tanıtım/docs/atölye rotaları HTTP 200 döndü.
- Yalnızca proje kayıtları değişti; ürün kodu ve araştırma yöntemi değişmedi. `git diff --check` ve diff kapsamı kontrol edildi. PR CI merge öncesinde yeniden çalışacak.
- Açık kalanlar aynı: öğrenme etkisi, karşılaştırma yöntemi, danışman, MEB/etik sınıflandırması ve veri koruma onayı.

## 2026-11-24 — 2204-A ve MEB izin koşullarını yeniden kontrol etme

- Resmî 2026–2027 TÜBİTAK çağrı sayfasını yeniden açtım: iki kişilik ekip sınırı içinde; danışman zorunlu değil ve farklı okuldan olabilir; proje sonlandırılmış olmalı. MEB paydaşlarını hedefleyen araştırma için MEB izin belgesini TYBS'ye yükleme, imzalı gönüllü katılım formu ve 18 yaş altı katılımcılarda imzalı veli onam koşulları sayfada açıkça listeleniyor. Son tarih hâlâ 4 Ocak 2027 17.30; kriter bağlantısı ise 2025 adlı forma gidiyor.
- TTKB'nin canlı SSS'si izin portalını, tek il için en fazla 15 günlük değerlendirme süresini ve eylem/deney/belirli araç uygulamalarında okulun özel bilgi alanında belirtilebilmesini açıklıyor; anket/ölçek/görüşme için okul adı belirtilmemesi ayrımı da not edildi. TTKB'de 2026'da yayımlanmış/güncellenmiş ayrı izin sayfası bulundu ancak açılan gövde metni boş olduğundan oradan yeni kural çıkarılmadı; teyit edilebilen ayrıntılar 2025 yönerge/kılavuzu ve canlı SSS'ye dayandırıldı.
- Bu, okulda planlanan aracın hangi MEB izin sınıfına girdiğini çözmüyor. Danışman, okul ve izin mercii teyidi olmadan katılımcı uygulaması/API açılmayacak. Kaynak ve ayrıntı: [`research/tubitak/2027-2204-a.md`](research/tubitak/2027-2204-a.md).
- Değişenler: 2027 çağrı/izin notu, kaynak haritası, bu günlük ve son sürüm backlog kaydı. `git diff --check` CI öncesinde çalıştırılacak; PR CI/Pages dağıtımı bekleniyor.

## 2026-11-24 — İzin araştırması PR'ının yayın doğrulaması

- PR #52 (`cd4f456`) build kontrolü `45322307642` ile geçti. Main Pages run [`45322453097`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45322453097) build ve deploy adımlarını tamamladı.
- Canlı `https://nec0ti.github.io/ludus-circuitus/`, `/docs/` ve `/playground/` rotaları HTTP 200 verdi. Çalışma ağacı temiz; açık PR bulunmuyor.
- Değişenler yalnızca `backlog.md` ve bu günlük. Kalan insan kararları ve izin/veri koruma kapıları değişmedi; katılımcı verisi veya API açılmadı. `git diff --check` PR öncesi çalıştırılacak.

## 2026-11-24 — Bit genişliği kapsamını korumalı biçimde denetleme

- Güncel `const.md`, `notes.md`, README, Atölye, docs ve testler 1–32 bitlik sinyallerde tutarlı; vektör genişlikleri kullanıcı tarafından seçilip Verilog ve `.bp` dosyalarına yansıyor. Geçmiş kapsam kaydı da RISC-V/assembly kapsam dışına alınırken 1–32 bit desteğinin seçildiğini söylüyor.
- Kullanıcının sonraki “sadece 1 bitin dışına çık” ifadesi tek-bitte kalma veya 1-bit dışına, sınırlı biçimde çıkma olarak anlaşılabilir. İki bağımsız okuma aynı belirsizliği saptadı. Çok-bitli `.bp` projeleri/localStorage kayıtları var olabileceğinden, açıklık gelmeden daraltma bu projeleri bozabilir.
- Değişenler: bu belirsizlik ve güvenli mevcut varsayım `notes.md` ile `backlog.md` içine eklendi; uygulama kodu değişmedi. `git diff --check` CI öncesi çalıştırılacak. Sabah kullanıcıdan tek bit mi 1–32 bit mi diye teyit istenecek.

## 2026-11-24 — Kapsam notu ve son yayın doğrulaması

- PR #54 (`702acf5`) CI `45323331670` ve Pages main run [`45323463002`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45323463002) başarılı. CI Node, Icarus Verilog, Jekyll ve Playwright adımlarını tamamladı; Pages build/deploy tamamlandı.
- Yayındaki tanıtım, docs ve atölye rotaları HTTP 200 verdi. Bu değişiklik yalnız proje notlarını ve iş listesini düzenledi; uygulama kodu değişmedi. `git diff --check` PR öncesinde çalıştırılacak.

## 2026-11-24 — Kapsam, örneklem ve istatistik yayımlama kararları

- Kullanıcı sinyal genişliği kapsamını açıkça **1–32 bit** olarak teyit etti. Tek-bit/çok-bit belirsizliği kapatıldı.
- Kullanıcı bir birincil (paralel mantık yollarının çıkışlarını tahmin etme) ve iki ikincil (blok↔Verilog eşlemesi; clock/yazmaç davranışı) öğrenme sonucunu kabul etti. Araç ve puanlama danışman/alan öğretmeni incelemesine açık tutuldu.
- Erişilebilir katılımcı sayısı yaklaşık 20 olarak tahmin edildi; kesin örneklem veya güç hesabı diye kaydedilmedi. Yaklaşık 10/kol gibi bir bölünmenin yeterliliği danışmanla değerlendirilecek.
- Kullanıcı ekibin veri sorumlusu olmasını, ham verilerin yarışma sonrasında imhasını ve landing'de istatistik yayımlamayı istiyor. Bu niyet `notes.md` ve KVKK planına işlendi; gerçek/tüzel sorumlu kimliği, irtibatı, hukuki dayanak, kesin saklama-imha takvimi ve yayın istatistiğinin anonimliği açık kaldı.
- Resmî KVKK kaynaklarına göre veri sorumluluğu amaç/araçları fiilen belirleyen gerçek/tüzel kişiye bağlı; anonimleştirme ise başka verilerle ilişkilendirme ihtimali dâhil kişiyi belirlenemez kılmalı. Tek okul/az sayılı örneklemde alt grup istatistiği yayımlamama ve genel toplamı da yayından önce yeniden tanınma açısından inceleme önerisi kaydedildi.
- Değişenler: `notes.md`, `backlog.md`, `research/measurement/learning-study.md`, `research/privacy/data-collection-plan.md` ve bu günlük. `git diff --check` geçti; kod/test/uygulama değişmedi. Quiz API'si ve katılımcı verisi kapalı kaldı.
- Kalan: danışman/okul ile örneklem ve araştırma yöntemi; veri sorumlusunun gerçek kimliği ve aydınlatma irtibatı; kamuya istatistik açıklamanın onaylı protokoldeki yeri; ham kayıt ve onam belgeleri için kesin imha planı.

## 2026-11-24 — Atölye bağlantı sürüklemesi ve hata konsolu

- Porttan porta sürükleme eklendi: canlı kablo önizlemesi, görünür port sınırından bırakma eşlemesi, yanlış yön/genişlik/dolu giriş/döngü reddi, boş alan ve Escape iptali. Klavye Enter bağlantısı korundu; seçilebilir kablo Delete ile kaldırılabilir.
- Tanılamalar `VLxxxx` kodlarıyla konsolda listelenir. Kod bağlantısı yeni sekmede kendi yardım sayfasını açar. 19 kod için ayrı Jekyll sayfası ve kategorili dizin eklendi; ham JSON parser metni yerine güvenli Türkçe mesaj gösterilir. Eksik giriş taslağı konsolu kendiliğinden açmaz; simülasyon başlatma isteğinde VL1003 gösterilir.
- Yeni BP oluşturulurken kamera kadrajı yeniden hesaplanır; aksi durumda giriş portu araçlığın arkasında kalabiliyordu. Dokümantasyona sürükleme/klavye/konsol akışı eklendi.
- Değişen başlıca yollar: `assets/js/errors.mjs`, `assets/js/engine.mjs`, `assets/js/project.mjs`, `assets/js/playground.mjs`, `playground/index.html`, `assets/css/input.css`, üretilen `assets/css/site.css`, `docs/errors/`, docs nav/içerik ve engine/docs/playground testleri.
- Doğrulama: `npm run build:css`; `nix shell nixpkgs#jekyll -c jekyll build`; `npm test` 29/29; `nix shell nixpkgs#iverilog -c npm run test:verilog` geçti (seeded 40-gate seti, hiyerarşik modül ve 1/2/7/31/32-bit 1920 oracle çıktısı); Nix Chromium ile `npm run test:e2e -- --workers=2` 45/45 geçti. E2E; genişlik hatası ve VL0001 sayfasını, yanlış yön VL1001'i, dolu giriş VL1002'yi, döngü VL1004'ü, VL1003 başlatma uyarısını, Escape, klavye, modül portları, rotaları ve 390 px taşma kontrolünü kapsadı. Masaüstü konsol görünümü ekran görüntüsünde incelendi; mobil görünüm yatay taşma testiyle doğrulandı. `git diff --check` geçti.
- İki izole worktree incelemesinin önerileri uygulandı: giriş genişliğini değişmezden önce kontrol et, hedefi pointerup noktasındaki gerçek port sınırına göre bul, kabloyu erişilebilir bırak, Jekyll `relative_url` kullan ve sentez/derleme yapılıyormuş gibi göstermeme.
- PR #56 (`8941104`) `main`e squash merge edildi; merge commit `2970a2e`. PR build [`45384667043`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45384667043) geçti. Merge sonrası Pages build/deploy [`45384922831`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45384922831) başarılı oldu.
- Canlı `https://nec0ti.github.io/ludus-circuitus/playground/`, `/docs/errors/` ve `/docs/errors/vl0001/` rotaları HTTP 200 döndürdü; VL0001 sayfasındaki 8 bit giriş → 1 bit NOT örneği ve konsol bağlantısı sayfa içeriğinde bulundu.
- Katılımcı/quiz API'si, veri toplama veya ölçülmüş öğrenme etkisi bu göreve dahil edilmedi. Çalışma ağacı merge sonrası temizdi; bu yayına ilişkin son durum kayıtları `backlog.md` ve `notes.md` içinde.


## 2026-11-24 — Hata sayfası bağlantıları ve kod içindekileri

- 19 hata sayfasındaki HTML paragrafı içinde Markdown olarak kalan yardım bağlantıları HTML anchor'a dönüştürüldü. Hata sayfalarında başlık boyutu/kod vurgusu ve bölüm aralığı düzenlendi; katalog dönüşü düğme görünümü aldı.
- Sol dokümantasyonda hata kataloğundan sonra var olan beş kategori açılır gruplara ayrıldı; her bir hata kodu kendi sayfasına bağlandı, etkin sayfa `aria-current` ile işaretlendi. Hata sayfasında yalnız hata navigasyonu ve ilgili kategori açık kalıyor. Menü ok göstergeleri yalnızca kendi açılır grubunu yansıtıyor.
- Görsel incelemede mobil hata sayfasında Temeller grubunun hata sayfasıyla birlikte açık kalıp menüyü gereksiz uzattığı görüldü; etkin bölüm koşulu daraltılarak düzeltildi. Ekran görüntüleri 1280×900 ve 390×844 ölçülerinde yeniden incelendi.
- Doğrulama: `npm run build:css`, `jekyll build`, `npm test` (29/29), `npm run test:e2e -- --workers=2` (45/45), `git diff --check`. E2E testi 19 hata rotasının hepsinde doğru etkin bağlantıyı, açık kategori/grubu, ham Markdown kalmamasını ve 320/390/768 px yatay taşma olmamasını denetliyor.
- Değişenler: `_includes/docs-nav.html`, `assets/css/input.css`, üretilmiş `assets/css/site.css`, 19 `docs/errors/vl*.md` sayfası, `tests/e2e/docs.spec.mjs`, `backlog.md` ve bu günlük. Worktree dalı `fix/error-docs-navigation`; PR/CI/merge ve Pages canlı kontrolü bekleniyor.


## 2026-11-24 — Hata dokümantasyonu yayım kapanışı

- PR #58 (`28c140f`) merge edildi. PR CI run [`45393047000`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45393047000) Node, Jekyll ve Playwright kapılarını geçti; Pages main run [`45393398657`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/45393398657) build/deploy adımlarını tamamladı.
- Canlı `https://nec0ti.github.io/ludus-circuitus/docs/errors/vl5001/` HTTP 200 döndürdü; hata kodu sidebar bağlantıları mevcut ve düzeltilmiş VL5001 yardım bağlantısı sayfada bulundu.
- Yerel test/görsel denetimin ayrıntıları bu görevden önceki kayıtta; quiz/API ve araştırma kapsamı değişmedi.

## 2026-12-01 — Ön/son ölçüm puanlama ve uygulama yönergesi taslağı

- `research/measurement/learning-study.md` ve `quiz-blueprint.md` incelendi. Üç kazanım, sekiz madde/form eşlemesi, cevap anahtarı, temel 0/1 puan kuralı zaten kayıtlıydı; asıl boşluklar kontrollü uygulama yönergesi ve puanı bağımsız denetlemeyi sağlayacak somut örneklerdi.
- `research/measurement/scoring-and-session-protocol-draft.md` eklendi; kazanım-madde eşlemesini, A/B harf anahtarını, toplam/alt puanları, iki varsayımsal hesap örneğini, geri bildirimsiz/ipucusuz oturum akışını, A/B sıra dengeleme önerisini ve danışman karar noktalarını kapsıyor. `learning-study.md` ve `quiz-blueprint.md` buraya bağlandı.
- Doğrulama: `git diff --check` geçti. Node doğrulaması 16 form/anahtar karşılığını `quiz-data.mjs` ile denetledi; örnek yanıt dizisini ürün puanlayıcısıyla 5/8 (63/100), paralel 3/4, Verilog 1/2, yazmaç 1/2 olarak hesapladı. Uygulama kodu değişmedi; test paketi çalıştırılmadı.
- Danışman/alan öğretmeni onayı, anlaşılabilirlik ve A/B form eşdeğerliği değerlendirmesi, veri eşleştirme kodu gerekliliği, süre/eksik yanıt kararı ve MEB/okul izin sınıflandırması açık. Taslak veri toplama veya etki kanıtı değildir; hiçbir katılımcı verisi eklenmedi.
- Commitler: `8f1bd54`, `f7e9949`, `c3755b9`. Yayın/PR doğrulaması bekleniyor.

# 2026-12-01 — TÜBİTAK kanıt haritası ve kısa demo

- Eklenen research/tubitak/evidence-map.md: kod doğrulama iddialarını test dosyaları ve tekrar çalıştırma komutlarıyla eşledi; her birinin kanıtlamadığı noktaları belirtti.
- Ürün doğruluğunu öğrenci öğrenme etkisinden ayırdı. Öğrenci sonucu ve onaylı araştırma ölçümü bulunmadığını, mevcut quiz'in araştırma aracı olarak doğrulanmadığını görünür kıldı.
- Beş adımlı, üç dakikalık jüri demosu project-mastery-rehearsal.md dosyasına bağlandı.
- TÜBİTAK değerlendirme formu ağırlıkları 2026–2027 çağrı sayfasındaki bağlantılarda hâlâ 2025 dosya adlarıyla göründüğünden, yeni dönem kriteri diye kesin sunulmadı.
- Doğrulama: dosya bağlantıları/komut adları mevcut depo yollarına göre kontrol edildi; git diff --check geçti. Yazılım/arayüz değişikliği olmadığı için davranış testi çalıştırılmadı.
- Kalan: kanıt haritası ayrı PR olarak yeşil Pages CI sonrasında değerlendirilecek. Eğitim etkisi, karşılaştırmalı üstünlük ve araştırma izinleri bu belgeyle sonuçlanmış olmaz.

### Bağımsız paralel-yol dersi yayını

- Aday dal night/docs-workshop-lesson (39cea97 ders, bc55b58 E2E) incelendi; ders yalnız kullanıcıdan iki çıkışı tahmin ettiriyor, sık görülen seri yürütme yanılgısını geri bildirimle ele alıyor ve atölyede aynı devreyi tekrar ettiriyor.
- PR #60 build CI 46737030106 yeşil olduktan sonra squash ile merge edildi (main 5038b2c). Repo ayarları merge-commit ve rebase yöntemlerini reddetti; özellik PR'ı ayrı tutuldu ve squash tek geri dönüş birimi oldu.
- Main Pages 46737429707 build/deploy başarılı. Canlı /docs/paralel-yollar/ HTTP 200; A=1 ve B=1 senaryosu ile atölye bağlantısı yayımlanmış HTML içinde doğrulandı.
- Öğrenci katılımcısı/verisi yok; öğrenci öğrenme etkisi iddiası eklenmedi.

## 2026-12-01 — Saat/yazmaç dersini gerçek Atölye akışına bağlama

- `docs/saat-yazmac.md` içindeki indirilebilir tek bitlik `.bp` örneğine bağlanan gerçek tarayıcı E2E akışı eklendi. Playwright'ın temiz test bağlamındaki önceki `top.bp` korunurken `Yeni BP` açılır ve fixture yalnızca yeni belgeye içe aktarılır.
- Browser E2E; import sonrası Q=X, reset ile 0, D=1 iken tik öncesi 0'ı tutma, tek yükselen kenarda 1'e geçme, D=0 iken sonraki tike kadar 1'i tutma ve sonraki tikte 0'a geçme davranışlarını, saat sayacını ve üretilen Verilog satırını doğruluyor. Doküman E2E'si fixture indirmesini ve Atölye bağlantısının yeni sekmede açılmasını da doğruluyor.
- Dal güncel `origin/main` (`5a91f8c`, paralel örnek Icarus PR #64; bunun tabanında Undo/Redo PR #63 de var) üzerine güvenle rebase edildi. Backlog çakışması çözülürken main'deki Undo/Redo kaydı korundu; bu görevin başlangıç işareti eklendi.
- Doğrulama: `npm run build:css`; `npm test` 30/30; `nix shell nixpkgs#iverilog -c npm run test:verilog`; `nix shell nixpkgs#jekyll -c jekyll build`; `PLAYWRIGHT_PORT=4189 ... npm run test:e2e -- --workers=2` 48/48 (güncel `5a91f8c` tabanına rebase sonrasında); `git diff --check`. İlk E2E denemesinde 4173 portundaki yerel sunucu testler sırasında bağlantıyı kesti; benzersiz portta tam paket başarıyla tekrarlandı.
- Katılımcı verisi yok; E2E yalıtılmış Playwright bağlamında çalıştı ve test öncesi/açık `top.bp` kaydının korunmasını kontrol etti. Uygulama/Atölye editör kodu değiştirilmedi. Push yapılmadı.
- İş commitleri (rebase sonrası): `ebe5f6c` (ders/fixture), `6f2c7a8` (ders linki E2E), `de85b2f` (fixture servis E2E), `26376ea` (gerçek import ve tik akışı). Düzeltme/izin konusu açık değil.


## 2026-12-01 — Paralel örnek oracle yayını

- PR #64 ayrı Icarus test ve kanıt haritası özelliği olarak squash merge edildi: main 5a91f8c. Kaynak örnek 01_parallel_paths.v; sekiz A/B/C ikili birleşimi ortak B girişli AND/OR kolları ile bunların XOR çıkışını test ediyor.
- PR CI 46741496403 ve main Pages build/deploy 46741816331 başarılı. Canlı /playground/, /docs/paralel-yollar/ ve /docs/saat-yazmac/ rotaları HTTP 200 döndü.
- Güncel tabanda merge öncesi yerel tekrar: npm test 29/29; Icarus doğrudan 8 vektör + scalar/seeded/project/vector oracle; CSS build; Jekyll build; Chromium Playwright 46/46; git diff --check.
- Öğrenme etkisi, FPGA zamanlaması veya bütün Verilog dili hakkında çıkarım yapılmadı; öğrenci verisi toplanmadı.
## 2026-12-01 — Saat/yazmaç ders örneği yayını

- PR #66, CI build 46742742920 yeşil olduktan sonra squash merge edildi: main ddf9dc1. Main Pages build/deploy 46743022922 başarılı.
- Canlı /docs/saat-yazmac/ ve /assets/examples/one-bit-register.bp HTTP 200; ders HTML'de BP indirme ve yeni sekmede Devre Atölyesi bağlantısı bulundu.
- Gerçek tarayıcı E2E önceki top.bp belgesini koruyarak örnek importunu, X başlangıcı/reset, D hold, iki tikte Q değerlerini ve Verilog/tick sayacı eşleşmesini kontrol eder. Full E2E 48/48.
- Katılımcı veya kişisel veri yok; eğitim etkisi iddiası yok.
## 2026-12-02 — İlk derste ikilik basamak değerleri

- Sıfırdan başlayan öğrenci için çok bitli ikilik örneklerin zorunlu önkoşulu eksikti: `1001` ve yarım toplayıcıdaki `10` için basamak değerleri açıklanmıyordu. `docs/dijital-sinyaller.md` artık sağdan sola 1, 2, 4, 8 basamaklarını, ikilik yazımı belirten küçük `₂` işaretini, `1001₂ = 8+1 = 9` ve `10₂ = 2` hesaplarını kısa biçimde anlatıyor ve sonraki yarım toplayıcı dersine bağlıyor.
- Playwright assertion'ı açıklamanın ilk dijital sinyaller dersinde yer aldığını ve ₂ gösterimini koruyor. İlk koşuda assertion metni yalnızca başlık elementinde arandığı için başarısız oldu; kapsam makale alanına alındı ve güncel 49 testin tamamı geçti. Bu içerik doğrulamasıdır, öğrenci etkisi ölçümü değildir.
- Değişen içerik/test dosyaları: `docs/dijital-sinyaller.md`, `tests/e2e/docs.spec.mjs`. Başlangıç işi ve tamamlanma durumu backlog'da güncellendi.
- Güncel `origin/main` `53eb595` üzerine rebase edildi; upstream #67 saat/yazmaç yayın kayıtları backlog ve backloglog'da korundu. Bu tabanda `npm test` 30/30; Icarus `npm run test:verilog` başarılı (8 paralel örnek vektörü ve genel scalar/vector/project oracle'ları); CSS build ve Jekyll build başarılı; Playwright 49/49; `git diff --check` başarılı. CSS build izlenen CSS dosyasında değişiklik oluşturmadı.
- Kapsam: yalnız beş istenen temel ders sırası gözden geçirildi. `docs/saat-yazmac.md`, gezinme ve CSS değiştirilmedi. Öğrenci verisi ve öğrenme etkisi iddiası yok; danışman/izin konusu bu içerik görevinin dışında.
## 2026-12-02 — Başlangıç dersi yayını

- PR #68 (`33ab652`) ilk dijital sinyaller dersine ikilik basamak değerleri açıklamasını ve içeriğin korunmasını sağlayan E2E denetimini ekledi. PR CI `46744731874` başarılı olduktan sonra squash ile birleştirildi.
- Main Pages build/deploy `46745452641` başarılı. Canlı `/docs/dijital-sinyaller/` HTTP 200 döndü; 1, 2, 4, 8 basamak açıklaması, `1001₂`, `8+1=9` ve `10₂` metni yayımlanmış HTML'de doğrulandı.
- Birleştirme öncesi güncel tabanda kontroller: npm 30/30; Icarus paralel, scalar, project ve vector oracle'ları başarılı; CSS build ve Jekyll build başarılı; Playwright 49/49; `git diff --check` başarılı. Öğrenci verisi toplanmadı ve öğrenme etkisi ölçülmedi.
## 2026-12-02 — Dokümantasyon mobil gezintisi yayını

- PR #70 (`026d802`) dokümantasyon yan menüsünü mobilde mevcut sayfayı gösteren açılır menüye dönüştürdü; geniş ekranda tam yan menü korunuyor. Viewport 390→1280→390 E2E denetimi `matchMedia` değişimini ve ilgili ders bağlantısını doğruluyor.
- PR CI build `46747208813` 50/50 Playwright dahil tüm kapıları geçti. Main Pages build/deploy `46748300077` başarılı.
- Canlı `/docs/` ve `/docs/paralel-yollar/` Chromium ile 390 px'de açıldı: menü ilk durumda kapalı, açıldığında temel ders grupları ve mevcut ders görünür, yatay taşma yok. Aynı sayfada viewport 1280 px'e büyütülünce menü açıldı, tekrar 390 px'e dönünce kapandı. Stil dosyası yüklendi; masaüstü ve mobil ekran görüntüleri görsel olarak incelendi.
- Öğrenci verisi/öğrenme sonucu yok; bu kayıt yalnız yayın ve arayüz doğrulamasıdır.

# 2026-12-02 — Devre Atölyesi Undo/Redo güvenilirlik düzeltmeleri

- `persist()` artık yerel yazma sonucunu `true`/`false` döndürüyor; yalnız `saveLocal()` sonucu kullanıp doğru başarı/başarısızlık duyurusunu veriyor. Diğer tüm `persist()` çağıranları dönüş değerini kullanmıyor; belge depolama şeması aynı JSON belge dizisi olarak kaldı.
- Oturum geçmişi girdileri belge listesi ve etkin belge kimliğini tutuyor. Normal sekme geçişi geçmiş adımı eklemeden mevcut belge durumunun etkin kimlik temelini güncelliyor; yeni BP geri alındığında önceki etkin sekme dönüyor.
- İki E2E eklendi: localStorage yazımı zorlanarak hata verdiğinde başarı metninin hiç duyurulmadığı ve başarısızlık duyurusunun verildiği; ikinci sekmedeyken Yeni BP oluşturulup geri alınınca ikinci sekmenin tekrar etkin olduğu doğrulandı.
- Adayın ayrı entegrasyon çalışma ağacı güncel `origin/main` `96bd548` üzerine alındı; `backloglog.md` çakışmasında #68 ve #70 yayın kayıtları korunarak birleştirildi. Yazarın çalışma ağacına dokunulmadı.
- Güncel taban `96bd548` doğrulaması: `npm run build:css` (izlenen CSS değişmedi); `npm test` (30/30); `nix shell nixpkgs#iverilog -c npm run test:verilog` (paralel 8 vektör ve scalar/project/vector oracle'ları başarılı); `nix shell nixpkgs#jekyll -c jekyll build`; `PLAYWRIGHT_PORT=4191` ve Nix Chromium ile Playwright E2E (52/52); `git diff --check`.
- Simülasyon durumu Undo/Redo sırasında sıfırlanması kapsam dışı kaldı; yerel belge saklama şeması değişmedi.

## 2026-12-02 — Undo/Redo güvenilirlik yayını

- PR #72 (`5a64571`) `persist()` hata sonucunun başarı diye duyurulmasını engelledi ve yeni blueprint geri alınınca önceki etkin sekmeyi geri yükledi. PR CI `46750055670` başarılı olduktan sonra squash merge edildi.
- Main Pages build/deploy `46750375579` başarılı. Canlı `/playground/` HTTP 200 verdi. Tarayıcıda `Kaydet` başarı durum metni göründü; iki yeni BP açıp ikinci sekmeye geçtikten sonra üçüncüyü oluşturup Undo çalıştırınca silinen yeni sekme kaldırıldı ve `devre2.bp` yeniden etkin oldu.
- PR öncesi güncel tabanda `npm test` 30/30, Icarus scalar/project/vector ve paralel oracle'ları, CSS/Jekyll ve Playwright E2E 52/52 geçti. Kişisel/öğrenci verisi kullanılmadı; bu teknik doğrulamadır, öğrenme sonucu değildir.

## 2026-12-02 — Atölye klavye akışı erişilebilirlik düzeltmeleri

- Klavye ile çıkış portuna Enter basarak bağlantı kurulduğunda canvas düğümleri yeniden çiziliyor ve odak BODY'ye düşüyordu. Başarılı bağlantıdan sonra odak yeniden hedef giriş portuna verildi; E2E artık hedefin odakta kaldığını doğruluyor.
- Giriş değişkeni düğmesi render sırasında DOM'dan kaldırıldığı için Enter/Space sonrası odak kayboluyordu. Değer güncellemesinden sonra aynı giriş düğmesi yeniden odaklanıyor; mevcut `#sim-status` durum alanı yeni giriş ve hesaplanan çıkışları tek kısa mesajla duyuruyor. E2E odak, yeni değer ve erişilebilir durum metnini kontrol ediyor.
- İnceleme kapsamı: ilk kullanımda blok ekleme/port bağlantısı, seçim/silme, sekmeler, geri al/yinele ve simülasyon/tik/reset kontrolleri. Simülasyon kontrolleri adlandırılmış yerel butonlar; mevcut durum alanı tik/reset bilgisi veriyor. Blok düğümleri ve portların adları var; düğüm seçimi/taşıma/silme klavyeyle çalışıyor. Bu görevde undo/persist veya sekme kodu değiştirilmedi.
- Ayrı düşük öncelikli bulgu: BP sekmesi değişince `renderTabs()` sekme DOM'unu değiştirerek odağı BODY'ye bırakıyor; `tablist` içinde ok tuşlarıyla gezinme ve roving tabindex yok. Tekrar üretim: birden fazla BP aç, klavyeyle ilk sekmeye odaklanıp Enter ile diğerine geç; focus BODY olur. Backlog'a ayrı iş olarak eklendi.
- Kanıt sınırı: gerçek ekran okuyucu (NVDA/JAWS/VoiceOver) ile sesli kullanım testi yapılamadı; semantik ad/state, DOM focus ve Playwright durum alanı kontrolleri kullanıldı. Atölyede blok kopyalama özelliği bulunmadığından kopyalama akışı kapsam dışıydı.
- Doğrulama güncel `origin/main` `33ab652` tabanında: `npm test` 30/30; `npm run build:css`; Icarus ile `nix shell nixpkgs#iverilog -c npm run test:verilog`; Jekyll ile `nix shell nixpkgs#jekyll -c jekyll build`; ayrılmış `PLAYWRIGHT_PORT=4190` ve Nix Chromium ile tam Playwright E2E 50/50; `git diff --check`. Playwright varsayılan Chromium ikilisi eksik `libglib` nedeniyle açılamadı; ortamın Nix Chromium ikilisiyle yeniden çalıştırılan tam suite geçti.
- Uygulama/test değişikliği yerel commit `a3742b5` (`Keep keyboard focus through circuit actions`) içinde. Bu audit dalında push, PR veya merge yapılmadı.

## 2026-12-02 — BP sekmeleri klavye gezinmesi

- Sekme listesinde yalnızca seçili BP `tabIndex=0`, diğer sekmeler `-1`; Sol/Sağ oklar açık dosyalar arasında sarımlı seçim yapıyor. Sekmeye tıklama ve ok tuşuyla değişimden sonra focus etkin sekmede tutuluyor.
- Önceki DOM'da dosya kapatma düğmeleri `role=tablist` içinde sekme düğmelerinin yanında ayrı odak duraklarıydı. Tablist içine yalnız `tab` rolleri alındı; kapatma işlemleri erişilebilir ad taşıyan ayrı düğmeler olarak sekme listesinin dışına taşındı ve kendi sekmelerinin kapatma alanında görsel olarak hizalandı. Kapatma eylemi korundu; yapı ve yakınlık E2E ile doğrulanıyor.
- E2E üç açık BP oluşturup tıklama odağını, seçili sekme/tabindex durumunu, sağ okla geçişi, sağ/sol ok sarımını ve her sekme/kapama düğmesinin yatay-dikey hizasını kontrol ediyor.
- Değişiklik kapsamı `renderTabs`, Atölye sekme kabuğu/CSS ve ilgili E2E'dir. `switchDocument` mantığının içi ve önceki port/giriş odak düzeltmeleri değiştirilmedi.
- Güncel `origin/main` `026d802` (#70 mobil dokümantasyon gezintisi) tabanında doğrulama: `npm test` 30/30; `npm run build:css`; Icarus ile `nix shell nixpkgs#iverilog -c npm run test:verilog`; Jekyll ile `nix shell nixpkgs#jekyll -c jekyll build`; ayrılmış `PLAYWRIGHT_PORT=4192` ve Nix Chromium ile tam E2E 52/52; `git diff --check`. #70'in mobil dokümantasyon E2E'si tam pakette geçti; üretilen CSS, ana dalın mobil docs stillerini ve sekme kuralını birlikte içeriyor.
- Önceki odak düzeltmesi commitleri aynı izole audit dalında tutuluyor; push/PR/merge yok.

## 2026-12-02 — Blueprint kapatma sonrası odak

- Başarılı kapatmada silinen sekme/kapama düğümü DOM'dan kalkınca odak kayboluyordu. Etkin dosya kapatıldıktan sonra seçili kalan sekme odaklanıp görünür alana kaydırılıyor; etkin olmayan dosya kapatıldığında etkin belge değişmiyor ve onun sekmesine odak dönüyor.
- Onay iptal edilirse belge/DOM değişmediğinden odak aynı kapatma düğmesine veriliyor.
- E2E; iki BP ile iptal ve Enter'la etkin sekme kapatmayı, ardından etkin olmayan sekmeyi kapatınca mevcut seçimi korumayı doğruluyor. Aynı akış 390×844 ölçüsünde üç BP ile yineleniyor: uzun sekme adı yatay taşma oluşturuyor, şerit son sekmeye kaydırılıyor, kapatma düğmesi kendi sekmesiyle yatay ve dikey eksende en fazla 2 px sapmayla hizalanıyor; Enter sonrası seçili kalan sekme odaklanıyor ve görünür oluyor.
- Güncel `origin/main` `baeb8b9` (#73 Undo/Redo güvenilirlik yayını; bu tabanda #70, #72 ve #73 yayın kayıtları korundu) üzerine rebase edildi. Doğrulama: `npm test` 30/30; CSS build; Icarus paralel/scalar/project/vector oracle'ları başarılı; Jekyll build; `PLAYWRIGHT_PORT=4195` ve Nix Chromium ile tam Playwright E2E 55/55; `git diff --check`.
- Bu tarayıcı testi gerçek ekran okuyucu donanım/yazılımı (NVDA/JAWS/VoiceOver) ile sesli doğrulama değildir. Öğrenci/katılımcı verisi kullanılmadı. Push/PR/merge yapılmadı.
## 2026-12-02 — Atölye BP sekme odağı yayını

- PR #74 (`46d9d63`) tablist için klavye gezinmesini, sekme kapatma düğmelerinin ayrı semantik kontroller olarak hizalanmasını ve iptal/aktif/etkin olmayan sekme kapatma sonrası mantıklı odak hedefini ekledi. PR CI `46753443678` yeşil olduktan sonra squash merge edildi.
- Main Pages build/deploy `46753762609` başarılı. Canlı `/playground/` HTTP 200 verdi. Playwright Chromium'da iptal edilen silme odağı aynı kapatma düğmesinde bıraktı; etkin veya etkin olmayan sekmeyi kapatma seçili sekmeye odak döndürdü. 390×844 görünümde uzun sekme adıyla şerit yatay kaydırıldı; kapatma denetimi yanındaki sekmeyle hizalı kaldı ve kapatma sonrası seçili sekme görünür/odaklı oldu.
- PR öncesi güncel taban kontrolleri: npm 30/30; Icarus paralel/scalar/project/vector oracle'ları; CSS/Jekyll; Playwright 55/55; `git diff --check`. Gerçek ekran okuyucu ses testi yapılmadı; bu çalışma öğrenme etkisi veya öğrenci sonucu kanıtı değildir.

## 2026-12-02 — Mantık Kontrolü ölçüm taslağı peer review

- Bağımsız inceleme raporu `raports/measurement-peer-review-2026-12-02.md` eklendi. Her maddenin ölçtüğü görünen beceri, savunulabilir iddia sınırları, 0–8 ve 100 puan kullanımının anlamı, A/B form/alıştırma riski, yaklaşık 20 kişilik örneklem ve izin karar noktaları kaydedildi.
- Önceki `ce89a00` quiz denetiminin p2/anahtar bulguları önceki kanıt olarak etiketlendi; yeni bulgu gibi yinelenmedi. Quiz, uygulama veya katılımcı verisi değiştirilmedi/kullanılmadı.
- 2026–2027 TÜBİTAK çağrı sayfası ve 2027 rehberi ile TTKB 2025 izin kılavuzu, resmi güncel kaynak olarak kontrol edildi. Rapor hukuki sonuç çıkarmıyor; somut izin sınıflandırmasını danışman ve izin makamına bırakıyor.
- Kontrol: `git diff --check`; madde/anahtar içeriği kaynak dosyadan elle karşılaştırıldı. Test çalıştırılmadı; uygulama değişikliği yok.
- Kalan: danışman/alan öğretmeni madde hedefi ve materyali gözden geçirmeli; izin ve onam akışı, uygun örneklem/tasarım, form anlaşılabilirliği ve A/B denkliği kanıtı hâlâ gerekli.

## 2026-12-02 — Ölçüm peer review güncel tabana alındı

- Peer review ve kaynak düzeltmesi `origin/main` `f34e17d` üzerine rebase edildi; backlog çakışmaları çözülürken PR #75/#76/#77/#78 yayın/doğrulama kayıtları korundu. Araştırma raporunun bulgu içeriği değişmedi.
- Review sonucu aynı: mevcut 4 paralel maddeden yalnız p2 doğrudan yol bağımsızlığını soruyor; A/B denkliği ve öğrenme etkisi kanıtlanmış değil. Ayrıntı `raports/measurement-peer-review-2026-12-02.md` içinde.
- Bu işlemde katılımcı/öğrenci verisi kullanılmadı; test çalıştırılmadı. `git diff --check` rebase sonrası yapılacak.

## 2026-12-02 — Etkin BP sekmesini yerel olarak koru

- Atölye, seçili BP belge kimliğini `ludus-circuitus-active-document-v1` anahtarında saklıyor; kayıtlı belge dizisinin mevcut JSON biçimi korunuyor. Sekme değişimi ortak `persist()` yolu üzerinden yazılıyor, bu nedenle yerel yazma hatası mevcut kayıt hata durumunu gösteriyor ve belge düzenleme geçmişine sekme geçişi eklemiyor.
- Açılışta saklı kimlik kayıtlı belgelerle eşleşirse seçiliyor; anahtar eksik, eski ya da okunamazsa ilk belge güvenli varsayılan oluyor. E2E; ikinci geçerli BP'nin reload sonrasında etkin kalmasını, eski/okunamayan kimlik geri dönüşünü ve localStorage yazma hatasında sekme geçişi ile hata durumunun korunmasını doğruluyor.
- Kod ve E2E commitleri `10ad487` / `ef9344c`, origin/main `8e48f2d` (PR #80 ölçüm inceleme kaydı) üzerine alındı. Kontrol: `npm test` 30/30; `npm run test:verilog` (paralel, one-bit register fixture, scalar, project ve vector oracle); CSS build; Jekyll build; Playwright E2E 57/57; `git diff --check`.
- İzole çalışma ağacındaki bu takip kaydı ayrı commit olarak hazırlanıyor; PR/CI/Pages yayını bu kayıt yazılırken beklemede.

## 2026-12-02 — Quiz ve Atölye tarayıcı veri akışı denetimi

- `research/privacy/data-collection-plan.md`, önceki `raports/privacy-flow-review-2026-11-24.md` ve uygulama kaynakları incelendi. Quiz cevap/puanı yalnız DOM/sayfa belleğinde; yaş/ad alanı, sayaç, ağ API'si veya quiz storage yok. Atölye yalnız blueprint dizisini ve etkin BP kimliğini iki `localStorage` anahtarında tutuyor; hata konsolu zamanı yalnız bellek içi olay zamanıdır.
- Önceki quiz E2E'sinin network spy'ı Atölye akışını kapsamıyordu. `tests/e2e/privacy-flow.spec.mjs` quiz tamamlama/reload ve yeni BP oluşturma boyunca bütün istekleri kaydedip external origin, GET dışı, query ve body'yi abort ediyor; aynı zamanda cookie, IndexedDB ve storage durumlarını kontrol ediyor.
- Doğrulama: `npm ci` başarılı (0 npm açığı); CSS build; Jekyll build; Nix Chromium ile port 4293'te yeni E2E 1/1 geçti; `git diff --check` başarılı. Gözlenen istekler aynı origin statik GET'lerdi; quiz sonrası storage boş ve reload'da yanıt/puan yoktu; Atölye yalnız iki beklenen yerel blueprint anahtarını yazdı.
- Katılımcı/öğrenci testi veya verisi kullanılmadı. Bu kaynak/browser denetimi GitHub Pages/CDN access loglarını, eklentileri, işletim sistemi ağ davranışını ya da kullanıcının serbest blueprint alanlarına yazabileceği kişisel bilgileri kapsamaz; hukuki uygunluk sonucu değildir.

## 2026-12-02 — Browser casusu inceleme düzeltmeleri

- Bağımsız incelemede bulunan dört açıklık kapatıldı: istek casusu artık yalnız açıkça listelenen statik sayfa/asset yollarına izin veriyor; Atölye akışından sonra da IndexedDB boşluğu doğrulanıyor; beklenen localStorage anahtarlarının JSON değerleri, blueprint ad/şema/etkin kimlik ilişkisi ve quiz/katılımcı belirteçleri açısından denetleniyor; rapordaki doğrulama durumu gerçek komut sonucuyla tutarlı hale getirildi.
- Güncel taban `bde694a` üzerine rebase edildi; #82 kayıtları korundu. Nix Chromium'da `PLAYWRIGHT_PORT=4294 npx playwright test tests/e2e/privacy-flow.spec.mjs`: 1/1 geçti. `git diff --check` geçti. PR #84 full CI run `46765784143` geçti (`npm test`, Verilog oracle'ları, Jekyll build ve tam Playwright E2E dahil); katılımcı verisi kullanılmadı.

## 2026-12-02 — Browser gizlilik testi ikinci inceleme düzeltmeleri

- İkinci bağımsız incelemenin açık bulguları giderildi: Chromium'da `BrowserContext.routeWebSocket` ile tüm WebSocket denemeleri sunucuya bağlanmadan kapatılıyor; EventSource resource type, URL izinli olsa bile kaydedilip abort ediliyor. E2E sentetik EventSource ve WebSocket denemelerinin engellendiğini de doğruluyor.
- localStorage belgelerinin üst seviye blueprint, node, wire ve port yapısı kesin anahtar/tip denetimiyle doğrulanıyor; istenmeyen ek alan/payload reddediliyor. BP/node adları kullanıcı metni olarak kaldığından içerikleri taranmıyor; rapor bu sınıra göre daraltıldı.
- `PLAYWRIGHT_PORT=4298 npx playwright test tests/e2e/privacy-flow.spec.mjs` Nix Chromium ile 1/1 geçti. `git diff --check` geçti. PR #84 full CI run `46767539493` başarılı (unit, Verilog, Jekyll ve tam Playwright E2E); katılımcı verisi kullanılmadı.

## 2026-12-02 — Landing, hata dokümanları, quiz ve Playground görsel denetimi

- Landing, hata kataloğu ve VL1001 hata detayı, quiz ve tam ekran Devre Atölyesi Chromium/Playwright ile 1440×900 ve 390×844 ekranlarında görüntülendi. Beş rotanın her iki viewport ekran görüntüsü `/tmp/ludus-audit-<route>-<desktop|mobile>.png` altında; Atölye ilk ekranı ayrıca `...-playground-<device>-viewport.png` dosyalarında. Tüm sayfalarda document scroll width viewport genişliğine eşit kaldı.
- Tek bulgu: VL1001 detayındaki “Port kataloğunu” bağlantısı gövde yazısıyla aynı renkte (`rgb(236,235,224)`) ve alt çizgisizdi; dar ve geniş ekranda görünür bağlantı affordance'ı yoktu. Bağlantı paragrafı Konsol callout'una sıfır boşlukla bitişiyordu.
- Yalnız `.docs-error-article` içindeki doğrudan paragraf bağlantılarına tema vurgu rengi ve alt çizgi verildi; hata callout'unu izleyen paragraf için 1rem boşluk eklendi. `tests/e2e/docs.spec.mjs` masaüstü ve mobilde link stilini ve callout-paragraf mesafesini ölçüyor, bir atölye rehberindeki inline linkin etkilenmediğini doğruluyor ve mobil ekran görüntüsünü Playwright test raporuna ekliyor. Düzeltilmiş VL1001 ekranları `/tmp/ludus-audit-error-detail-desktop-after.png` ve `...-mobile-after.png`.
- Değişenler: `assets/css/input.css`, derlenmiş `assets/css/site.css`, `tests/e2e/docs.spec.mjs`, `backlog.md`, `backloglog.md`. Doğrulama: `npm run build:css`; Jekyll build; `npm test` 31/31; Nix Chromium ile tam Playwright E2E 58/58; `git diff --check`.
- İnceleme sırasında başka somut görsel kusur veya yatay taşma görülmedi. Bu bir masaüstü/mobil tarayıcı incelemesidir; gerçek öğrenci kullanılabilirlik deneyi veya ekran okuyucu testi değildir.
- Rebase takibi: PR #84 merge tabanı `3112a82` üzerine alındı. Quiz/Atölye gizlilik denetimi kayıtları ve raporu korundu; görsel denetim kaydıyla birlikte diff incelendi. `npm ci` (0 açık), CSS build, Jekyll build, `npm test` 31/31, Icarus oracle’ları, Nix Chromium tam E2E 59/59 ve `git diff --check` başarılı.

## 2026-12-02 — Hata dokümantasyonu rotaları ve konsol sözleşmesi denetimi

- `assets/js/errors.mjs` çalışma zamanı kataloğundaki 19 kodun her biri için `docs/errors/<slug>.md` kaynağı, doğru `/docs/errors/<slug>/` permalink'i ve Jekyll `index.html` çıktısı doğrulandı. Dinamik Node.js assert'leri kod/rota çiftlerinin hem `docs/errors/index.md` kataloğunda hem `_includes/docs-nav.html` içindeki katlanabilir alt gruplarda kataloğun tamamıyla birebir eşleştiğini denetledi; aynı eşleşme derlenmiş sayfada Chromium ile doğrulandı.
- Bilinmeyen bir çalışma zamanı istisnasının güvenli `VL9999` koduna normalize olduğu ve bu kodun yardım rotasının bulunduğu doğrulandı. Playwright, VL0001 konsol bağlantısının `target="_blank"`, `rel="noopener"` ile doğru detay sayfasını açtığını ve sayfanın VL0001 başlığını gösterdiğini denetledi.
- Bilinmeyen `/docs/errors/vl1234/` rotası görünür HTTP 404 yanıtı verdi. Yardım sayfası isteği kontrollü olarak 404'e çevrildiğinde de konsol popup'ında 404 içeriği göründü; Atölye konsolu açık kaldı ve tarayıcıda uncaught page error oluşmadı.
- Doğrulama: `npm ci` (0 açık); `nix shell nixpkgs#jekyll -c jekyll build`; `npm test` 31/31; Nix Chromium ile mevcut tüm 19 detay sayfası E2E'si 1/1 ve gerçek konsol popup E2E'si 1/1 geçti. İki ilave tarayıcı assert'i geçici Playwright dosyasında 2/2 geçti; dosya denetim sonrasında kaldırıldı. `git diff --check` başarılı.
- Uygulama veya test dosyası değiştirilmedi; sözleşmede açık bulunmadı. Bu görevde tam Playwright E2E paketi ve canlı GitHub Pages doğrulaması çalıştırılmadı. Geçici 404 denetimi yerel Jekyll build'i sunan Python statik sunucuda yapıldı; canlı barındırma yanıtı ayrıca sınanmadı.

## 2026-12-02 — Simülasyon değerlendirici güven sınırı yayını

- Simülasyon güven sınırı incelemesi, `evaluate()` içindeki tanımsız giriş adlarının ve yazmaç ID'lerinin genişlik fallback'i nedeniyle 1-bit scalar değer olarak kabul edildiğini buldu. `assets/js/engine.mjs` artık her anahtarın blueprint'te karşılığı olmasını doğruluyor ve bilinmeyenleri mevcut `VL5001` hatasıyla reddediyor; tanımlı ama gönderilmeyen girişlerin sıfır varsayılanı korunuyor.
- `tests/engine.test.mjs` yeni regresyonu ekliyor. Düzeltme öncesi test beklenen hatayı bulamayarak başarısız oldu; düzeltme sonrası hem tanımsız giriş adı hem yazmaç ID'si reddediliyor.
- Yerel doğrulama: `npm test` 32/32; `nix shell nixpkgs#iverilog -c npm run test:verilog` başarılı, 1/2/7/31/32-bit oracle'ında 1.920 sonuç; `git diff --check` temiz. Bu kanıt yalnız bu doğrulama sınırını ve mevcut test örneklerini kapsar; genel/formal doğruluk kanıtı değildir.
- [PR #93](https://github.com/Nec0ti/ludus-circuitus/pull/93) exact final head `16d989d8c7fa588c058f95350811d976ada24683` olarak incelenip `42f6ded0db8956d3cd4f4df296b0863b346476e0` merge SHA'sında main'e alındı. PR CI [run `46779301429`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46779301429) tüm Node, Verilog, Jekyll ve Playwright adımlarıyla başarılı; PR deploy atlandı. Main Pages [run `46779527229`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46779527229) build/deploy başarılı. Canlı `/`, `/docs/`, `/playground/` ve `/docs/errors/vl0001/` rotalarının her biri HTTP 200 döndürdü.
- PR #93 sonrası main Pages [run `46779912101`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46779912101) da build/deploy ile geçti; bu taban üzerinde hazırlanan takip PR'ı yalnız `backlog.md` ve `backloglog.md` kayıtlarını değiştirir.

## 2026-12-02 — Canlı üretim kullanıcı akışı smoke testi

- GitHub Pages base path'i üzerinden landing → Dokümantasyon → Yarım toplayıcı dersi → Playground akışı açıldı. Atölyedeki hazır `top.bp` blueprint'inde 2 giriş, 1 XOR, 1 AND ve 2 çıkış görüldü; `A=0,B=0` için toplam/taşıma `0/0`, `A=1,B=1` için `0/1`, `A=1,B=0` için `1/0` doğrulandı. `A=0,B=1` bu smoke oturumunda denenmedi.
- Verilog paneli `assign n_2 = a ^ b;`, `assign n_3 = a & b;`, `assign toplam = n_2;` ve `assign tasima = n_3;` gösterdi. Bu, hazır blueprint'in çalıştırılmasıdır; kullanıcı tarafından blok ekleme veya sürükleyip kablolama doğrulanmadı.
- Var olan `assets/examples/one-bit-register.bp` fixture'ı geçici tarayıcı oturumunda içe aktarıldı. `always @(posedge clk or posedge reset)` görüldü; reset sonrası çıkış/yazmaç `0/0`, `D=1` tik öncesi `0/0`, ilk tikte `1/1`, `D=0` iken tik öncesi `1/1` tutma ve ikinci tikte `0/0` gözlendi (`tick-count` `001`→`002`).
- Tarayıcıda console error, `pageerror`, başarısız istek veya GET dışı istek gözlenmedi. Tam Playwright E2E paketi, farklı tarayıcılar ve elle devre kurma bu smoke kapsamında değildir; katılımcı/öğrenme verisi kullanılmadı. Ürün/test dosyası değiştirilmedi.

## 2026-12-02 — Canlı üretimde boş BP'den elle yarım toplayıcı kurma

- GitHub Pages `/playground/` rotasında `Yeni BP` ile `devre2.bp` açıldı. Bu yeni dosya bir `giris` ve bir `cikis` iskeletiyle geldi; ikisi silinerek tuval boşaltıldı. Mevcut `top.bp` sekmesinin node/wire/Verilog DOM snapshot'ı işlem öncesi ve sonrasında aynı kaldı.
- Toolbar'dan iki `IN`, bir `XOR`, bir `AND` ve iki `OUT` bloğu sürükle-bırakla yerleştirildi; `A` iki kapının `a` portuna, `B` iki kapının `b` portuna, XOR ve AND çıkışları ayrı OUT portlarına sürüklenerek toplam 6 bağlantı yapıldı. Click-to-add kullanılmadı.
- Her iki giriş durumu değiştirildi; toplam/taşıma sonuçları `00→0/0`, `01→1/0`, `10→1/0`, `11→0/1` oldu. Verilog paneli `assign n_2 = giris ^ giris2;`, `assign n_3 = giris & giris2;`, `assign cikis = n_2;` ve `assign cikis2 = n_3;` gösterdi. Konsol durumu `Tüm girişler bağlı · Blueprint geçerli` idi.
- Canvas grid'i 20 px. Altı bloğun bırakma sonrası sol koordinatları `120, 380, 640 px`, üst koordinatları `40, 220 px` olarak 20 px katlarına oturdu. E2E ile aynı dönüşüm hesabında altı kablonun port endpoint sapmaları 0.000–0.0025 px aralığındaydı.
- 1440×900 headless Chromium 156 smoke'unda console/page errors, failed request, 4xx/5xx veya GET dışı istek olmadı; non-GET istekler engellenecek şekilde gözlendi ve hiçbiri denenmedi. Bu canlı etkileşim smoke'udur, tam E2E paketi, başka viewport/tarayıcı ve kullanıcı testi değildir; katılımcı verisi kullanılmadı, uygulama/test dosyası değişmedi.
## 2026-12-02 — Güncel başlangıç müfredatı boşluk incelemesi

- `origin/main` başı `44eea69` üzerinde `const.md`, kurs planı ve dokümantasyon indeksini, altı temel dersin tamamını, önceki içerik incelemesini ve ders etkileşim E2E kaynaklarını gözden geçirdim.
- Akış 0/1 ve sinyal → doğruluk tablosu/kapılar → 1-bit yarım toplayıcı ve `1+1=10₂` → bağımsız/bağımlı yollar → clock kenarında register durumu → `module`/`assign` eşlemesi şeklinde. İncelenen tablolar, örnek açıklamaları ve geri bildirimler tutarlı; net kullanıcı testi ya da ölçülebilir öğrenme akışı kusuru bulunmadı.
- Kanıt: `tests/e2e/docs.spec.mjs` altı dersin klavye ile cevap, yanlış/doğru geri bildirim, dar ekran ve ağ yazma isteği yokluğu için mevcut kontrolleri içeriyor; `tests/e2e/playground.spec.mjs` gerçek 1-bit register import/reset/tutma/tik akışını kapsıyor. Bu görevde test çalıştırılmadı; test kaynağını inceledim. Bu teknik/etkileşim kanıtı gerçek ortaokul kullanıcı testi veya öğrenme kazanımı ölçümü değildir.
- Değişen ürün metni/kodu yok. Backlog'a incelemenin sonucu kaydedildi. Açık sınır: hedef yaş grubunda anlaşılabilirlik, erişilebilirlik ve öğrenme etkisi ölçülmemiştir.


## 2026-12-02 — Mobil touch palette sürükle-bırak

- Canlı 390×844 touch smoke'unda toolbar simgesinden başlayan HTML5 drag browser `pointercancel` ile kesildi. Mobil rafın tamamına `touch-action:none` vermek dikey kaydırmayı bozabileceği için touch sürükleme yalnız blok simgesinde başlatılan pointer hareketine bağlandı. Eşik aşılana kadar mevcut dokunarak ekleme click'i sürer; gerçek sürüklemede hafif bir takip önizlemesi görünür ve bırakma tuval içindeyse koordinat `screenToWorld`/20 px snap üzerinden eklenir. `pointercancel` önizlemeyi temizler; tuval dışına bırakma blok eklemez.
- Sürükleme tutamacı olan blok simgelerine mobil CSS'de `touch-action:none` uygulandı; metin ve aradaki alanlar native dikey kaydırmayı sürdürüyor. Araç ipucuna simgeden sürükleyip dokunarak ekleme açıklaması, toolbar kontrollerine de `aria-description` eklendi. Var olan masaüstü HTML5 `dragstart`/`drop` yolu ve genel tıklama handler'ı korundu.
- Yeni Playwright E2E ayrı `isMobile:true`, `hasTouch:true`, 390×844 context'te CDP touch dispatch kullanıyor: raf simgesinden AND bırakma, touch ile giriş/çıkış portlarını bağlama, iptal edilen palette hareketi sonrası önizleme temizliği ve yeniden tap-to-add, AND node'unu touch ile taşıma/grid snap, simge dışından dikey raf kaydırması denetleniyor. Bağlanan tek girişli devrede `giris=1` sonrası `cikis=1` değeri klavye Enter ile doğrulanıyor. Var olan masaüstü toolbar HTML5 drag/grid testi değiştirilmeden geçti.
- Önceki 2026-11-24 kaydındaki “mobilde drag/drop korunuyor” ifadesi mobil palette sürüklemesini kanıtlamıyordu; bu follow-up gerçek touch akışını ayırıp test ediyor. Yerel doğrulama: `npm test` 32/32, CSS build, Jekyll build ve tam Playwright E2E 61/61; `git diff --check` temiz. (Bu sonuçlar 2026-12-02 tabanında yerel koşudur; latest-main rebase ve PR exact-head CI ayrı doğrulanacak.) Katılımcı/öğrenme verisi kullanılmadı.


## 2026-12-02 — Oynat/Duraklat mantıksal sinyal animasyonu denetimi

- `44eea6985f29eae2afbc2e86bbabd2737f7dec34` uygulama tabanındaki ayrı worktree'de ürün sözleşmesi kaynak kodu, mevcut test ve Chromium ile doğrulandı. Oynat/Duraklat/Durdur sadece sağ sinyal görünümündeki animasyon state'ini yönetiyor; blueprint sinyal değerleri/tick ayrı state'te. Mini devre SVG'si her geçerli blueprint kablosunu aynı anda animasyon alan `.cad-mini-wire` olarak çiziyor; Tek tik ve Reset ayrı eylemler.
- `npm test` 32/32, CSS build ve Jekyll build geçti. Hedefli Playwright `play/pause/stop` ve `clocked registers` testleri 2/2 geçti. Geçici Playwright kontrolünde yarım toplayıcının 6 kablosu `running`→`paused`→`none` durumlarını birlikte izledi; giriş `1,0`, bağımsız çıkış kolları `1,0` ve tick `000` değişmedi.
- İlk Playwright Chromium çalıştırması sistemde `libglib-2.0.so.0` eksikliğiyle açılamadı; Nix Chromium 156 ile testler geçti. Ürün/test kodu değiştirilmedi, CSS build yan etkisi geri alındı. Tam E2E/Icarus ve farklı tarayıcılar çalıştırılmadı.
- PR #108 ve #109 ana dala girdikten sonra kayıt-only PR #110, `dddb06edd777df39bb63dc971310a8f17980c873` güncel main tabanına rebase edildi. Curriculum review ve mobile touch backloglog kayıtları korundu; exact-head CI bu rebase sonrasında yenilenecek.
- Kanıt ve sınırlar: [`play-pause-signal-animation-audit-2026-12-02.md`](raports/play-pause-signal-animation-audit-2026-12-02.md). PR yalnızca denetim raporu, backlog ve görev günlüğü kayıtlarını içerir; uygulama/test kodu değişmedi.


## 2026-12-02 — Canlı touch drag sonrası palette click regresyonu

- PR #109 main’e alındıktan ve Pages deploy’u tamamlandıktan sonra 390×844 `isMobile`/`hasTouch` canlı smoke’unda `Yeni BP` açıldı. Touch CDP ile toolbar simgesinden AND bırakıldı; node 20 px grid katına oturdu. Raf bloğu metninden yukarı swipe sayfayı 0’dan 114 px’e kaydırdı ve yeni register eklemedi. Canlı etkileşimde yalnız GET istekleri, page/console hatası veya başarısız/HTTP hata isteği görülmedi. Gerçek telefon kullanılmadı.
- Beklenen akışta AND drag sonrası OR’a ikinci touch denemesi trusted `pointerdown`, `touchstart`, `pointerup`, `touchend` üretti fakat `mousedown`, `mouseup` ve `click` üretmedi; OR node’u eklenmedi. Aynı context’te drag öncesi tap normal compatibility click üretti ve OR eklendi. Tam event trace’inde `dragstart`/`dragend` yoktu; palette native HTML5 DnD başlamıyordu.
- `assets/js/playground.mjs`: simge pointer gesture’ı explicit pointer capture olmadan `document` move/up/cancel ile takip ediyor. 8 px altı gerçek touch pointerup’ında blok doğrudan ekleniyor; üretilebilecek duplicate compatibility click aynı toolbar düğmesinde one-shot capture listener ile kesiliyor ve 0 ms cleanup ile sonraki click/klavye eylemine taşmıyor. Gerçek sürükleme mevcut canvas `screenToWorld`/grid yolunu, cancel ise cleanup yolunu sürdürüyor.
- `tests/e2e/playground.spec.mjs`: mevcut ayrı `isMobile`/`hasTouch` context’te touch cancel sonrası tap, başarılı AND drag sonrası Locator touch tap ile OR=1, art arda CDP touch tap ile OR=2, başka palette aracına touch tap ile NAND=1 ve OR’da Enter ile OR=3 assert ediliyor. Aynı senaryo 20 px node snap, palette dışı dikey sayfa kaydırma ve pointercancel kontrollerini de içeriyor; masaüstü HTML5 drag/grid testi değiştirilmeden geçti.
- Doğrulama: `npm test` 32/32; `nix shell nixpkgs#iverilog -c npm run test:verilog` başarılı; `npm run build:css`; `nix shell nixpkgs#jekyll -c jekyll build`; tam Playwright E2E 61/61; hedefli mobil ve masaüstü drag testleri ayrı ayrı 1/1; `git diff --check` geçecek şekilde gözden geçirildi.
- Kod düzeltmesi `0cdb044d86692f78424fc8b962790671fddbb80b` PR #112 ile main’e alındı. PR exact-head CI `46846666726` başarılı (build/test geçti, PR deploy atlandı); merge SHA `1e2718b9aba18aa6939c64bf59091d6a67657c92`; main Pages build/deploy `46847699739` başarılı.
- Deploy sonrası canlı `https://nec0ti.github.io/ludus-circuitus/playground/` üzerinde 390×844 `isMobile`/`hasTouch` tekrarlandı: `Yeni BP` iki başlangıç bloğu/no wire açtı; AND palette drag exactly 1 node, hemen XOR touch tap 1, AND touch tap 2 toplam, NAND touch tap 1 ekledi. Drag AND konumu `(500,-200)`, tap ile eklenen AND `(320,260)`; koordinatlar 20 px katında. Register araç etiketi üstünden touch swipe sayfa `scrollY` değerini 0→111 px taşıdı; register eklenmedi (`.cad-tools.scrollTop` bu dar görünümde 0 kaldı). Yedi ağ isteğinin hepsi GET; console error, pageerror, failed request veya HTTP ≥400 yoktu.
- Yerel doğrulama: `npm test` 32/32; Icarus oracle başarılı; CSS/Jekyll build; tam Playwright E2E 61/61; targeted mobile/desktop drag tests 1/1 each; `git diff --check` temiz. Öğrenci/katılımcı verisi kullanılmadı. Browser smoke Chromium 156 emulation’ıdır; fiziksel telefon/tablet denenmedi.

## 2026-12-02 — Öğrenme iddiası denetimi PR rebase takibi

- PR #112–#113 sonrası ana dal `868a441fb22e08b3ae3db342baec6dee3eff88b6` üzerine PR #111 rebase ediliyor; conflict çözümünde #110, #112 ve #113 backlog/log kayıtları korunuyor.
- Öğrenme iddiası denetimi raporu ve içerik değişmez. Bu rebase sonrası `git diff --check`, PR body'de doğru base/head ve exact-head CI yeniden doğrulanacak. PR açık ve merge edilmeden incelemeye bırakılacak.
## 2026-12-15 — TÜBİTAK/MEB boş belge paketi

- 2026–2027 TÜBİTAK 2204-A çağrısı, 2027 proje rehberi, DOCX proje yazım şablonu ve doğru dönem TYBS kılavuzu resmî TÜBİTAK bağlantılarından indirildi. MEB 2025 araştırma izni yönergesi/ekleri ile başvuru kılavuzu TTKB resmî bağlantılarından indirildi.
- `research/tubitak/forms-2026-2027/README.md` öğretmen görüşmesinde gereken ekleri, başvuru portalını, dosya kaynaklarını ve açık etik/KVKK sorularını etiketliyor. MEB dosyasındaki formlar birleşik yönerge PDF'sinin sonunda; MEB başvurusu çevrim içi.
- Resmî TTKB kılavuzunda zorunlu eğitim öğrencileri adına danışmanın başvurduğu ve bu öğrenci başvuru yolunda etik kurul belgesinin istenmediği doğrulandı. Bu yalnızca MEB başvuru şartıdır; TÜBİTAK rehberindeki insan katılımcılı çalışma hükmünün bu araştırmaya uygulanması danışmanla açık kalıyor.
- Doğrulama: `pdfinfo` ile beş PDF'nin sayfa sayıları (MEB 22/13, TÜBİTAK 17/110/13) ve A4 boyutları kontrol edildi; `unzip -t` ile DOCX bütünlüğü geçti. `pdftotext` mevcut ortamda kurulu değil; PDF metin çıkarımı denenmedi. Hiçbir belge doldurulmadı/gönderilmedi, katılımcı verisi kullanılmadı.
- Değişenler: `research/tubitak/forms-2026-2027/README.md`, altı resmî belge dosyası, `notes.md`, `backlog.md`, `backloglog.md`. Kaynaklar/özet: [`2027-2204-a.md`](research/tubitak/2027-2204-a.md), [TTKB başvuru kılavuzu](https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_07/19211911_arastirmauygulamaizinleribasvuruvedegerlendirmekilavuzu.pdf), [TTKB yönerge ve ekleri](https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_07/10132655_arastirmauygulamaizinleriyonergesiveekleri.pdf).

## 2026-12-23 — Öğrenci eğitimi olmadan yazılım projesi seçeneği

- TÜBİTAK 2027 Proje Rehberi §§3.2 ve 3.6.12 ile 2026–2027 çağrı sayfası tekrar kontrol edildi. Rehber yeni yazılım/ürün için mühendislik tasarım sürecini ve prototip test/iyileştirmeyi tarif ediyor. Öğrenci eğitim oturumu tüm projeler için evrensel koşul olarak sayılmıyor. Yazılım projesi için yöntem, uygun veri/analiz, ilgili çalışmalar, özgün değer ve bulgular bekleniyor. Çağrı tamamlanmış çalışma istiyor.
- Ludus için olası alternatif, öğrenme etkisi sorusunu seçilmiş blueprint/Verilog/simülatör tutarlılığını ölçen teknik tasarım sorusuna çevirmek. Mevcut depodaki oracle kapsamı 1/2/7/31/32 bit genişliklerde 1.920 vektör/çıkış karşılaştırmasını, 12 seeded 40 kapılı devrede 252 skaler karşılaştırmayı ve register/clock/reset/hiyerarşi izlerini içeriyor. Bu görüşmede testler yeniden çalıştırılmadı.
- Kapsam danışman tarafından onaylanmadı. Teknik testlerden öğrenci öğrenme sonucu çıkarılamaz. Katılımcı çalışması çıkarılırsa MEB/etik izin uygunluğu gerçek kapsam üzerinden tekrar incelenmelidir. Önceki sohbet özeti gelecekte yapılacak pilotu anlattığından, katılımcı çalışması yapılmazsa son başvuru sürümüne alınmamalıdır.
- Değişenler: `research/tubitak/2027-2204-a.md`, `notes.md`, `backlog.md`, `backloglog.md`. Doğrulama kaynak ve repo belgelerinin incelenmesi ile `git diff --check` kapsamındadır. Uygulama testleri ve benchmarklar çalıştırılmadı.
- Resmî kaynaklar: [2027 Proje Rehberi §§3.2 ve 3.6.12](https://tubitak.gov.tr/sites/default/files/2026-10/2204A_proje_rehberi_2027.pdf), [2204-A çağrı sayfası](https://tubitak.gov.tr/tr/yarismalar/2204-lise-ogrencileri-arastirma-projeleri-yarismasi).

## 2026-12-23 — İmzalı belgelerden TYBS teslimine kalan adımlar

- Kullanıcı, ekip belgeleri yazdırıp imzaladığını bildirdi. Hangi evrakların imzalandığı, MEB portal başvurusunun gönderilip gönderilmediği ve izin kararının çıkıp çıkmadığı teyit edilmedi.
- Güncel TÜBİTAK çağrısına göre MEB paydaşlarını hedefleyen araştırmada portal başvurusu sonucu alınan MEB Araştırma Uygulama İzin Belgesi PDF olarak TYBS'ye yüklenmelidir. Katılımcı öğrenciler için imzalı gönüllü katılım formu ve 18 yaş altı öğrenciler için veli onamı alınmalı, bu bilgi rapora yazılmalı, formlar talep hâlinde sunulmak üzere saklanmalıdır.
- TTKB kılavuzunda zorunlu eğitim öğrencilerinin TÜBİTAK 2204-A öğrenci projesi başvurusunu danışmanın çevrim içi yapması ve o MEB yolunda etik kurul belgesi aranmaması belirtiliyor. TÜBİTAK 2027 Proje Rehberi ise insan deneyleri ve araştırma etiğine ilişkin ayrı koşullar koyuyor; bu nedenle MEB başvuru istisnası TÜBİTAK'ın proje özelindeki etik kararını tek başına çözmüyor.
- TYBS'ye rapor dışında öğrenci/danışman ARBİS güncelliği, proje bilgileri, 150–250 kelimelik özet, en çok beş anahtar kelime, yapay zekâ kullanım beyanı, yüklemeler ve nihai “Onayla” adımı kalıyor. TYBS kılavuzu raporu 2–20 sayfalık PDF olarak tarif ediyor. Çağrı kapanışı 4 Ocak 2027 17.30.
- Doğrulama: 2026–2027 resmî TÜBİTAK çağrı sayfası, 2026–2027 TYBS kılavuzu, 2027 Proje Rehberi ve TTKB 2025 başvuru kılavuzu canlı olarak kontrol edildi. MEB/TYBS hesaplarına girilmedi, başvuru durumu görüntülenmedi, hiçbir izin veya başvuru gönderilmedi. `git diff --check` geçti. Uygulama testi bu belge kontrolü için gerekli değil.
- Kaynaklar: [TÜBİTAK çağrı sayfası](https://tubitak.gov.tr/tr/yarismalar/2204-lise-ogrencileri-arastirma-projeleri-yarismasi), [2027 TYBS başvuru kılavuzu](https://tubitak.gov.tr/sites/default/files/2026-09/tybs_basvuru_kilavuzu_2026-2027.pdf), [2027 Proje Rehberi, §§3.2 ve 3.6.12 dahil](https://tubitak.gov.tr/sites/default/files/2026-10/2204A_proje_rehberi_2027.pdf), [TTKB MEB başvuru kılavuzu](https://ttkb.meb.gov.tr/meb_iys_dosyalar/2025_07/19211911_arastirmauygulamaizinleribasvuruvedegerlendirmekilavuzu.pdf).

## 2026-12-23 — Katılımcısız teknik doğrulama ve rapor yönü

- Kullanıcı, öğrencilere eğitim verip quiz/ön-son ölçümü yapma planının zaman nedeniyle bittiğini bildirdi. Ürün içi quiz kalabilir; öğrenci araştırma ölçümü veya öğrenme etkisi başvuru raporuna alınmayacak. Katılımcısız mühendislik tasarımı, danışmanla kesinleştirilecek güncel çalışma yönü oldu.
- Araştırma sorusu taslağı, aynı `.bp` tasarımından çalışan tarayıcı benzetimi ile üretilen Verilog'un 1–32 bit aralığındaki seçilmiş kombinasyonel, sıralı ve hiyerarşik testlerde aynı sonuçları verip vermediğidir. Rapor iskeleti ve sınırlılıklar `research/tubitak/technical-validation-plan-2026-12-23.md` içinde.
- `tests/vector-verilog-oracle.mjs` genişliği 1–32 aralığındaki her değere çıkardı. 32 genişlik × 48 deterministik vektör × 8 kapı = 12.288 kapı/vektör sonucu Icarus 13.0 ile eşleşti. Her genişlikte altı yazmaç durum noktası, toplam 192 genişlik/durum gözlemi geçti. Ek olarak 12 seeded 40-kapılı devrede 252 skaler karşılaştırma ve paralel yol/modül oracle'ları geçti.
- Doğrulama `npm test` 32/32; `nix shell nixpkgs#iverilog -c npm run test:verilog`; `npm run build:css`; `nix shell nixpkgs#jekyll -c jekyll build` başarılı. `npm run test:e2e` Chromium `libglib-2.0.so.0` eksikliğinden dolayı tüm testleri başlatamadı. Nix Chromium alternatifi 166 MB indirme başlangıcında ilerleme göstermedi, deneme durduruldu. E2E geçer sayılmadı.
- Ürün uygulama kodu değişmedi; doğrulama kümesi ve rapor planı güncellendi. `research/quality/benchmark-gates.md`, `research/tubitak/2027-2204-a.md`, yeni teknik doğrulama planı, `tests/vector-verilog-oracle.mjs`, `notes.md`, `backlog.md` ve bu günlük değişti. `git diff --check` çalıştırıldı; zorunlu E2E tamamlanamadığı için push yapılmadı.
- Kanıt `Icarus` ile aynı test vektörlerinde davranış eşleşmesidir. Her olası devre, formal doğrulama, fiziksel FPGA timing/sentez, tüm tarayıcılar veya öğrenci öğrenmesi hakkında sonuç değildir.

## 2026-12-23 — Full-adder teşhis demo önerisi

- Başlangıçtaki algılama deneyi sağlıklı devre sınıfını dahil etmiyordu. Genişletilmiş [`research/examples/adder-pilot.mjs`](research/examples/adder-pilot.mjs) 5 kapıdaki 10 tek-gate substitution ve 8 girdiyi tarar, sağlıklı sınıfı da tanıya dahil eder.
- Sonuç: `carry OR→XOR` eşdeğer; diğer 9 kusur ve sağlıklı devre dahil 10 ayırt edilebilir sınıf. En küçük sabit tanı vektörleri `001, 010, 011, 110` (4). Adaptif minimax derinliği 3. Örnek iz `p XOR→AND`: `010 → 00`, `001 → 10`, tanı `0:AND`.
- Doğrulama: Node.js v24 ile script çalıştı ve sonuç assertion'ları geçti. Değişenler: `research/examples/adder-pilot.mjs`, `notes.md`, `backlog.md`, `backloglog.md`. Öneri olarak kaydedildi, ürün/araştırma kararı verilmedi. Commit yerel; push yapılmadı.

## 2026-12-23 — Dört örnekli tek kapı teşhis doğrulaması

- Kapsam: full-adder, 2/3 bit ripple adder ve 2 bit comparator; her örnekte sağlıklı devre ve tüm tek AND/OR/XOR tür değiştirmeleri, toplam 70 hipotez. Ölçümler `research/quality/diagnosis-results.json` ve CSV'ye yazıldı; ayrıntılı bulgular/varsayımlar `notes.md` içindedir. Rapor taslağı bağlantısı [`raports/tybs/rapor-taslagi.pdf`](raports/tybs/rapor-taslagi.pdf).
- Replay testi her hipotezi adaptif stratejide yeniden yürütüp bitişte tam eşdeğerlik sınıfını doğrular; ≤4 sorgu koşulunu ve sınıf ağırlıklı ortalama/en kötü derinliklerin benchmark ile eşleşmesini denetler. Comparator'ın 16 girdisi bağımsız tamsayı eşitliğiyle kontrol edilir. Giriş/çıkış anahtar sırası ters çevrilmiş gözlemler de kapsanır; sıfır kalan hipotez çözülmüş değildir.
- Sabit strateji en kötü/ortalama: FA 4/2.4, ripple-2 5/2.7895, ripple-3 5/2.75, comparator 4/3.1429. Adaptif: FA 4/2.4, ripple-2 3/2.5789, ripple-3 3/2.5714, comparator 3/2.8571. Eşdeğer sınıf sayıları 10/19/28/7; eşdeğer arıza ayrıntısı notes.md'dedir.
- `createDiagnosisSession` tabloyu oturum başına bir kez kurar ve nesne anahtar sırasından bağımsız karşılaştırır. Desteklenmeyen modül blokları ve çıkışlara ulaşmayan bloklar reddedilir. `node --test tests/diagnosis.test.mjs`: 9/9 geçti; Icarus tanı oracle'ı 4.840 devre/girdi eşleşmesi verdi.
- Doğrulama sınırı: bu, sentetik kombinasyonel ağlarda yazılım hipotezlerinin ve Verilog üretiminin ayrık vektörlerde eşleşmesidir; gerçek donanım, çoklu kusur, genel devre kapsamı veya pedagojik etki kanıtı değildir. Kullanıcı adaptif teşhis odağını onayladı ve teknik rapor taslağı teslim edildi; ekip incelemesi ile resmî başvuru/izin adımları açık.

## 2026-12-23 — Atölye ve TYBS paketi

- Atölyedeki Teşhis penceresi örnek devreyle veya uygun açık BP kopyasıyla çalışıyor. Önerilen giriş değiştirilebilir. Ölçümler ve eşdeğer olasılıklar gösteriliyor.
- `raports/tybs/` içindeki PDF, DOCX, HTML, özet ve yükleme notu ile `research/quality/diagnosis*` ölçümleri birlikte incelendi. Aynı 175 kelimelik özet kullanıldı.
- CSS, Jekyll, 41 birim testi, 65 Chromium testi, Icarus Verilog paketi ve 50/250/500 blok performans deneyi geçti. Teşhis için 70 olasılık ve 4.840 devre/giriş birleşimi kontrol edildi. Yöntem öğrenme etkisini ölçmüyor.
- Öğrencilerin özgün katkısını ve sonuçları danışmanla doğrulama, beyan ve belge kontrolü ile TYBS gönderimi ekibe ait. Başvuru gönderilmedi.

## 2026-12-23 — Bağımsız quiz kaldırıldı

- Sayfa, menülerdeki bağlantılar, betikler, veri dosyası ve özel stiller kaldırıldı. Tanıtım sayfası deney sonuçlarına bağlandı. Ders içi alıştırmalar korundu.
- Eski quiz testlerinin yerine sayfa ve iki betik için 404, menü bağlantıları ve Atölye gizliliği sınandı. CSS ve Jekyll derlemesi, 37 birim testi, 63 tarayıcı testi ve 50/250/500 blok denemeleri geçti. Verilog testleri artık kurulu Icarus aracını doğrudan kullanıyor. Tüm karşılaştırmalar geçti.

## 2026-12-24 — Ludus Circuitus raporu ve jüri provası

- Resmî 2204-A şablonuyla PDF, DOCX, HTML ve 177 kelimelik özet yenilendi. Tema Oyun ve Oyunlaştırma. İç yükleme notu kaldırıldı. Yedi kaynak, ayrı jüri provası ve gerçek katkı beyanı korundu.
- Deney arşivinden çalıştırılan dokuz test, tam arama, Icarus karşılaştırması ve ayrı Python denklemleri başarılı oldu. 4.840 çıkış vektörü eşleşti. 64 sınıfın yeniden üretilen ölçüm izleri CSV ile aynı. PDF altı sayfa, Times New Roman gömülü. Teslim dosyalarında ad, tema ve özet denetlendi.
- TYBS kaydı değiştirilmedi. Ekip üyelerinin kendi katkıları ve doğrulama adımları kendilerince beyan edilmelidir.

## 2026-12-24 — Görev dağılımı ve kullanım dönemi

Raporun PDF, DOCX ve HTML sürümleri ile yerel ZIP güncellendi. Araç katkıları ve ekip sorumlulukları ayrı belirtildi. İsimli sürüm depo dışında hazırlandı. İki PDF altı sayfa, özet değişmedi, ilk sayfa dışındaki sayfaların görüntüleri aynı. TYBS gönderimi yapılmadı.
