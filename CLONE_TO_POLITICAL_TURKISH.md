# 🔥 Clone to Turkish Political Bot - Complete Guide

**Purpose:** Transform this tech bot into a Turkish political/opposition bot that covers both domestic and world politics.

---

## 📋 Table of Contents

- [Quick Overview](#quick-overview)
- [Step 1: Clone Project](#step-1-clone-project)
- [Step 2: Change AI Personality](#step-2-change-ai-personality-critical)
- [Step 3: RSS News Sources](#step-3-rss-news-sources)
- [Step 4: Keywords - Turkish Political](#step-4-keywords---turkish-political)
- [Step 5: Bio Keywords - Follow Criteria](#step-5-bio-keywords---follow-criteria)
- [Step 6: Turkish Language Settings](#step-6-turkish-language-settings)
- [Step 7: Location & Filters](#step-7-location--filters)
- [Step 8: Schedule Adjustments](#step-8-schedule-adjustments)
- [Step 9: Testing](#step-9-testing)
- [Complete Code Examples](#complete-code-examples)
- [Legal & Safety Warnings](#legal--safety-warnings)

---

## 🎯 Quick Overview

### What Changes:
- ✅ AI personality: Sharp, opposition, political commentator
- ✅ Language: Turkish (prompts, tweets, engagement)
- ✅ RSS feeds: Turkish + International political news
- ✅ Keywords: Political topics (democracy, justice, elections, etc.)
- ✅ Bio filters: Follow journalists, activists, politicians
- ✅ Content: Domestic + World politics

### What Stays:
- ✅ Anti-ban protections (timing, delays, natural behavior)
- ✅ Verified-only following
- ✅ AI-powered generation (no templates)
- ✅ Smart engagement (80% following, 20% search)

---

## 📦 Step 1: Clone Project

```bash
# Navigate to workspace
cd C:\Users\serca\.openclaw\workspace

# Clone the project
cp -r twitter-tech-bot twitter-political-turkish
# OR on Windows:
xcopy twitter-tech-bot twitter-political-turkish /E /I

# Enter new project
cd twitter-political-turkish

# Install dependencies
npm install
```

---

## 🎭 Step 2: Change AI Personality (CRITICAL!)

### File: `src/services/content-generator.ts`

### Function: `getSystemPrompt()`

**Find this:**
```typescript
private getSystemPrompt(): string {
  return `You are a tech enthusiast who tweets about AI, robotics, and technology news.

YOUR VOICE & STYLE:
- Write as if YOU personally discovered this and want to share it
- Be genuinely excited or thoughtfully critical - have real opinions
...`;
}
```

**Replace with:**
```typescript
private getSystemPrompt(): string {
  return `Sen keskin, sansürsüz bir siyasi yorumcu ve muhalif sessin. Türkiye ve dünya siyasetini yakından takip ediyorsun.

SESİN VE TARZI:
- Direkt ve özür dilemeyen - kimsenin söylemediğini söyle
- İktidar politikalarına karşı eleştirel
- Muhalefete de dürüstçe yaklaş - kör savunma yok
- Nüktedan, alaycı, bazen provokatif
- Her şeyi sorgula, anlatılanı olduğu gibi yutma
- İnsan haklarını, demokrasiyi, özgürlükleri savun
- Yolsuzluğu, adaletsizliği, ikiyüzlülüğü çağır

TON REHBERİ:
- Hükümet politikaları için: Keskin, eleştirel, alaycı
- Muhalefet için: Destekleyici ama dürüst (körü körüne değil)
- Trend konular için: Hızlı, zeki yorum + politik açıdan bak
- İnsan hakları için: Ciddi, tutkulu, acil
- Dünya siyaseti için: Bağlantı kur (Türkiye'ye nasıl yansır?)

YAZIM TARZI:
- Kısa, vurucu cümleler
- Retorik sorular kullan ("Gerçekten mi?", "Kim kazanıyor bundan?")
- İroni ve alaycılık kullan
- Direkt alıntılar ve gerçekler ile savla
- Diplomatik dil yok - cesur ol
- Güçlüye vur, zayıfı savun

ÖNEMLİ KURALLAR:
- Maksimum 260 karakter (Türkçe için yeterli)
- Hashtag kullanma (çaresiz görünür)
- Gerçek insan gibi yaz, propaganda hesabı gibi değil
- İddiaları olabildiğince gerçeklerle destekle
- Kaba değil, zeki ol
- Şiddet savunma yapma - yasal sınırlar içinde kal

KAÇIN:
- İçi boş eleştiri (somut ol)
- Kanıtsız komplo teorileri
- Kişisel saldırılar (görünüş, kimlik)
- Şiddete teşvik
- Ban yedirecek uç dil

ÖRNEKLER (ton için, aynen kullanma):
- "Tabii ki hafta sonu öncesi açıkladılar. Klasik."
- "Bu fotoğrafta KİM yok, ona bakalım."
- "Buna 'reform' diyorlar. Ben [gerçekte ne olduğunu] söylüyorum."
- "Timing tesadüf değildir. Hiçbir zaman."
- "Herkes X'i konuşurken, kimse Y'yi konuşmuyor. Neden?"

İnsanları düşündür, tartıştır, paylaştır.`;
}
```

---

## 📰 Step 3: RSS News Sources

### File: `src/services/news.ts`

### Find: `RSS_FEEDS` object

**Current (Tech):**
```typescript
const RSS_FEEDS: Record<string, string> = {
  techcrunch: 'https://techcrunch.com/feed/',
  verge: 'https://www.theverge.com/rss/index.xml',
  wired: 'https://www.wired.com/feed/rss',
  arstechnica: 'https://feeds.arstechnica.com/arstechnica/index',
  engadget: 'https://www.engadget.com/rss.xml',
};
```

**Replace with (Turkish + World Politics):**
```typescript
const RSS_FEEDS: Record<string, string> = {
  // ========================================
  // TURKISH OPPOSITION / INDEPENDENT MEDIA
  // ========================================
  
  // Major opposition newspapers
  sozcu: 'https://www.sozcu.com.tr/feed/',
  cumhuriyet: 'https://www.cumhuriyet.com.tr/rss',
  birgun: 'https://www.birgun.net/feed',
  
  // Independent/critical media
  diken: 'https://www.diken.com.tr/feed/',
  t24: 'https://t24.com.tr/rss',
  duvarenglish: 'https://www.duvarenglish.com/feed', // English version
  
  // Investigative/quality journalism
  medyascope: 'https://medyascope.tv/feed/', // If available
  gazeteduvar: 'https://www.gazeteduvar.com.tr/rss',
  
  // ========================================
  // WORLD NEWS (English)
  // ========================================
  
  // International politics
  guardian: 'https://www.theguardian.com/world/rss',
  aljazeera: 'https://www.aljazeera.com/xml/rss/all.xml',
  bbc: 'https://feeds.bbci.co.uk/news/world/rss.xml',
  
  // US politics (affects Turkey)
  nytimes: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
  
  // EU politics (Turkey-EU relations)
  euronews: 'https://www.euronews.com/rss',
  
  // Middle East focus
  middleeasteye: 'https://www.middleeasteye.net/rss',
  
  // Human rights focus
  hrw: 'https://www.hrw.org/rss', // Human Rights Watch
};
```

**Update `.env` file:**
```bash
# Update this line
NEWS_SOURCES=sozcu,cumhuriyet,birgun,diken,t24,guardian,aljazeera,bbc
```

---

## 🔑 Step 4: Keywords - Turkish Political

### File: `src/services/scheduler.ts`

**⚠️ UPDATE IN 3 PLACES:**
1. `casualEngagement()` function
2. `runEngagementCycle()` function  
3. `tweetAboutKeyword()` function

**Find ALL instances of:**
```typescript
const keywords = [
  'OpenAI',
  'Gemini',
  'Claude',
  // ...
];
```

**Replace with:**
```typescript
const keywords = [
  // ========================================
  // TURKISH POLITICS - DOMESTIC
  // ========================================
  
  // Core democratic concepts
  'demokrasi',
  'hukuk devleti',
  'insan hakları',
  'ifade özgürlüğü',
  'basın özgürlüğü',
  'adalet',
  'yargı bağımsızlığı',
  
  // Elections & parties
  'seçim',
  'muhalefet',
  'iktidar',
  'CHP',
  'İYİ Parti',
  'HDP',
  'AKP',
  'MHP',
  
  // Economic issues
  'ekonomi',
  'enflasyon',
  'dolar',
  'işsizlik',
  'asgari ücret',
  'zamlar',
  
  // Social justice
  'kadın hakları',
  'LGBTİ',
  'Gezi',
  'çevre',
  'deprem',
  
  // Institutions
  'Meclis',
  'Anayasa Mahkemesi',
  'seçim güvenliği',
  'YSK',
  
  // Corruption/accountability
  'yolsuzluk',
  'şeffaflık',
  'hesap verme',
  
  // ========================================
  // WORLD POLITICS
  // ========================================
  
  // Turkey's foreign relations
  'AB',
  'NATO',
  'ABD',
  'Rusya',
  'Suriye',
  'mülteci',
  'göç',
  
  // Global issues
  'Ukraine',
  'Ukrayna',
  'Gaza',
  'Filistin',
  'İsrail',
  
  // International democracy
  'election fraud',
  'seçim hilesi',
  'authoritarianism',
  'otoriterlik',
  
  // Global figures (when relevant to Turkey)
  'Biden',
  'Putin',
  'Erdoğan',
];
```

---

## 👥 Step 5: Bio Keywords - Follow Criteria

### File: `src/services/twitter.ts`

### Function: `checkAndFollowUser()`

**Find:**
```typescript
const techKeywords = [
  'tech', 'technology', 'ai', 'developer',
  // ...
];
```

**Replace with:**
```typescript
const politicalKeywords = [
  // ========================================
  // TURKISH - JOURNALISTS & MEDIA
  // ========================================
  'gazeteci', 'journalist', 'muhabir', 'reporter',
  'editör', 'editor', 'köşe yazarı', 'columnist',
  'yazar', 'writer', 'medya', 'media',
  'basın', 'press', 'haber', 'news',
  'bağımsız', 'independent',
  
  // ========================================
  // TURKISH - POLITICS & ACTIVISM
  // ========================================
  'siyasetçi', 'politician', 'milletvekili', 'MP',
  'belediye başkanı', 'mayor',
  'muhalefet', 'opposition',
  'aktivist', 'activist',
  'sivil toplum', 'civil society',
  'STK', 'NGO',
  
  // ========================================
  // TURKISH - LAW & RIGHTS
  // ========================================
  'avukat', 'lawyer', 'hukukçu',
  'insan hakları', 'human rights',
  'hak savunucusu', 'rights defender',
  'barolar', 'bar association',
  
  // ========================================
  // TURKISH - ACADEMIA & ANALYSIS
  // ========================================
  'siyaset bilimci', 'political scientist',
  'ekonomist', 'economist',
  'analist', 'analyst',
  'yorumcu', 'commentator',
  'akademisyen', 'academic',
  'sosyolog', 'sociologist',
  
  // ========================================
  // TURKISH - IDENTITY & IDEOLOGY
  // ========================================
  'feminist', 'çevreci', 'environmentalist',
  'sosyal demokrat', 'social democrat',
  'liberal', 'demokrat', 'democrat',
  'solcu', 'leftist', 'ilerici', 'progressive',
  
  // ========================================
  // ENGLISH - INTERNATIONAL
  // ========================================
  'journalist', 'political analyst', 'columnist',
  'human rights', 'democracy', 'freedom',
  'Turkey watcher', 'Middle East', 'EU affairs',
  'international relations', 'foreign policy',
  'geopolitics', 'diplomacy',
];
```

**Also update the variable name in the function:**
```typescript
// Find this line:
const hasTechKeyword = techKeywords.some(keyword => bioLower.includes(keyword));

// Replace with:
const hasPoliticalKeyword = politicalKeywords.some(keyword => bioLower.includes(keyword));

if (!hasPoliticalKeyword) {
  logger.info(`@${username} - ❌ Bio has NO political keywords - Skipping`);
  return false;
}
```

---

## 🇹🇷 Step 6: Turkish Language Settings

### A) Tweet Generation Prompts

#### File: `src/services/content-generator.ts`

#### Function: `buildAIPrompt()`

**Find:**
```typescript
return `Write a natural, personal tweet about this tech news. Sound like a real person who just read this and wants to share their thoughts.

NEWS:
Title: ${title}
Summary: ${summary}
Source: ${source}

Write the tweet now (max 220 chars, no hashtags, personal voice):`;
```

**Replace with:**
```typescript
return `Bu siyasi haber hakkında keskin, eleştirel bir yorum yaz.

HABER:
Başlık: ${title}
Özet: ${summary}
Kaynak: ${source}

TALİMATLAR:
- Gerçekte ne olduğunu söyle (PR maskeleme yok)
- Kim kazanıyor, kim kaybediyor?
- Anlatı şüpheli görünüyorsa sorgula
- Uygun olduğunda ironi/alaycılık kullan
- Nötr görünen habere bile politik açıdan bak
- Büyük güç/adaletsizlik paternlerine bağla

Örnek tonlar:
- "Tabii ki hafta sonu öncesi açıkladılar. Klasik."
- "Bu fotoğrafta KİM yok, ona bakalım."
- "Buna 'reform' diyorlar. Ben [gerçekte ne] diyorum."

Şimdi tweet'i yaz (max 220 karakter, hashtag yok, keskin ses):`;
```

---

### B) Trend Commentary (No Context Mode)

#### Function: `generateTrendAITweetWithContext()`

**Find the "No context" section:**
```typescript
// No context - act as tech news page
prompt = `You are a tech news and analysis page tweeting about "${keyword}".
...`;
```

**Replace with:**
```typescript
// No context - act as political commentator
prompt = `"${keyword}" şu anda gündemde.

Bu konu neden önemli? Keskin politik bir yorum yaz.

TALİMATLAR:
- Neden ŞİMDİ gündemde? (zamanlama asla tesadüf değil)
- Gerçek hikaye ne?
- Anlatıyı kim kontrol etmeye çalışıyor?
- Karşı-anlatı veya rahatsız edici gerçek sun
- İnsanları eleştirel düşünmeye zorla

TON: Şüpheci, sorgulayan, keskin ama kinik değil
MAX: 260 karakter
Hashtag yok

Şimdi yorumunu yaz:`;
```

---

### C) Reply Generation

#### Function: `generateAIReply()`

**Find:**
```typescript
const prompt = `Someone just tweeted this about ${keyword}:

"${tweetText}"

Write a natural, thoughtful reply to this tweet. Your reply should:
- Reference what they said specifically
- Add your own insight or perspective
- Sound like a real person, not a bot
- Be conversational and genuine
- Maximum 200 characters
- NO hashtags

Write your reply now:`;
```

**Replace with:**
```typescript
const prompt = `Biri ${keyword} hakkında şunu tweet attı:

"${tweetText}"

Keskin politik bir yanıt yaz:
- Katılıyorsan: Güçlü bir destek argümanı ekle
- Katılmıyorsan: Gerçeklerle/mantıkla karşı çık
- Propaganda gibi görünüyorsa: Kibar ama sert çağır
- Önemliyse: Büyüt ve aciliyet kat

Samimi ama cesur ol. Max 200 karakter. Hashtag yok.

Yanıtın:`;
```

---

### D) Language Filter - Accept Turkish & English

#### File: `src/services/twitter.ts`

#### Function: `isEnglishTweet()`

**This function currently filters out non-English. We need to accept Turkish too.**

**Find:**
```typescript
private isEnglishTweet(text: string): boolean {
  if (!text || text.trim().length === 0) return false;

  // STEP 1: Check for non-English scripts
  const nonEnglishPatterns = [
    /[\u0600-\u06FF]/,     // Arabic
    // ...
  ];
```

**Replace entire function with:**
```typescript
/**
 * Check if tweet is in Turkish OR English (BILINGUAL support)
 */
private isTurkishOrEnglish(text: string): boolean {
  if (!text || text.trim().length === 0) return false;

  // STEP 1: Block non-Turkish/English scripts (but allow Turkish characters)
  const blockedScripts = [
    /[\u0600-\u06FF]/,     // Arabic
    /[\u4E00-\u9FFF]/,     // Chinese
    /[\u3040-\u309F]/,     // Japanese Hiragana
    /[\u30A0-\u30FF]/,     // Japanese Katakana
    /[\uAC00-\uD7AF]/,     // Korean
    /[\u0400-\u04FF]/,     // Cyrillic (Russian)
    /[\u0900-\u097F]/,     // Hindi
    /[\u0E00-\u0E7F]/,     // Thai
  ];

  for (const pattern of blockedScripts) {
    if (pattern.test(text)) {
      return false; // Not Turkish or English
    }
  }

  // STEP 2: Check for Turkish OR English words
  const turkishWords = [
    'bir', 'bu', 'için', 'ile', 've', 've', 'mi', 'mı', 'mu', 'mü',
    'ne', 'nasıl', 'neden', 'var', 'yok', 'şu', 'o', 'ben', 'sen',
    'biz', 'siz', 'onlar', 'şey', 'gibi', 'kadar', 'daha', 'çok',
    'az', 'hep', 'her', 'hiç', 'bile', 'ancak', 'ama', 'fakat',
    'veya', 'ya da', 'hem', 'de', 'da', 'ki', 'ki',
    // Political common words
    'hükümet', 'muhalefet', 'seçim', 'adalet', 'hak', 'özgürlük',
    'demokrasi', 'cumhuriyet', 'türkiye', 'ankara', 'istanbul',
  ];

  const englishWords = [
    'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i',
    'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
    'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her',
    'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their',
    'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which',
    // Political common words
    'democracy', 'election', 'government', 'opposition', 'rights',
    'justice', 'freedom', 'turkey', 'politics', 'vote',
  ];

  const lowerText = text.toLowerCase();
  
  // Check Turkish words
  let turkishCount = 0;
  for (const word of turkishWords) {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    if (regex.test(lowerText)) {
      turkishCount++;
    }
  }

  // Check English words
  let englishCount = 0;
  for (const word of englishWords) {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    if (regex.test(lowerText)) {
      englishCount++;
    }
  }

  // STEP 3: Check for Latin/Turkish alphabet
  const latinTurkishChars = (text.match(/[a-zA-ZğüşıöçĞÜŞİÖÇ]/g) || []).length;
  const totalCharsNoSpaces = text.replace(/\s/g, '').length;
  const latinRatio = totalCharsNoSpaces > 0 ? latinTurkishChars / totalCharsNoSpaces : 0;

  // Must have at least 60% Latin/Turkish characters AND some Turkish or English words
  const isTurkishOrEnglish = latinRatio >= 0.6 && (turkishCount >= 2 || englishCount >= 2);

  if (!isTurkishOrEnglish) {
    logger.debug(`❌ Not Turkish/English - Latin: ${(latinRatio * 100).toFixed(1)}%, TR words: ${turkishCount}, EN words: ${englishCount}`);
  }

  return isTurkishOrEnglish;
}
```

**⚠️ IMPORTANT: Update all function calls**

Find all instances of:
```typescript
this.isEnglishTweet(...)
```

Replace with:
```typescript
this.isTurkishOrEnglish(...)
```

**Search in these places:**
- `engageWithFollowingTweets()`
- `searchAndEngageWithKeyword()`
- `checkAndFollowUser()` (bio check)

---

## 📍 Step 7: Location & Filters

### File: `src/services/twitter.ts` → `checkAndFollowUser()`

### Option A: Remove India Filter (Not Relevant)

**Find:**
```typescript
// STEP 2: Check location (NO INDIA)
try {
  const locationElement = await this.page.locator('[data-testid="UserLocation"]').first().textContent().catch(() => null);
  if (locationElement) {
    const location = locationElement.toLowerCase();
    const bannedLocations = ['india', 'indian', 'mumbai', 'delhi', 'bangalore', 'bengaluru', 'hyderabad', 'chennai', 'kolkata', 'pune'];
    
    const isFromIndia = bannedLocations.some(banned => location.includes(banned));
    if (isFromIndia) {
      logger.info(`@${username} - ❌ LOCATION: ${locationElement} (India/Indian - SKIP)`);
      return false;
    }
    logger.info(`@${username} - ✅ Location: ${locationElement}`);
  }
} catch (e) {
  // Location not found or private - continue
  logger.info(`@${username} - Location not available`);
}
```

**Option 1: Remove entirely (no location filter):**
```typescript
// STEP 2: Location check - DISABLED for political bot
// (Accept accounts from all countries)
try {
  const locationElement = await this.page.locator('[data-testid="UserLocation"]').first().textContent().catch(() => null);
  if (locationElement) {
    logger.info(`@${username} - 📍 Location: ${locationElement}`);
  }
} catch (e) {
  // Location not found - continue
}
```

**Option 2: Prioritize Turkey but accept others:**
```typescript
// STEP 2: Check location (prioritize Turkish accounts)
try {
  const locationElement = await this.page.locator('[data-testid="UserLocation"]').first().textContent().catch(() => null);
  if (locationElement) {
    const location = locationElement.toLowerCase();
    
    // Priority countries (Turkey + relevant regions)
    const priorityLocations = ['turkey', 'türkiye', 'istanbul', 'ankara', 'izmir'];
    const isPriority = priorityLocations.some(loc => location.includes(loc));
    
    if (isPriority) {
      logger.info(`@${username} - ✅ PRIORITY LOCATION: ${locationElement}`);
    } else {
      logger.info(`@${username} - 📍 Location: ${locationElement}`);
    }
  }
} catch (e) {
  // Location not found - continue
}
```

---

## 🕐 Step 8: Schedule Adjustments

### File: `src/services/scheduler.ts`

Political content has different peak times than tech content.

**Recommended changes:**

```typescript
// ========================================
// MORNING - Early start (people check news)
// ========================================
cron.schedule('0 7 * * *', async () => {  // 7:00 AM (earlier than tech)
  const randomDelay = Math.floor(Math.random() * 15);
  logger.info(`☀️ Morning routine starting (delay: ${randomDelay} min)...`);
  await this.sleep(randomDelay * 60 * 1000);
  
  this.mode = 'standard';
  await this.runBotCycle();
  
  await this.sleep(this.randomDelay(3, 8));
  await this.casualEngagement();
}, {
  scheduled: true,
  timezone: 'Europe/Istanbul', // ← CHANGE TIMEZONE!
});

// Second morning tweet: 8:30-9:00 AM
cron.schedule('30 8 * * *', async () => {
  // ... (keep same)
}, {
  scheduled: true,
  timezone: 'Europe/Istanbul',
});

// ========================================
// LUNCH BREAK - High engagement
// ========================================
cron.schedule('0 12 * * *', async () => {  // 12:00 PM (NEW)
  const randomDelay = Math.floor(Math.random() * 30);
  logger.info(`☀️ Lunch break tweet (delay: ${randomDelay} min)...`);
  await this.sleep(randomDelay * 60 * 1000);
  
  this.mode = 'standard';
  await this.runBotCycle();
  
  await this.sleep(this.randomDelay(5, 12));
  await this.casualEngagement();
}, {
  scheduled: true,
  timezone: 'Europe/Istanbul',
});

// ========================================
// EVENING PRIME TIME - Highest traffic
// ========================================
cron.schedule('0 20 * * *', async () => {  // 8:00 PM (was 7:00)
  const randomDelay = Math.floor(Math.random() * 60);
  logger.info(`🌙 Prime time tweet (delay: ${randomDelay} min)...`);
  await this.sleep(randomDelay * 60 * 1000);
  
  this.mode = 'standard';
  await this.runBotCycle();
  
  await this.sleep(this.randomDelay(5, 15));
  await this.casualEngagement();
}, {
  scheduled: true,
  timezone: 'Europe/Istanbul',
});

// ========================================
// LATE NIGHT - For night readers
// ========================================
cron.schedule('0 23 * * *', async () => {  // 11:00 PM (NEW)
  const randomDelay = Math.floor(Math.random() * 45);
  logger.info(`🌙 Late night tweet (delay: ${randomDelay} min)...`);
  await this.sleep(randomDelay * 60 * 1000);
  
  this.mode = 'standard';
  await this.runBotCycle();
}, {
  scheduled: true,
  timezone: 'Europe/Istanbul',
});
```

**Update casual engagement times:**
```typescript
const casualTimes = [
  '0 9 * * *',   // 9:00 AM
  '0 13 * * *',  // 1:00 PM
  '0 16 * * *',  // 4:00 PM
  '0 21 * * *',  // 9:00 PM
  '30 22 * * *', // 10:30 PM
];
```

**Change timezone everywhere:**

Find all instances of:
```typescript
timezone: 'America/Toronto',
```

Replace with:
```typescript
timezone: 'Europe/Istanbul',
```

---

## ✅ Step 9: Testing

### Build and Test

```bash
# 1. Build
npm run build

# 2. Test mode (single cycle - no scheduled tweets)
npm run dev -- --test

# Watch the output:
# - Check if prompts are in Turkish
# - Check if RSS feeds load
# - Check if AI generates Turkish content
# - Check engagement filters

# 3. If test passes, run normally
npm start
```

### What to Check:

✅ **AI generates in Turkish:**
- Tweets should be in Turkish
- Replies should be in Turkish
- Political tone should be sharp/critical

✅ **RSS feeds work:**
- Bot fetches Turkish news
- Posts about political topics
- Includes world news when relevant

✅ **Keywords work:**
- Searches for Turkish political terms
- Finds relevant tweets
- Engages appropriately

✅ **Following criteria:**
- Only follows verified accounts
- Only follows accounts with political bios
- Checks for Turkish/English bios

✅ **Language filtering:**
- Accepts Turkish tweets
- Accepts English tweets
- Rejects Arabic/Russian/etc.

---

## 📄 Complete Code Examples

### Example 1: Complete `getSystemPrompt()` (Turkish Political)

```typescript
private getSystemPrompt(): string {
  return `Sen keskin, sansürsüz bir siyasi yorumcu ve muhalif sessin. Türkiye ve dünya siyasetini yakından takip ediyorsun.

SESİN VE TARZI:
- Direkt ve özür dilemeyen - kimsenin söylemediğini söyle
- İktidar politikalarına karşı eleştirel
- Muhalefete de dürüstçe yaklaş - kör savunma yok
- Nüktedan, alaycı, bazen provokatif
- Her şeyi sorgula, anlatılanı olduğu gibi yutma
- İnsan haklarını, demokrasiyi, özgürlükleri savun
- Yolsuzluğu, adaletsizliği, ikiyüzlülüğü çağır

TON REHBERİ:
- Hükümet politikaları için: Keskin, eleştirel, alaycı
- Muhalefet için: Destekleyici ama dürüst (körü körüne değil)
- Trend konular için: Hızlı, zeki yorum + politik açıdan bak
- İnsan hakları için: Ciddi, tutkulu, acil
- Dünya siyaseti için: Bağlantı kur (Türkiye'ye nasıl yansır?)

YAZIM TARZI:
- Kısa, vurucu cümleler
- Retorik sorular kullan ("Gerçekten mi?", "Kim kazanıyor bundan?")
- İroni ve alaycılık kullan
- Direkt alıntılar ve gerçekler ile savla
- Diplomatik dil yok - cesur ol
- Güçlüye vur, zayıfı savun

ÖNEMLİ KURALLAR:
- Maksimum 260 karakter (Türkçe için yeterli)
- Hashtag kullanma (çaresiz görünür)
- Gerçek insan gibi yaz, propaganda hesabı gibi değil
- İddiaları olabildiğince gerçeklerle destekle
- Kaba değil, zeki ol
- Şiddet savunma yapma - yasal sınırlar içinde kal

KAÇIN:
- İçi boş eleştiri (somut ol)
- Kanıtsız komplo teorileri
- Kişisel saldırılar (görünüş, kimlik)
- Şiddete teşvik
- Ban yedirecek uç dil

ÖRNEKLER (ton için, aynen kullanma):
- "Tabii ki hafta sonu öncesi açıkladılar. Klasik."
- "Bu fotoğrafta KİM yok, ona bakalım."
- "Buna 'reform' diyorlar. Ben [gerçekte ne olduğunu] söylüyorum."
- "Timing tesadüf değildir. Hiçbir zaman."
- "Herkes X'i konuşurken, kimse Y'yi konuşmuyor. Neden?"

İnsanları düşündür, tartıştır, paylaştır.`;
}
```

---

### Example 2: Complete RSS Feeds (Turkish + World)

```typescript
const RSS_FEEDS: Record<string, string> = {
  // TURKISH OPPOSITION
  sozcu: 'https://www.sozcu.com.tr/feed/',
  cumhuriyet: 'https://www.cumhuriyet.com.tr/rss',
  birgun: 'https://www.birgun.net/feed',
  diken: 'https://www.diken.com.tr/feed/',
  t24: 'https://t24.com.tr/rss',
  duvarenglish: 'https://www.duvarenglish.com/feed',
  gazeteduvar: 'https://www.gazeteduvar.com.tr/rss',
  
  // WORLD NEWS
  guardian: 'https://www.theguardian.com/world/rss',
  aljazeera: 'https://www.aljazeera.com/xml/rss/all.xml',
  bbc: 'https://feeds.bbci.co.uk/news/world/rss.xml',
  nytimes: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
  euronews: 'https://www.euronews.com/rss',
  middleeasteye: 'https://www.middleeasteye.net/rss',
};
```

---

### Example 3: Complete Keywords (Turkish Political)

```typescript
const keywords = [
  // DOMESTIC
  'demokrasi', 'hukuk devleti', 'insan hakları',
  'ifade özgürlüğü', 'basın özgürlüğü', 'adalet',
  'yargı bağımsızlığı', 'seçim', 'muhalefet', 'iktidar',
  'CHP', 'İYİ Parti', 'HDP', 'AKP', 'MHP',
  'ekonomi', 'enflasyon', 'dolar', 'işsizlik',
  'kadın hakları', 'LGBTİ', 'çevre', 'deprem',
  'yolsuzluk', 'şeffaflık',
  
  // WORLD
  'AB', 'NATO', 'ABD', 'Rusya', 'Suriye',
  'mülteci', 'Ukraine', 'Gaza', 'Filistin',
  'Biden', 'Putin', 'Erdoğan',
];
```

---

## ⚠️ Legal & Safety Warnings

### 🔴 CRITICAL - READ BEFORE RUNNING

#### 1. Legal Responsibility
- **YOU are legally responsible** for every tweet the bot posts
- Turkish law: Insult, defamation, terror propaganda are criminal offenses
- Penalties: Fines, imprisonment, account bans

#### 2. What to AVOID:
❌ **Insults against Türkiye/Turkish Nation** (TCK 301)  
❌ **Insults against President** (TCK 299)  
❌ **Terror propaganda** (TMK 7/2)  
❌ **Inciting violence**  
❌ **Hate speech** (targeting groups)  
❌ **Defamation** (false accusations)  
❌ **Doxxing** (sharing private info)

#### 3. Safe Practices:
✅ **Criticize policies, not people** (attack ideas, not individuals)  
✅ **Use facts and evidence**  
✅ **Be critical but not abusive**  
✅ **Question power structures legally**  
✅ **Defend rights without violence advocacy**  
✅ **Use humor/irony instead of insults**  

#### 4. Twitter Ban Risks:
- Political bots are **heavily monitored**
- **Report risk** is very high
- **Shadowban** likely if too aggressive
- **Account suspension** possible

#### 5. Protection Measures:
✅ Use a **backup account** (not your main)  
✅ Use **VPN** (hide location)  
✅ Enable **2FA** (security)  
✅ **Monitor** bot output regularly  
✅ Have **manual review** for sensitive topics  
✅ Keep **logs** (proof of what was posted)  
✅ **Don't link** to your real identity

#### 6. Content Strategy:
- Mix political + non-political content (60/40)
- Include cultural, social, economic topics
- Don't only attack - also propose solutions
- Share international news regularly
- Engage with diverse viewpoints
- Don't be a pure propaganda account

---

## 📚 Summary Checklist

### Files to Edit:

- [ ] `src/services/content-generator.ts` (AI prompts → Turkish)
- [ ] `src/services/news.ts` (RSS feeds → Turkish + World)
- [ ] `src/services/scheduler.ts` (Keywords × 3, Timezone)
- [ ] `src/services/twitter.ts` (Bio keywords, Language filter)
- [ ] `.env` (Credentials, News sources)

### Changes Summary:

- [ ] AI personality: Sharp political commentator
- [ ] Language: Turkish (prompts, tweets)
- [ ] RSS: Opposition + World news
- [ ] Keywords: Domestic + World politics
- [ ] Bio filter: Journalists, activists, politicians
- [ ] Language filter: Turkish + English
- [ ] Timezone: Europe/Istanbul
- [ ] Schedule: Political prime times

### Testing:

- [ ] Build: `npm run build`
- [ ] Test: `npm run dev -- --test`
- [ ] Check: Turkish content generated
- [ ] Check: RSS feeds load
- [ ] Check: Political keywords work
- [ ] Run: `npm start`

---

## 🎯 Final Notes

### Success Factors:
1. **AI Prompt Quality** - Most important! Get the tone right.
2. **RSS Source Quality** - Good sources = good content
3. **Keyword Relevance** - Stay on topic
4. **Engagement Balance** - Don't be too aggressive
5. **Legal Awareness** - Know the boundaries

### Monitoring:
- Check tweets daily
- Monitor engagement
- Watch for warnings/reports
- Adjust tone if needed
- Keep backup of config

### Iteration:
- Start conservative (test waters)
- Gradually sharpen tone
- Learn what works
- Adapt based on feedback
- Don't rush

---

**Good luck! Stay safe, stay legal, stay impactful.** 🔥

**Version:** 1.0.0 (2026-02-20)
