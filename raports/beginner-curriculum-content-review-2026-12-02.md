# Türkçe başlangıç yolu içerik incelemesi — 2026-12-02

## Kapsam ve sonuç

Türkçe başlangıç derslerinin içeriği ilk olarak `3112a82` tabanında incelendi. PR #85’in `00dd660` merge tabanına geçtikten sonra bu rapordaki ders ve E2E dosyası satır referansları yeniden doğrulandı. **Maddi kavram veya sıralama kusuru bulunmadı; ders içeriği değiştirilmedi.** Bu kayıt içerik incelemesidir; hedef yaş grubunda öğrenme değerlendirmesi değildir.

## Ders sırası ve içerik bulguları

1. **0 ve 1: dijital sinyaller** — `docs/dijital-sinyaller.md:17–25`, “Bir sinyalin iki hali”, “İkilik sistem ne demek?” ve “Sinyal, bilginin yoludur”. Bit, 0/1 ve sinyal giriş düzeyinde tanımlanıyor; düğme eşlemesi açıkça basit bir örnek olarak sunuluyor. Çok bitli değerlerin basamakları, `1001₂ = 9` ve `10₂ = 2` örnekleriyle açıklanıyor.
2. **Mantık kapıları ve doğruluk tabloları** — `docs/mantik-kapilari.md:17–29`, “Doğruluk tablosu nasıl okunur?”, “AND, OR ve XOR” ve “NAND, NOR ve XNOR”. İki girişin dört olasılığı belirtiliyor; AND/OR/XOR ve terslenmiş kapı tabloları tutarlı.
3. **İki kapı, bir yarım toplayıcı** — `docs/yarim-toplayici.md:17–24`, “İki tek bitin toplamı”, “Toplam ve taşıma” ve “Dört giriş durumunu kontrol et”. `1+1=10₂`; XOR toplam bitini, AND taşıma bitini veriyor.
4. **Paralel yollar nasıl çalışır?** — `docs/paralel-yollar.md:17–21`, “İki bağımsız yol” ve “Bağlantı varsa sonuç ona bağlıdır”. Yarım toplayıcının XOR ve AND yolları aynı girişlerden beslenen bağımsız yollar olarak tanımlanıyor; başka bir kapının çıktısına bağlı yolun o sinyale bağımlı olduğu ayrıca açıklanıyor. Metin `assign` satırlarını komut sırası gibi göstermiyor ve animasyonun fiziksel hız/akım göstermediğini belirtiyor.
5. **Saat ve yazmaç** — `docs/saat-yazmac.md:19–26`, “Yazmaç bir değeri tutar” ve “Bir tikte ne olur?”. Yazmaç yükselen clock kenarında D’yi Q’ya alıyor, kenarlar arasında Q’yu tutuyor; başlangıç `X`’i bilinmeyen değer olarak, Reset’i ayrı eylem olarak açıklıyor.
6. **Bloktan Verilog’a** — `docs/bloktan-verilog.md:17–28`, “Module, devrenin sınırını çizer” ve “Assign, mantık bağlantısını tarif eder”. Giriş/çıkış blokları `input`/`output` portlarıyla; XOR/AND yolları da `assign` satırlarıyla eşleniyor. İki satırın sıralı komut değil sinyal ilişkisi olduğu açıkça söyleniyor.

Bu sıra, temel kavramlardan kapılara ve küçük bir devreye; bağımsız ve bağımlı yollardan clock’lu duruma, sonra Verilog gösterimine ilerliyor. Teknik içerik için tutarlı kaynak haritası `research/references/index.md` içindedir; bu inceleme yeni dış kaynak taraması yapmadı.

## Süre ve öz kontrol kanıtı

- `docs/index.html:17–26` temel bölümünü `2 + 4 + 4 + 4 + 3 + 4 + 3 = 24` dakika olarak listeliyor (kurs haritası ve altı ders). Atölye rehberi ile blok kataloğu `9 + 11 = 20` dakika; bu iki bölümün toplamı 44 dakikadır (`docs/index.html:29–33`).
- Ayrı “Projeyi bilgisayarında çalıştır” yerel kurulum bölümü 6 dakika daha veriyor (`docs/index.html:36–37`). Dolayısıyla yaklaşık 50 dakika hesabı temel + atölye + yerel kurulum toplamıdır (`24 + 20 + 6`); hata açıklamalarının ayrıca belirtilen 3 dakikası bu toplama dahil değildir (`docs/index.html:40–43`). Süreler tahmindir; ölçülmüş okuma süresi değildir.
- Öz kontrollerde yerel form, `fieldset`/`legend`, etiketlenmiş radyo seçenekleri ve `aria-live="polite"` geri bildirim bulunuyor; örnek: `docs/paralel-yollar.md:22–34`.
- `tests/e2e/docs.spec.mjs:255–304` mevcut E2E kaynağında altı ders için Space ile seçme, Tab/Enter ile denetleme, yanlış/doğru geri bildirim, dar ekran taşmaması ve ağ yazma isteği olmaması kontrollerini içeriyor. Bu inceleme testi çalıştırmadı; bu kod ekran okuyucuyla gerçek kullanıcı testinin kanıtı değildir.

## Sınırlar

Bu bir belge ve kaynak kod incelemesidir. Ortaokul öğrencileriyle anlaşılabilirlik, bireysel okuma süresi, erişilebilirlik kullanıcı testi veya öğrenme kazanımı ölçülmedi. Mevcut metinlerde öğrenme etkisi kanıtlanmış sonuç gibi sunulmuyor. Bu kayıt için katılımcı verisi kullanılmadı.
