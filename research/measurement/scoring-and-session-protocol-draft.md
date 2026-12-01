# Mantık Kontrolü: uygulama ve puanlama yönergesi

**Durum: danışman/alan öğretmeni incelemesi için taslak.** Bu belge onaylı araştırma protokolü veya geçerliği kanıtlanmış bir ölçme aracı değildir. Öğrenci denemesi ya da veri toplama izni vermez. Uygulama ancak gerekli okul/MEB izinleri, onamlar ve ölçme aracının onayından sonra yapılabilir.

Bu ek, mevcut A/B belirtkesini uygulama sırasında aynı biçimde yürütmek ve puanlamayı denetlenebilir kılmak için hazırlandı. Kazanım tanımları ve form eşlemesinin gerekçesi için [`quiz-blueprint.md`](quiz-blueprint.md), araştırma tasarımı ve örneklem sınırları için [`learning-study.md`](learning-study.md) incelenmelidir.

## Ölçülen üç kazanım

| Öncelik | Kod | Görevde görülen beceri | Madde kimlikleri | Raporlanacak ham puan |
|---|---|---|---|---:|
| Birincil | Paralel yollar | Aynı girişlerden beslenen bağımsız kombinasyonel yolların iki çıkışını ve Verilog `assign` ilişkisini tahmin etme | p1–p4 | 0–4 / 4 |
| İkincil | Blok–Verilog eşlemesi | Kapı ile Verilog operatörünü ve `assign` bağlantısını eşleme | v1–v2 | 0–2 / 2 |
| İkincil | Clock ve yazmaç | D değerinin yükselen kenarda Q'ya alınmasını ve kenarlar arasında Q'nun korunmasını anlama | s1–s2 | 0–2 / 2 |

İkincil puanlar iki maddeden oluştuğu için yalnız betimleyici ve keşfedici ele alınmalıdır. Birincil sonuç önceden belirlenmiş ana sonuç olarak ayrı gösterilir. Maddelerin A/B'de aynı beceriye göre tasarlanmış olması, formların eşdeğerliğini kanıtlamaz.

## Cevap anahtarı

Harfler her formdaki ekranda/kağıtta görünen A–D seçeneklerini belirtir. Bu anahtar `assets/js/quiz-data.mjs` içindeki `answer` değerleriyle karşılaştırılmıştır.

| Madde | Kazanım | A formu | B formu |
|---|---|---:|---:|
| p1 | Paralel yollar | B | A |
| p2 | Paralel yollar | C | D |
| p3 | Paralel yollar | D | B |
| p4 | Paralel yollar | A | C |
| v1 | Blok–Verilog | A | C |
| v2 | Blok–Verilog | B | D |
| s1 | Clock ve yazmaç | C | A |
| s2 | Clock ve yazmaç | D | B |

## Puanlama kuralı

- Her madde yalnız **1** (anahtarla aynı seçenek) veya **0** (yanlış/boş) alır. Kısmi puan ve sonradan cevap düzeltme yoktur.
- Form tamamlandıktan sonra toplam doğru sayısı `0–8` olarak hesaplanır. Görsel karşılaştırma için yüzde `doğru / 8 × 100` formülüyle bulunur; ürün quiz'inin tam sayı görünümü kullanılırsa yarım değerler en yakına yuvarlanır (ör. `5/8 = 62,5`, ekranda `63/100`). Ham `5/8` değerini raporda da koruyun.
- Kazanım puanları ayrı ham doğru/toplam olarak yazılır: paralel yollar `/4`, blok–Verilog `/2`, clock–yazmaç `/2`. İkincil `/2` alt puanlarını hassas bir başarı ölçeği veya öğrenci düzeyi sınıfı gibi yorumlamayın.
- Boş bırakma varsa eksik yanıtı **0** sayma kuralı ancak danışman onayı ve uygulama öncesi kayıtla kullanılabilir. Mevcut web quiz'i bütün sorular yanıtlanmadan sonuç vermez; kâğıt/çevrimdışı uygulama bu davranışı kendiliğinden varsaymamalıdır.

### Hesaplama örnekleri (tamamen varsayımsal)

**Örnek 1 — Form A:** p1=B, p2=C, p3=A, p4=A, v1=A, v2=D, s1=C, s2=B yanıtları olsun. Anahtara göre p1, p2, p4, v1 ve s1 doğru: toplam **5/8 = 62,5/100** (tam sayı gösteriminde **63/100**); paralel **3/4**, blok–Verilog **1/2**, clock–yazmaç **1/2**. Birincil sonuç 3/4 olarak ayrıca tutulur.

**Örnek 2 — Form B:** p1=A, p2=D, p3=B, p4=C, v1=C, v2=D, s1=A, s2=B yanıtları olsun. Tümü doğru: toplam **8/8 = 100/100**; paralel **4/4**, blok–Verilog **2/2**, clock–yazmaç **2/2**.

Örnekler öğrenci verisi değildir; gerçek katılımcı sonucu, dağılımı veya beklenen etkiyi temsil etmez.

## İpucu vermeyen oturum taslağı

Danışman protokolü onaylarsa aşağıdaki standart akış kullanılabilir. Süre, materyal ve A/B sırası okul koşullarında uygulanabilir olacak biçimde danışman tarafından kesinleştirilip MEB'e sunulan dosyalara eklenmelidir.

