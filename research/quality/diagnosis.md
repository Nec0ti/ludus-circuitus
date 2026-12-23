# Adaptif tek kapı teşhisi: tekrar üretim ve sonuçlar

**Tarih:** 2026-12-23  
**Durum:** Kullanıcı adaptif teşhisi proje odağı olarak onayladı. Teknik rapor taslağı teslim edildi; ekip incelemesi ve resmî başvuru adımları açıktır.

## Kapsam

Dört kombinasyonel örnekte sağlıklı devre ve her AND/OR/XOR kapısının diğer iki kapı türüyle tek tek değiştirilmesi değerlendirilir. Bu, toplam 70 hipotezdir: tam toplayıcı 11, 2 bit ripple toplayıcı 21, 3 bit ripple toplayıcı 31 ve 2 bit eşitlik karşılaştırıcısı 7. Giriş satırları ikili girişlerin tam Kartezyen uzayıdır (8, 32, 128 ve 16 satır). Her hipotezde tüm giriş satırlarının çıktıları davranış imzası olarak alınır; aynı imzaya sahip hipotezler bir eşdeğerlik sınıfında kalır.

## Yöntem

`tests/diagnosis-benchmark.mjs` tam doğruluk tablolarını, hipotez sınıflarını ve sorgu derinliklerini üretir. Girişler sözlük sırasına göre bit vektörüne çevrilip enumerate edilir; tabloda giriş ve çıkış nesnelerinin anahtarları normalize edilir.

- **Sabit greedy:** Her adımda henüz ayrılmamış sınıf çiftlerinin en çoğunu ayıran giriş satırını seçer; eşitlikte ilk enumerate edilen satırı alır. Çift kalmayana veya yeni satır ayırma sağlamayana kadar devam eder.
- **Adaptif greedy:** Gözlenen çıktıya uymayan hipotezleri eler; kalan sınıfları en çok ayıran henüz kullanılmamış satırı yine aynı eşitlik kuralıyla seçer. Bu karar ağacının her dalında seçim yeniden yapılır.
- **Sabit optimum:** 16 veya daha az giriş vektöründe alt kümeler eksiksiz taranır ve tüm ayırt edilebilir sınıf çiftlerini ayıran en küçük sabit küme bulunur. Büyük alanlarda maliyet nedeniyle bu değer hesaplanmaz (`null`). Bu değer greedy seçimiyle karıştırılmamalıdır.
- Ortalama derinlik, başlangıçtaki eşdeğerlik sınıflarına eşit ağırlık verir. Eşdeğer hipotezler tek sınıf olarak sayılır.

Greedy ölçümler için herhangi bir optimalite, her boyutta kazanç veya kullanıcı öğrenmesi iddiası yapılmaz. Bu karşılaştırma yalnızca belirtilen devreler ve skor kuralı içindir.

## Sonuçlar

| Devre | Giriş satırı | Hipotez | Ayırt edilebilir sınıf | Sabit greedy en kötü / ortalama | Adaptif greedy en kötü / ortalama | Sabit optimum |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Tam toplayıcı | 8 | 11 | 10 | 4 / 2.4000 | 4 / 2.4000 | 4 |
| 2 bit ripple | 32 | 21 | 19 | 5 / 2.7895 | 3 / 2.5789 | hesaplanmadı |
| 3 bit ripple | 128 | 31 | 28 | 5 / 2.7500 | 3 / 2.5714 | hesaplanmadı |
| 2 bit eşitlik karşılaştırıcısı | 16 | 7 | 7 | 4 / 3.1429 | 3 / 2.8571 | 4 |

Eşdeğer arızalar:

- Tam toplayıcı: `carry OR→XOR`, sağlıklı devreyle aynı sınıfta.
- 2 bit ripple: `c0 OR→XOR` ve `cout OR→XOR`, sağlıklı devreyle aynı sınıfta.
- 3 bit ripple: `c0 OR→XOR`, `c1 OR→XOR`, `cout OR→XOR`, sağlıklı devreyle aynı sınıfta.
- Comparator: tüm hipotezler ayrı sınıf.

Makinece okunabilir sonuçlar [`diagnosis-results.json`](diagnosis-results.json) ve [`diagnosis-results.csv`](diagnosis-results.csv) dosyalarındadır.

## Doğrulama ve tekrar çalıştırma

Dört örneğin 70 hipotezi adaptif olarak yeniden oynatılır; testler her duruşta doğru tam eşdeğerlik sınıfını, en çok dört ölçümü ve benchmark ile eşleşen sınıf-ağırlıklı en kötü/ortalama değerleri denetler. Comparator için tüm 16 giriş bağımsız tamsayı eşitliğiyle sınanır. Girdi ve gözlenen çıktı nesnelerinin ters çevrilmiş anahtar sırası test edilir. Hiç hipotez kalmaması çözüm sayılmaz. Desteklenmeyen modül ve çıkışlara bağlı olmayan bloklar ret edilir.

Icarus oracle'ı sağlıklı ve arızalı bütün hipotezleri tam giriş uzaylarında Verilog ile karşılaştırdı: toplam **4.840 devre/girdi** durumu eşleşti. Genel paket doğrulamasında **41 test geçti**; yerel test komutları:

```sh
node tests/diagnosis-benchmark.mjs
node --test tests/diagnosis.test.mjs
nix shell nixpkgs#iverilog -c node tests/diagnosis-oracle.mjs
npm test
nix shell nixpkgs#iverilog -c npm run test:verilog
```

## Sınırlılıklar

Yalnızca en çok 7 tek bit giriş, 20 AND/OR/XOR adayı ve 40 desteklenen tek bit blok sınırı vardır. Kusur modeli tek gate substitution ile sınırlıdır. Sonuçlar sentetik kombinasyonel blueprint'ler ve ayrık test vektörleri içindir; çoklu kusur, sıralı tasarım, gerçek FPGA davranışı, tüm olası devreler, tüm tarayıcılar veya öğrenci öğrenme kazanımı hakkında kanıt değildir. Resmî başvuru uygunluğu ve ekip incelemesi bu teknik doğrulamadan ayrı açık işlerdir.
