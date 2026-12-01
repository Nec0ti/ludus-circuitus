---
layout: default
title: Paralel yollar
description: Verilog satırlarının donanım yollarını neden sıraya koymadığını öğren.
permalink: /docs/paralel-yollar/
reading_time: 3
docs_practice: true
---
<div class="site-width docs-shell">
  {% include docs-nav.html %}
  <article class="docs-article">
    <p class="eyebrow eyebrow-ink">Temel ders · 4 / 6</p>
    <h1>Paralel yollar nasıl çalışır?</h1>
    <p class="docs-reading-time">Yaklaşık {{ page.reading_time }} dakika</p>
    <p class="docs-intro">Bu dersin sorusu: Bir devrede farklı kapılar aynı anda nasıl iş yapabilir?</p>
    <nav class="docs-page-toc" aria-label="Bu sayfadaki konular"><b>Bu sayfada</b><a href="#iki-yol">İki bağımsız yol <small>1 dk</small></a><a href="#bagimlilik">Sinyal bağımlılığı <small>1 dk</small></a><a href="#kendini-dene">Kendini dene <small>1 dk</small></a></nav>
    <h2 id="iki-yol">İki bağımsız yol <span class="docs-section-time">~1 dk</span></h2>
    <p>Yarım toplayıcıda A ve B, hem XOR'a hem AND'e bağlanır. XOR Toplamı, AND Taşımayı hesaplar. Bunlar aynı girişleri kullanan iki ayrı donanım yoludur; girişler belli olduğunda ikisi de kendi çıkışını birlikte hesaplar.</p>
    <p>FPGA, tasarlanan mantık yollarının çip içinde kurulabildiği programlanabilir bir donanımdır. Verilog'daki <code>assign</code> satırlarını bir komut listesi gibi sırayla çalıştırmaz; her satır ayrı bir sinyal ilişkisini tarif eder. Animasyon mantıksal sinyal değerlerini izler; akımı ya da kapıların fiziksel hızını göstermez.</p>
    <h2 id="bagimlilik">Bağlantı varsa sonuç ona bağlıdır <span class="docs-section-time">~1 dk</span></h2>
    <p>Bir kapının çıkışını başka bir kapının girişine bağladıysan ikinci kapı ilk sinyalin değerini kullanır. Bu iki işlem arasında bir bağımlılık vardır. “Paralel” demek bütün bağlantı sırasını unutmak değil; birbirinden bağımsız yolların birlikte değerlendirilmesi demektir.</p>
    <h2 id="kendini-dene">Kendini dene <span class="docs-section-time">~1 dk</span></h2>
    <form class="docs-practice" data-docs-practice data-answer="together" data-correct-text="Doğru. 1 AND 1 taşıma 1, 1 XOR 1 toplam 0 verir. İki ayrı yol aynı girişlerden birlikte hesaplanır." data-retry-text="Önce kapıların kuralıyla iki çıkışı bul: AND iki giriş de 1 ise 1, XOR girişler aynıysa 0 verir. Sonra bir yolun diğerini bekleyip beklemediğini düşün.">
      <fieldset>
        <legend>A=1 ve B=1 iken AND Taşımayı, XOR Toplamı hesaplıyor. Çıkış değerleri ve çalışma ilişkisi hangisidir?</legend>
        <div class="docs-practice-options">
          <label class="docs-practice-option"><input type="radio" name="parallel-check" value="serial" required> Taşıma 1, Toplam 0; önce XOR, sonra AND hesaplanır</label>
          <label class="docs-practice-option"><input type="radio" name="parallel-check" value="wrong-values" required> Taşıma 0, Toplam 1; iki çıkış birlikte hesaplanır</label>
          <label class="docs-practice-option"><input type="radio" name="parallel-check" value="together" required> Taşıma 1, Toplam 0; iki çıkış kendi yolunda birlikte hesaplanır</label>
        </div>
        <button class="btn btn-sm btn-primary" type="submit">Yanıtı denetle</button>
        <p class="docs-practice-feedback" data-feedback aria-live="polite"></p>
      </fieldset>
    </form>
    <aside class="docs-callout"><b>Atölyede dene</b><p>Devre Atölyesi'nde başlangıç yarım toplayıcısında A ve B girişlerini 1 yap. Taşıma ve Toplam çıkışlarının ikisi de aynı giriş değişiminde güncellenir.</p><a href="{{ '/playground/' | relative_url }}">Devre Atölyesi'ni aç</a></aside>
    <div class="docs-next"><a href="{{ '/docs/saat-yazmac/' | relative_url }}">Sonraki: Saat ve yazmaç</a></div>
  </article>
</div>