1. **Ön koşulları doğrula:** gerekli izin ve onamları, gönüllülük koşulunu, sessiz ve benzer çalışma ortamını, cihaz/kağıt kullanılacaksa aynı materyali doğrula. Katılmayan veya bırakmak isteyen öğrenciye baskı uygulanmaz. Test formuna ad-soyad veya gereksiz kişisel bilgi eklenmez. Ön-son eşleştirme için çalışma kodu gerekiyorsa biçimi ve korunması ayrıca onaylanır.
2. **Araç sürümünü sabitle:** iki formun metni, seçenek sırası, süre sınırı ve yönergesi oturumdan önce kilitlenir. A/B cevap anahtarı öğrenciye gösterilmez. Her koşulda aynı uygulayıcı metni ve süre kullanılır.
3. **Ön-testte öğretim yapma:** form verilmeden önce paralellik, kapı doğruluk tablosu, Verilog işleci veya clock davranışını açıklama; örnek çözme, doğru/yanlış geri bildirimi, yönlendirici beden dili ya da seçenek eleme yardımı verme. Öğrenci soru sorarsa yalnız yönergenin tekrarını yap; kavramı açıklama.
4. **Tarafsız yönergeyi aynen oku:** “Bu form, dijital devrelerle ilgili mevcut düşünceni anlamak için hazırlanmıştır. Her soruyu kendi başına yanıtla. Emin olmadığın soruda en uygun seçeneği işaretleyebilirsin. İstersen katılmayabilir veya istediğin zaman bırakabilirsin. Sorunun ne sorduğu dışında çözüm ipucu veremeyeceğim.” Okul notu/öğretmen ilişkisi hakkında ancak danışman ve okul bunun doğru olduğunu onaylarsa “Katılmaman veya bırakman okul notunu ve öğretmeninle ilişkini etkilemez” cümlesi eklenebilir. Bu metin izin dosyasına eklenecek taslaktır; danışman/okul onayı olmadan kullanılmaz.
5. **Süre ve yardım:** tüm öğrenciler aynı önceden belirlenmiş süreyi alır. Süre boyunca cevabı açıklama, ipucu verme, doğruluk bildirme veya çevrimiçi arama/akranla konuşma olanağı sağlama. Teknik/erişilebilirlik ihtiyacı olursa aynı uyarlama her iki koşulda da protokole yazılır; verilen yardım kayda geçirilir.
6. **Ön-test sonrasında cevap anahtarı gösterme:** mevcut `/quiz/` uygulaması tamamlanınca doğru seçenek ve açıklama gösterir. Bu geri bildirimli ürün akışı araştırma oturumunda kullanılmamalıdır. Onaylı ayrı bir uygulama/kağıt formu ya da sonuç açıklamasını kapatan araştırma kopyası gerekir. Öğretim/atölye etkinliği bittikten sonra son-test tamamlanmadan doğru cevapları tartışmayın.
7. **Son-test ve form sırası:** başlangıç ve bitiş ölçümleri için A/B formlarından farklı form kullanılması planlanıyorsa, A→B ile B→A sırasını dengeli ve önceden belirlenmiş bir düzenle dağıtmayı danışman değerlendirsin. Karşılaştırmalı tasarım seçilirse iki koşulda da aynı sıra dengesi uygulanmalıdır. Bu öneri A/B güçlüklerinin eşit olduğunu göstermez; form sırası ve olası tekrar etkisi analiz notunda belirtilir.
8. **Puanla ve kontrol et:** yanıtlar yalnız anahtara göre puanlanır. Önceden onaylanmış eksik yanıt kuralı uygulanır; cevap anahtarını sonradan değiştirme. İkinci bir puanlayıcı kâğıt formu anahtardan bağımsız yeniden kontrol edebilir. Anlaşmazlıkta, kimlik bilgisi eklemeden madde ve kural üzerinden çözüm kayda alınır.
9. **Sonuçları sınırlı yorumla:** önceden seçilmiş birincil puanı ve iki ikincil ham puanı birlikte ama ayrı raporla; örneklem, form sırası, eksikler ve uygulama sapmalarını açıkla. Küçük örneklem veya eşdeğerliği incelenmemiş formlarla tek başına nedensel etki, genellenebilirlik ya da kanıtlanmış ölçme geçerliği iddiası çıkarma.

## Danışmanla kararlaştırılacaklar

- Kağıt form mu, geri bildirimsiz ayrı web kopyası mı kullanılacak; web kullanılırsa istemci/sunucu veri akışı ne olacak?
- Uygulama süresi, eksik/boş yanıt kuralı ve ön-son form sırası ne olacak?
- Ön-son yanıtların eşleştirilmesi için izinli, takma adlı bir kod gerekli mi; kod kimde ve ne kadar süre tutulacak?
- Başlangıç düzeyi lise öğrencileriyle yapılacak bilişsel görüşme/form anlaşılabilirliği incelemesi için ayrıca izin gerekiyor mu ve formu kim gözden geçirecek?

Kararlar danışman ve ilgili izin mercilerince verilmeden bu taslak bir araştırma aracı olarak uygulanmamalı. Ham cevap anahtarı veya oturum yönergesini sonuç varmış gibi kullanmayın; danışman, okul ve izin merciinin değerlendirmesini alın.
