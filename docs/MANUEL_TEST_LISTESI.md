# Gerçek Cihaz Manuel Test Kontrol Listesi (Dino Dostlar)

Playwright (WebKit & Chromium) emülasyonları arayüz ve düzen hatalarını yakalar; ancak fiziksel sessiz mod anahtarı, ana ekrana ekleme deneyimi, gerçek hoparlör ses kalitesi ve bir 3–4 yaş çocuğun parmak tepkisi yalnızca gerçek cihazlarda doğrulanabilir.

Yayın sonrası aşağıdaki adımları **iPhone (iOS Safari)** ve **Android (Chrome)** cihazlarda kontrol edin.

---

## 1. İlk Açılış ve Ses Kilidi
- [ ] `https://gokayyilmaz.github.io/toddlers-dinosaur/` adresini açın.
- [ ] Karşılama ekranında el sallayan Dino ve büyük yeşil Oynat butonunun ekrana taşmadan göründüğünü doğrulayın.
- [ ] Oynat butonuna dokununca Dino'nun `"Merhaba! Ben Dino! Hadi dinozorları tanıyalım!"` cümlesini kesintisiz ve net okuduğunu doğrulayın.
- [ ] **iPhone Sessiz Mod Kontrolü**: iPhone'un yanındaki sessiz mod anahtarı açıkken (sessizde) ve kapalıyken medya seslerinin nasıl davrandığını kontrol edin (iOS Safari'de Web Audio efektleri sessiz anahtardan etkilenebilir; `<audio>` MP3 seslendirmesinin çaldığını doğrulayın).

## 2. Ana Ekrana Ekleme (PWA) ve Çevrimdışı Çalışma
- [ ] **iOS Safari**: Paylaş (`↑`) → **Ana Ekrana Ekle** adımlarını izleyin. İkonun kırpılmadığını ve adının **Dino Dostlar** olduğunu doğrulayın.
- [ ] **Android Chrome**: Menü (`⋮`) → **Uygulamayı yükle** / **Ana ekrana ekle** seçeneğini kullanın.
- [ ] Ana ekrandaki ikondan uygulamayı açın: tarayıcı adres çubuğu olmadan tam ekran (`standalone`) açıldığını doğrulayın.
- [ ] Uygulama bir kez tam açıldıktan sonra telefonu **Uçak Moduna** (internet kapalı) alın, uygulamayı kapatıp yeniden açın:
  - [ ] Tüm dinozor görselleri yükleniyor mu?
  - [ ] Dinozor kükremeleri ve Türkçe seslendirmeler çalıyor mu?
  - [ ] "Hangisi?" ve "Ne yer?" oyunları internet olmadan oynanabiliyor mu?

## 3. Ekran Yönü ve Çentik (Safe-Area) Kontrolü
- [ ] **Dikey (Portrait)** ve **Yatay (Landscape)** modlarda tüm ekranları (Ana ekran, Galeri, Detay, Hangisi?, Ne yer?, Kutlama) tek tek kontrol edin.
- [ ] iPhone çentiği / Dynamic Island veya alt ev çubuğunun `🏠` veya `🔊` butonlarının üstünü örtmediğini doğrulayın.
- [ ] Galeri dışındaki hiçbir ekranda sayfanın aşağı/yukarı veya sağa/sola kaymadığını doğrulayın.

## 4. Dokunma Ergonomisi (Çocuk Dostu Koruma)
- [ ] Herhangi bir ekranda parmağı hızlıca **çift dokunma** yapın: sayfanın yakınlaşmadığını (zoom) doğrulayın.
- [ ] Bir dinozor görseline **uzun basın**: "Resmi Kaydet" / metin seçme menüsünün açılmadığını doğrulayın.
- [ ] Ekranın en üstünden parmağı **aşağı doğru çekin**: sayfanın kazara yenilenmediğini (pull-to-refresh engeli) doğrulayın.
- [ ] Bir butona art arda çok hızlı dokunun: seslerin üst üste binip karışmadığını, her yeni dokunuşun önceki sesi temizce kesip yenisini başlattığını doğrulayın.
- [ ] Tarayıcının veya telefonun **Geri** tuşuna basın: önceki ekrana düzgün döndüğünü doğrulayın.

## 5. İçerik, Ses Kalitesi ve 12 Dinozor Kontrolü
- [ ] Galeride 12 dinozorun tamamına girip görsele dokunun: her birinin farklı, korkutucu olmayan sevimli bir ses çıkardığını ve ardından adının doğru Türkçe telaffuzla okunduğunu doğrulayın (`Ti Reks`, `Triseratops`, `Brakiyozor`, `Stegozor`, `Ankilozor`, `Velosiraptor`, `Pteranodon`, `Spinozor`, `Parasorolofus`, `Diplodokus`, `Pakisefalozor`, `Mozasor`).
- [ ] Her dinozorun 5 bilgi butonuna dokunun (`🍽️`, `📏`, `⭐`, `🐾`, `🎈`): dinlenen butonlarda `✔️` işaretinin göründüğünü doğrulayın.
- [ ] Pteranodon ve Mozasor'un eğlenceli bilgilerinde "dinozor arkadaşı" vurgusunun anlaşılır olduğunu dinleyin.

## 6. Oyun Akışı ve Çocuk Gözlemi
- [ ] **"Hangisi?"** oyununda bilerek yanlış bir dinozora dokunun: korkutucu bir hata sesi olmadığını, kartın hafifçe sallanıp soluklaştığını ve Dino'nun nazikçe tekrar denemeyi teşvik ettiğini doğrulayın.
- [ ] **"Ne yer?"** oyununda 5 turun ardından kutlama ekranının ve konfetilerin takılmadan açıldığını, `🔁` ile yeni oyunun başladığını doğrulayın.
- [ ] Mümkünse 3–4 yaşında bir çocuğun telefonu/tableti kendi başına kullanmasını gözlemleyin: yardım istemeden butonlara basabiliyor ve başka uygulamalara/linklere kaçmadan oynayabiliyor mu?
