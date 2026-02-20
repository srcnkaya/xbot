# Changelog

## [2.2.0] - 2026-02-20

### 🎯 Verified User Optimization
- **Increased Character Limit**: 280 → 500 chars (for verified users)
- **Smart URL Handling**: Twitter's t.co shortening (~23 chars) properly calculated
- **Longer AI Content**: Tweets now 3-5 paragraphs with full analysis
- **Max Tokens**: Increased to 600 for AI generation
- **Better Trimming**: Smart sentence-boundary cutting

### 🔧 Changed
- **AI Prompts**: Updated to generate 450-470 char tweets (vs 200 before)
- **Tweet Format**: 3-5 paragraphs instead of 2-3 short lines
- **Trend Tweets**: Now 500 chars max (was 270)
- **Replies**: Already 500 chars, no change needed

### 📁 Added
- `VERIFIED_USER.md`: Documentation for verified user features
- Detailed logging for character counts

### 💡 Why?
Verified users have 25,000 char limit. Using 500 chars gives:
- More detailed analysis
- Professional, expert-level content
- Better engagement
- Still readable (not too long)

---

## [2.1.0] - 2026-02-20

### ✅ Fixed
- **Duplicate Replies**: Bot artık aynı kişiye 2 kere yorum yapmıyor
- **RSS Parser**: RSS parser hatası düzeltildi, dependencies doğru kuruldu
- **Tweet Formatı**: Tweet'ler artık tek satır yerine 2-4 satır profesyonel format
- **RSS Feed URLs**: 404/403 veren feedler güncellendi veya kaldırıldı

### 🆕 Added
- **Thread Posting**: Makaleler artık full thread olarak paylaşılıyor (+ butonu kullanılıyor)
- **Fact-Checking**: AI ile haber doğrulama sistemi eklendi
- **HTML Export**: Makaleler HTML formatında `articles/html/` klasörüne kaydediliyor
- **Website Support**: Makaleler website'e yüklenmeye hazır HTML formatında
- **RSS Test Script**: `npm run test:rss` ile RSS feedleri test edilebiliyor
- **Better Logging**: Daha detaylı log mesajları ve hata tracking

### 🔧 Changed
- **RSS Feeds**: The Verge AI, Wired AI feed URL'leri güncellendi
- **RSS Feeds**: MIT Tech Review ve Guardian AI eklendi
- **Thread Logic**: Article thread posting scheduler'da güncellendi
- **Error Handling**: RSS parser için daha iyi error handling

### 📁 File Structure Changes
```
articles/
  ├── *.md              # Markdown makaleler
  └── html/
      └── *.html        # Website için HTML makaleler
```

### 🧪 Testing
```bash
# RSS feedleri test et
npm run test:rss

# Bot test et (tek cycle)
npm run dev -- --test

# Normal çalıştır
npm start
```

---

## [2.0.0] - 2026-02-20

### Initial Release
- AI-powered tweet generation
- RSS news monitoring
- Keyword-based engagement
- Thread article generation
- Verified account following
- English-only filtering
- Anti-ban protection
- Scheduled posting

