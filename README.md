# Dino Dostlar

3–4 yaş çocuklar için geliştirilen, **Türkçe sesli**, dokunmaya dayalı ve çevrimdışı çalışabilen (PWA) dinozor öğrenme web uygulaması.

- **Canlı Adres (GitHub Pages)**: `https://gokayyilmaz.github.io/toddlers-dinosaur/`
- **Depo**: `gokayyilmaz/toddlers-dinosaur`

---

## Özellikler

- **Okuma Gerektirmeyen Arayüz**: Ekranda yalnızca dinozor isimleri görünür; tüm bilgiler, yönlendirmeler ve geri bildirimler sıcak Türkçe seslendirme (`tr-TR-EmelNeural`) ve ikonlarla verilir.
- **12 Dinozor ve Dinozor Arkadaşı**: T-Rex, Triseratops, Brakiyozor, Stegozor, Ankilozor, Velosiraptor, Pteranodon, Spinozor, Parasorolofus, Diplodokus, Pakisefalozor, Mozasor.
- **Her Dinozor İçin 5 Sesli Bilgi**: Ne yer, Ne kadar büyük, Özelliği, Nasıl hareket eder ve Eğlenceli bilgi + dokununca eğlenceli kükreme ve zıplama.
- **2 Mini Oyun (5 Turlu, Ceza Yok)**:
  - **Hangisi?**: Dino sorar, çocuk 3 görsel arasından doğru dinozoru seçer.
  - **Ne yer?**: Dinozorun ot (bitki), et veya balık mı yediğini eşleştirir.
- **Her Cihazda Tutarlı Görünüm ve Ses**: Önceden üretilmiş MP3 sesler, yerel 3D Fluent Emoji ikonları ve tutarlı çizgi film illüstrasyonları.
- **PWA & Çevrimdışı Destek**: "Ana Ekrana Ekle" ile tam ekran uygulama gibi açılır; ilk yüklemeden sonra internetsiz de çalışır.
- **Mobil Öncelikli**: iOS Safari 15.4+ ve Android Chrome 100+ üzerinde dikey ve yatay ekran yönlerinde sorunsuz çalışır (`320px` telefonlardan iPad'e kadar).

---

## Yeni Bir AI Agent İle Projeyi Kodlama Başlangıç İstemi

Bu repodaki tüm spesifikasyonlar ve agent yönergeleri hazırlanmıştır. Yeni bir konuşmada kodlama yapacak AI agent'a aşağıdaki mesajı kopyalayıp verebilirsiniz:

```text
Bu projeyi AGENTS.md, docs/SPEC.md, docs/CONTENT_TR.json ve .agents/ altındaki tüm skill ve agent dosyalarını okuyarak sıfırdan geliştir.

Kurallar:
1. AGENTS.md içindeki M0'dan M8'e kadar tüm aşamaları sırasıyla eksiksiz uygula.
2. Her aşamanın doğrulama testlerini çalıştırıp geçmeden git commit ve git push yapma.
3. Görselleri image-generator ile üretip optimize-images.mjs ile WebP'ye çevir ve read_file ile görsel kalite kontrolü yap.
4. Tüm birim, bileşen, Playwright mobil E2E (iPhone SE 320px, iPhone 15, Pixel 7, iPad - dikey/yatay), axe-core ve çevrimdışı PWA testleri %100 geçtikten sonra çalışmayı tamamla.
```

---

## GitHub Pages Yayınlama Kurulumu

Uygulama `main` dalına yapılan her push sonrasında GitHub Actions (`.github/workflows/deploy.yml`) ile test edilip otomatik olarak yayınlanacaktır.

İlk kurulum için GitHub üzerinde tek seferlik şu ayarı yapın:
1. GitHub'da `gokayyilmaz/toddlers-dinosaur` deposunu açın.
2. **Settings → Pages** sekmesine girin.
3. **Build and deployment → Source** seçeneğini **GitHub Actions** olarak seçin.

---

## Proje Yapısı (Agent Dokümanları ve Hedef Uygulama)

### Şu Anda Hazır Olan Yönerge ve İçerik Dosyaları
- [AGENTS.md](./AGENTS.md) — Ana agent yönergesi, teknik kısıtlar ve M0–M8 yol haritası
- [docs/SPEC.md](./docs/SPEC.md) — Ekranlar, ses motoru, görsel tema ve PWA teknik şartnamesi
- [docs/CONTENT_TR.json](./docs/CONTENT_TR.json) — 12 dinozorun Türkçe isimleri, 5'er bilgisi, oyun cümleleri ve erişilebilirlik etiketleri
- [docs/MANUEL_TEST_LISTESI.md](./docs/MANUEL_TEST_LISTESI.md) — Gerçek iPhone ve Android cihazlar için manuel doğrulama listesi
- [.agents/skills/asset-pipeline/SKILL.md](./.agents/skills/asset-pipeline/SKILL.md) — Görsel, ikon, TTS ve kükreme üretim rehberi
- [.agents/skills/toddler-ux-mobile/SKILL.md](./.agents/skills/toddler-ux-mobile/SKILL.md) — 3–4 yaş ergonomi ve iOS/Android uyumluluk kuralları
- [.agents/skills/verification-and-deploy/SKILL.md](./.agents/skills/verification-and-deploy/SKILL.md) — 3 katmanlı test ve GitHub Actions dağıtım rehberi
- [.agents/agents/asset-producer.md](./.agents/agents/asset-producer.md), [.agents/agents/qa-verifier.md](./.agents/agents/qa-verifier.md), [.agents/agents/content-auditor.md](./.agents/agents/content-auditor.md) — Uzman alt-agent tanımları

### Kodlama Sonrası Oluşacak Komutlar
- `npm install` — Bağımlılıkları kurar
- `npm run dev` — Yerel geliştirme sunucusunu başlatır
- `npm run lint && npm run typecheck` — Kod kalitesi ve tip kontrolü yapar
- `npm run test` — Vitest birim ve bileşen testlerini çalıştırır
- `npm run test:e2e` — Playwright mobil E2E, erişilebilirlik ve PWA testlerini çalıştırır
- `npm run build` — GitHub Pages için üretim paketini (`dist/`) oluşturur

---

## Lisans ve Atıflar

- **İkonlar**: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT Lisansı — yerel kopyası `public/assets/icons/LICENSE-FLUENT-EMOJI.txt` içine konur)
- **Yazı Tipi**: Baloo 2 (`@fontsource/baloo-2`, SIL Open Font License 1.1)
- **Seslendirme**: Geliştirme aşamasında `edge-tts` (`tr-TR-EmelNeural`) ile üretilen statik MP3 dosyaları
