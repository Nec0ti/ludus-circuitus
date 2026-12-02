# `.bp` içe aktarma ve yerel kayıt güven sınırı incelemesi — 2026-12-02

## Kapsam

İnceleme, kaynak kod için `1c484b407d8fb90cfe00b8b8790c738169589585` snapshot'ını (PR #86 sonrası) esas alır. PR #87 (`d70665c`) yalnız takip kayıtlarını değiştirdi; denetlenen `assets/js/` ve ilgili test dosyaları bu aralıkta değişmedi. Yalnız blueprint dosyası içe aktarma, proje doğrulama, DOM'a kullanıcı metni yerleştirme ve Atölye localStorage yükleme/kaydetme yolları incelendi.

Bu, tüm uygulamanın, tarayıcı motorunun, uzantıların veya origin ele geçirilmesi senaryolarının güvenlik denetimi değildir. Maksimum geçerli blueprint'in arayüz tepki süresi ölçülmedi; kod sınırlarının pahalı girdiyi sınırlaması kaynak incelemesinden çıkarımdır.

## Bulgular

- `assets/js/playground.mjs:16,881-892`: içe aktarma dosya boyutunu `file.text()` ve JSON çözümlemesinden önce 1 MiB ile sınırlar; fazla büyük dosya `VL6002`, JSON/biçim hatası `VL6001` veya doğrulayıcının tanımlı koduyla gösterilir. Hata yolunda etkin belgenin önceki blueprint'i ve adı geri yüklenir; hata sırasında `persist()` çağrılmaz.
- `assets/js/project.mjs:21-48,141-168` ve `assets/js/engine.mjs:47-77,105`: dosya başına düğüm/bağlantı sınırları 500/2.000; proje en fazla 8 belge alır. Blok türü/kimliği, Verilog sinyal adları, port ve bağlantılar, bit genişliği ve zorunlu girişler doğrulanır. Modül bağımlılık döngüsü `VL4003`; kombinasyonel sinyal döngüsü `VL1004` olur. Modül genişlemesi 500 blokla sınırlandırılır ve taşma `VL4004` ile reddedilir. Böylece sınırsız hiyerarşi genişlemesi kabul edilmez; bu üst sınırlarda çalışma süresi ölçülmedi.
- `assets/js/playground.mjs:6-10,179-212,325-330,385-400,559-582,121-138`: BP/node adları ve dosya adları DOM'a metin/öznitelik olarak eklenir. İçe aktarılan değerleri HTML olarak yorumlayan kullanım görülmedi; tek `innerHTML` ataması `persist()` içindeki sabit uygulama metnidir. Bu, incelenen yollar için DOM injection bulgusu olmadığı anlamına gelir; tüm UI için genel bir XSS garantisi değildir.
- `assets/js/playground.mjs:121-138,1186-1197`: kaydetme hatası yakalanır. Başlangıçta yerel JSON yüklenir ve `validateProject()` ile doğrulanmadan bellekteki varsayılan belgeyi değiştirmez. Okunamayan/geçersiz değer `VL6001` ile bildirilir ve bu hata yolu bozuk depolama değerini silmez veya üzerine yazmaz. Daha sonraki normal bir kullanıcı kaydetmesi doğal olarak aynı localStorage anahtarlarını güncelleyebilir.

## Test ve CI kanıtı

- Snapshot `1c484b4` üzerinde `npm test`: **31/31 geçti**.
- `tests/e2e/playground.spec.mjs:599-619` geçerli import, tam 1 MiB dosya, bozuk JSON, 1 MiB üstü dosya ve ret sonrası önceki belgeyi koruma akışlarını kapsıyor. `tests/project.test.mjs:124-138` modül döngüsünü; `tests/engine.test.mjs:76-83` kombinasyonel döngüyü test ediyor.
- Bu worktree'de hedefli Playwright E2E çalıştırılmadı: taze Jekyll `_site` çıktısı yoktu ve `bundle` komutu kurulu değildi. Ana dal Pages CI run [`46771254576`](https://github.com/Nec0ti/ludus-circuitus/actions/runs/46771254576), `1c484b4` SHA'sında `npm test`, `npm run test:verilog` ve `npm run test:e2e` adımlarını içeriyor; build ve deploy başarılı tamamlandı. Bu, CI'daki tam E2E kapısının geçtiğine kanıttır; yerel hedefli E2E'nin bu incelemede çalıştırıldığı anlamına gelmez.

## Sonuç

İncelenen `.bp` import ve localStorage yollarında, somut bir trust-boundary açığı veya hatalı kullanıcı verisinin önceki belgeyi sessizce yok etmesi bulgusu saptanmadı. Hata kodları ve koruma davranışı mevcut testlerle kısmen güvence altında. Kullanıcı kontrollü metin için ek XSS denemesi, maksimum boyut/performance benchmark'ı ve tarayıcı/hosting çevresinin denetimi bu incelemenin kapsamı dışındadır.
