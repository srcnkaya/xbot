# Twitter Tech Bot - Blueprint

## 🎯 Proje Amacı
Güncel teknoloji haberlerini ve trendlerini takip eden, içerik üretip belirli aralıklarla paylaşan Twitter botu.

## 📁 Klasör Yapısı

```
twitter-tech-bot/
├── src/
│   ├── config/
│   │   ├── index.ts          # Konfigürasyon yönetimi (.env'den okur)
│   │   └── constants.ts      # Sabitler (URL'ler, selector'lar, vb.)
│   ├── services/
│   │   ├── twitter.ts        # Twitter giriş ve tweet atma işlemleri
│   │   ├── news-scraper.ts   # Haber kaynaklarından içerik çekme
│   │   └── content-generator.ts  # Tweet metni oluşturma
│   ├── utils/
│   │   ├── logger.ts         # Loglama
│   │   ├── delay.ts          # Rastgele bekleme süreleri (anti-bot)
│   │   └── file-helper.ts    # Dosya okuma/yazma
│   └── index.ts              # Ana giriş noktası
├── data/
│   ├── cookies/              # Session cookies (tekrar giriş yapma)
│   ├── posted-tweets.json    # Atılan tweetlerin kaydı (duplicate önleme)
│   └── last-check.json       # Son kontrol zamanı
├── logs/
│   └── bot.log               # İşlem logları
├── .env.example              # Örnek çevresel değişkenler
├── package.json
├── tsconfig.json
└── README.md
```

## 🔧 Teknoloji Stack
- **Runtime:** Node.js 18+
- **Dil:** TypeScript
- **Browser:** Playwright (Chromium)
- **Zamanlama:** node-cron
- **Loglama:** winston veya basit custom logger

## 🧩 Modüller (Parça Parça Yapılacak)

### 1. CONFIG Modülü
- `.env` dosyası desteği
- Twitter credentials (username, password)
- Bot ayarları (tweet sıklığı, içerik kaynakları)
- TypeScript interfaces

### 2. LOGGER Modülü
- Konsol ve dosyaya loglama
- Seviyeler: info, warn, error, debug
- Zaman damgalı loglar

### 3. TWITTER SERVICE
- Playwright ile browser açma
- Twitter'a giriş (cookie varsa kullan, yoksa login)
- Tweet atma fonksiyonu
- Anti-bot önlemleri (rastgele delay, mouse hareketleri)
- Session kaydetme/yükleme

### 4. NEWS SCRAPER
- Haber kaynaklarından içerik çekme
- RSS feed okuyucu VEYA web arama entegrasyonu
- Filtreleme (sadece teknoloji haberleri)
- Daha önce paylaşılmış içerik kontrolü

### 5. CONTENT GENERATOR
- Haber başlığını tweet formatına çevirme
- Hashtag ekleme (opsiyonel)
- Link kısaltma veya direkt link
- Karakter limiti kontrolü (280 karakter)

### 6. SCHEDULER / ANA DÖNGÜ
- Cron job ile zamanlama
- Her X saatte bir çalışma
- Hata yakalama ve retry mekanizması
- Graceful shutdown

### 7. ANTI-BOT KORUMA
- Rastgele bekleme süreleri (insan gibi davranma)
- User-Agent rotasyonu
- Proxy desteği (opsiyonel)
- Rate limiting

## ⚙️ Çevresel Değişkenler (.env)

```env
# Twitter Credentials
TWITTER_USERNAME=your_username
TWITTER_PASSWORD=your_password

# Bot Ayarları
TWEET_INTERVAL_HOURS=3
MAX_TWEETS_PER_DAY=5

# İçerik Ayarları
NEWS_SOURCES=techcrunch,verge,github-trending
INCLUDE_HASHTAGS=true

# Güvenlik
HEADLESS=true              # false = browser görünür (debug için)
STEALTH_MODE=true          # Playwright stealth plugin

# Loglama
LOG_LEVEL=info
```

## 🚀 Çalışma Akışı

```
1. BAŞLAT
   ↓
2. Config yükle
   ↓
3. Cookie var mı?
   ├── EVET → Session'ı yükle → Twitter'a git
   └── HAYIR → Login ol → Cookie kaydet
   ↓
4. Haberleri topla (web ara / rss / scraper)
   ↓
5. Daha önce atıldı mı kontrol et
   ├── EVET → Sonraki habere geç
   └── HAYIR → Devam et
   ↓
6. Tweet içeriği oluştur
   ↓
7. Tweet at
   ↓
8. Log kaydet
   ↓
9. Sonraki çalışma zamanını bekle (cron)
```

## 🛡️ Anti-Detect Önlemleri

1. **Rastgele Delay'ler**
   - Sayfa yüklenme: 2-5 saniye
   - Tweet yazma: her karakter arası 50-150ms
   - Tweet atmadan önce: 1-3 sanika

2. **Browser Fingerprint**
   - Normal viewport (1920x1080 veya 1366x768)
   - Real User-Agent
   - Stealth plugin kullanımı

3. **Davranış**
   - Her oturumda farklı sayfaları gezme (insan gibi)
   - Aynı saatte değil, ±15 dakika sapma

## 📋 Yapılacaklar Listesi

- [ ] Proje yapısını oluştur
- [ ] package.json + bağımlılıkları
- [ ] tsconfig.json
- [x] Config modülü
- [x] Logger modülü
- [x] Twitter service (giriş + tweet)
- [x] News scraper
- [x] Content generator
- [x] Scheduler
- [x] Anti-bot önlemleri (Brave CDP bağlantısı)
- [ ] AI haberleri için web search entegrasyonu
- [ ] Test ve debug
- [ ] Dokümantasyon

---

**Not:** Bu blueprint hazır. Hangi modülü istediğini söyle, tek tek inşa edelim.
