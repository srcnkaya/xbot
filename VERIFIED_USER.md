# Verified User Settings

Bu bot **verified (blue checkmark) Twitter hesapları** için optimize edilmiştir.

## 🎯 Karakter Limitleri

### Normal User vs Verified User
- **Normal User**: 280 karakter
- **Verified User**: 25,000 karakter

### Bot Ayarları (500 Karakter)
Bu bot verified user hesaplar için **500 karakter** limiti kullanıyor:
- Daha detaylı ve kaliteli içerik
- 3-5 paragraf halinde düşünceler
- Analitik ve derinlemesine bakış
- Okunabilirlik korunuyor

## 📊 Tweet Formatı

### Örnek Tweet (450 karakter):
```
Just read about OpenAI's latest model release and I'm genuinely impressed.

This isn't just another incremental update—it's a fundamental shift in how we approach language understanding. The technical architecture alone suggests they've solved challenges that have stumped the industry for years.

What strikes me most is the real-world application potential. We're not talking about lab demos anymore. This is production-ready tech that could reshape entire sectors.

The question isn't whether this will have impact. It's how fast adoption happens and who moves first.

Exciting times ahead.

https://techcrunch.com/article
```

**Toplam:** ~480 karakter (text: ~450, URL: ~23 via t.co)

## 🔧 Nasıl Çalışıyor?

### URL Kısaltma
Twitter tüm URL'leri `t.co` ile otomatik kısaltır:
- **Gerçek URL**: `https://techcrunch.com/2026/02/20/very-long-article-title/` (70+ chars)
- **Twitter'da görünen**: `https://t.co/aBcDeFg` (23 chars)

Bot bu hesaplamayı yapar:
```javascript
const tcoUrlLength = 23;        // Twitter's shortened URL
const urlPadding = 4;           // 2 newlines + 2 spaces
const urlLength = 27;           // Total reserved for URL
const maxTextLength = 500 - 27; // 473 chars for text
```

### Akıllı Kırpma
Eğer tweet 500 karakteri geçerse:
1. Cümle sonunda kırp (. ? !)
2. Son %30'da cümle sonu yoksa, ellipsis (...) ekle
3. Asla ortadan kesme

## 📝 AI Prompt Ayarları

### Tweet Content
- **Maksimum**: 470 karakter
- **Format**: 3-5 paragraf
- **Stil**: Analitik, derinlemesine, kişisel
- **Tone**: Profesyonel ama samimi

### Replies
- **Maksimum**: 500 karakter
- **Format**: Konuşma tarzı, 2-3 paragraf
- **Stil**: İçgörülü, destekleyici

### Thread Tweets
- **Her tweet**: 500 karakter max
- **Format**: Her tweet kendi başına anlamlı

## 🚀 Avantajlar

### Daha Fazla Değer
- Detaylı analiz
- Tam düşünceler
- Context verebilme
- Örnekler paylaşma

### Daha Profesyonel
- Template gibi görünmez
- Gerçek uzman analizi gibi
- Engagement artışı
- Takipçi kalitesi yükselir

### SEO ve Keşfedilebilirlik
- Daha fazla anahtar kelime
- Daha fazla context
- Algoritma tarafından daha iyi algılanır
- Retweet potansiyeli yüksek

## ⚙️ Özelleştirme

Karakter limitini değiştirmek için `src/services/content-generator.ts`:

```typescript
// Daha kısa tweet'ler için (örn: 300)
const MAX_TWEET_LIMIT = 300;

// Daha uzun tweet'ler için (örn: 700)
const MAX_TWEET_LIMIT = 700;
```

**Not:** Twitter verified user limiti 25,000 ama okunabilirlik için 500-700 arası önerilir.

## 📊 Karşılaştırma

### Normal User (280 char)
```
Just read about OpenAI's new model. Impressive work!

This could change everything. The tech is solid.

https://techcrunch.com/article
```

### Verified User (480 char)
```
Just read about OpenAI's latest model release and I'm genuinely impressed.

This isn't just another incremental update—it's a fundamental shift in how we approach language understanding. The technical architecture alone suggests they've solved challenges that have stumped the industry for years.

What strikes me most is the real-world application potential. We're not talking about lab demos anymore. This is production-ready tech that could reshape entire sectors.

The question isn't whether this will have impact. It's how fast adoption happens and who moves first.

https://techcrunch.com/article
```

**Fark görüldü mü?** 🚀

---

## 🎯 Sonuç

Verified user olmanın avantajlarını kullan:
- ✅ 500 karakter ile detaylı içerik
- ✅ Profesyonel ve analitik ton
- ✅ Tam düşüncelerini paylaş
- ✅ Engagement artışı

**Not:** Bu ayarlar sadece **verified (blue checkmark)** hesaplar için çalışır. Normal hesaplarda 280 karakter limiti vardır.
