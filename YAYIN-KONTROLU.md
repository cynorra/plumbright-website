# Material Guides yayın kontrolü

## Yerel içerik ve veri kaynağı

Yerel Markdown derlemesi ile GitHub Actions üretim derlemesi farklı kaynak kullanabilir. Üretim iş akışı Supabase'den okuyor. Sayfa sayısının aynı olması metinlerin eşleştiğini göstermiyor.

1. `node scripts/publication-check.mjs --backup` yayımdaki rehberlerin içerik alanlarını tarih damgalı JSON olarak saklar. Bu dosya tüm veritabanının yedeği değildir. Taslaklar ve zamanlanmış içerikler kapsam dışındadır.
2. Betik yerel dosyaları, son Git kaydını ve Supabase'i karşılaştırır. `conflicts` listesi doluysa uzak değişiklikleri dosya bazında incele. Git tabanı değişirse karşılaştırmayı tekrar değerlendir.
3. Onaylı yayın işleminde sadece değişen rehberleri eşitle. Supabase değişiklikleri otomatik dağıtım tetikleyebilir. İki yeni sayfaya giden bağlantıları içeren site kodu da üretim dalında bulunmalı.
4. Eşitleme sonrası `node scripts/publication-check.mjs --require-match` ile karşılaştır. Ardından Supabase ortam değişkenleriyle üretim derlemesini ve `node scripts/check-links.mjs` kontrolünü çalıştır.
5. `node scripts/check-readiness.mjs` yerel dist klasörünü Chrome ile kontrol eder. `node scripts/review-sources.mjs` dış bağlantı raporunu yeniler. HTTP 200, teknik iddianın kaynakta yer aldığını kanıtlamaz.

## Reklam ve hesap kontrolleri

- Yerel sürümde ads.txt ve yayıncı meta etiketi korunuyor. Reklam betiği yüklenmiyor. Eski tarayıcı tercihi reklam izni olarak kullanılmıyor.
- AdSense hesabındaki yayıncı numarasını doğrula. Gizlilik ve mesajlar bölümünde [Google'ın sertifikalı CMP koşullarını](https://support.google.com/adsense/answer/13554116?hl=en) karşılayan kurulumu ve ilgili bölgelerde mesajın yayımlandığını kontrol et. Mevcut sürümde hesap ayarı tek başına reklamları açmaz.
- Reklamlar açılacaksa sağlayıcının entegrasyonunu, tercih değiştirme bağlantısını ve gizlilik metnini birlikte güncelle. Yeni ziyaret, ret, kabul ve izni geri çekme akışlarında ağ isteklerini ayrı ayrı kontrol et.
- Canlıda /project-planner/, /research/, /ads.txt, /robots.txt, /sitemap-index.xml ve değişen rehberlerin durumlarını kontrol et. Search Console canlı URL testi, dizin raporu, gerçek kullanıcı performansı ve AdSense Politika Merkezi ayrı hesap erişimi gerektirir.
