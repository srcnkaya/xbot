# 🤖 AI Twitter Bot - Complete Guide

A sophisticated Twitter automation bot for tech news, AI developments, and industry insights.

---

## 📋 Table of Contents

- [Features](#features)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Scheduling & Hours](#scheduling--hours)
- [Keywords & Topics](#keywords--topics)
- [Bot Behavior](#bot-behavior)
- [File Structure](#file-structure)
- [Troubleshooting](#troubleshooting)
- [Advanced Configuration](#advanced-configuration)

---

## ✨ Features

### 🎯 Smart Content Generation
- **AI-Powered Tweets**: Uses Claude/OpenAI for natural, human-like content
- **Fact-Checking**: AI verifies news credibility before tweeting
- **Multi-line Formatting**: Professional tweet layout (2-4 lines, easy to read)
- **No Templates**: 100% AI-generated content (no fallback templates)
- **RSS News Priority**: Monitors tech news feeds (TechCrunch, The Verge, etc.)
- **Keyword Fallback**: Creates expert analysis when RSS feeds are empty
- **Tech News Analysis**: Writes like TechCrunch/Axios - authoritative and insightful

### 🔍 Intelligent Engagement
- **Following Feed Priority**: 80% engagement with accounts you follow
- **Keyword Search**: 20% engagement based on tech keywords
- **English Only**: Filters non-English content (15+ languages detected)
- **Smart Replies**: AI-generated contextual comments (reads tweet content first)
- **No Duplicate Replies**: Ensures each person gets replied to only once
- **10 Tweets per Keyword**: Likes 10 tweets, replies to 2-3 unique users

### 👥 Strategic Following
- **Verified Only**: Only follows verified accounts (blue checkmark)
- **Low Follower Count**: Targets accounts with <10k followers (high follow-back rate)
- **Tech/AI Bio Required**: Must have tech-related keywords in bio (50+ keywords)
- **Location Filter**: Excludes accounts from India
- **6-Step Verification**: Multiple filters ensure quality follows

### 🛡️ Anti-Ban Protection
- **Natural Timing**: Random delays (0-60 minutes) between activities
- **Human-Like Behavior**: Pauses, scrolling, reading patterns
- **Daily Limits**: Maximum 5 tweets per day
- **Quiet Hours**: No activity 00:00-07:00
- **Crash Recovery**: Handles page crashes gracefully

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- Twitter account
- Anthropic API key (Claude) or OpenAI API key
- Brave browser

### Installation

```bash
# 1. Navigate to project directory
cd C:\Users\serca\.openclaw\workspace\twitter-tech-bot

# 2. Install dependencies
npm install

# 3. Configure environment
# Create .env file (see Configuration section)

# 4. Build
npm run build

# 5. Test (single cycle)
npm run dev -- --test

# 6. Run (scheduled mode)
npm start
```

### Browser Setup

1. **Launch Brave with Remote Debugging:**
   ```bash
   "C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe" --remote-debugging-port=9222
   ```

2. **Login to Twitter:**
   - Open Brave
   - Go to twitter.com
   - Login to your account
   - Keep browser open

3. **Start Bot:**
   ```bash
   npm start
   ```

---

## ⚙️ Configuration

### Environment Variables (.env)

Create a `.env` file in the root directory:

```bash
# ============================================
# TWITTER CREDENTIALS
# ============================================
TWITTER_USERNAME=your_username
TWITTER_PASSWORD=your_password

# ============================================
# AI PROVIDER (Choose one)
# ============================================

# Option 1: Anthropic (Claude) - Recommended
ANTHROPIC_API_KEY=sk-ant-api03-...
AI_PROVIDER=anthropic
AI_MODEL=claude-3-5-haiku-20241022

# Option 2: OpenAI
# OPENAI_API_KEY=sk-...
# AI_PROVIDER=openai
# AI_MODEL=gpt-4

# ============================================
# BOT SETTINGS
# ============================================

# Maximum tweets per day (default: 5)
MAX_TWEETS_PER_DAY=5

# RSS News Sources (comma-separated)
NEWS_SOURCES=techcrunch,verge

# Logging level (debug, info, warn, error)
LOG_LEVEL=info

# ============================================
# BROWSER (Optional)
# ============================================
HEADLESS=false
STEALTH_MODE=true
SLOW_MO_MS=100
```

### Getting API Keys

**Anthropic (Claude):**
1. Go to https://console.anthropic.com/
2. Sign up / Login
3. Navigate to API Keys
4. Create new key
5. Copy `sk-ant-...` key to `.env`

**OpenAI:**
1. Go to https://platform.openai.com/api-keys
2. Sign up / Login
3. Create new secret key
4. Copy `sk-...` key to `.env`

**Cost:** ~$0.00008 per tweet (~$0.012/month = almost free!)

---

## 🕐 Scheduling & Hours

### Default Schedule (Toronto Time - EST/EDT)

The bot runs on a natural, human-like schedule:

| Time | Activity | Description |
|------|----------|-------------|
| **08:00-08:15** | Morning Tweet #1 | AI news or RSS article |
| **08:30-09:00** | Morning Tweet #2 | AI news or RSS article |
| **10:00-10:30** | Long-form Article | Detailed analysis thread |
| **11:00** | Casual Engagement | Browse, like, comment (no tweet) |
| **13:00** | Casual Engagement | Browse, like, comment (no tweet) |
| **14:00-15:00** | Afternoon Tweet | AI news or RSS article |
| **16:00** | Casual Engagement | Browse, like, comment (no tweet) |
| **19:00-20:00** | Evening Tweet | AI news or RSS article |
| **21:00** | Casual Engagement | Browse, like, comment (no tweet) |
| **00:00-07:00** | 🌙 Quiet Hours | **No activity** (sleep time) |

**Daily Summary:**
- 4-5 tweets posted
- ~20-30 likes
- ~5-8 AI-generated comments
- 1-2 strategic follows (verified + tech bio)
- All at random times (0-60 min delays)

### Changing Schedule

**File:** `src/services/scheduler.ts`

**Cron Format:**
```typescript
cron.schedule('MINUTE HOUR * * *', async () => {
  // Your code
}, {
  timezone: 'America/Toronto',
});
```

**Examples:**
```typescript
'0 8 * * *'    // 8:00 AM
'30 14 * * *'  // 2:30 PM
'45 20 * * *'  // 8:45 PM
'0 */3 * * *'  // Every 3 hours
```

**Finding Schedule Blocks:**

Search for these patterns in `src/services/scheduler.ts`:

```typescript
// Morning routine (8:00-9:30 AM)
cron.schedule('0 8 * * *', async () => {

// Morning article (10:00 AM)
cron.schedule('0 10 * * *', async () => {

// Afternoon tweet (14:00)
cron.schedule('0 14 * * *', async () => {

// Evening tweet (19:00)
cron.schedule('0 19 * * *', async () => {

// Casual engagement times
const casualTimes = ['0 11 * * *', '0 13 * * *', '0 16 * * *', '0 21 * * *'];
```

**After Changes:**
1. Save file
2. Run `npm run build`
3. Restart bot

---

## 🎯 Keywords & Topics

### Current Keywords

The bot focuses on these tech/AI topics:

```
OpenAI, Gemini, Claude, ChatGPT, DeepSeek,
Kimi AI, Kimi 2.5, Google AI, Google DeepMind,
LLM, android, OpenClaw, Moldbook
```

### Adding/Removing Keywords

**File:** `src/services/scheduler.ts`

**3 Locations to Update:**

#### 1. `casualEngagement()` function:
```typescript
const keywords = [
  'OpenAI',
  'Gemini',
  'YOUR_NEW_KEYWORD',  // ← Add here
  'Claude',
  // ...
];
```

#### 2. `runEngagementCycle()` function:
```typescript
const keywords = [
  'OpenAI',
  'Gemini',
  'YOUR_NEW_KEYWORD',  // ← Add here
  'Claude',
  // ...
];
```

#### 3. `tweetAboutKeyword()` function:
```typescript
const keywords = [
  'OpenAI',
  'Gemini',
  'YOUR_NEW_KEYWORD',  // ← Add here
  'Claude',
  // ...
];
```

**After Changes:**
1. Save file
2. Run `npm run build`
3. Restart bot

### Tech/AI Bio Keywords (For Following)

**File:** `src/services/twitter.ts` → `checkAndFollowUser()` function

The bot only follows accounts with these keywords in their bio:

```typescript
const techKeywords = [
  'tech', 'technology', 'ai', 'artificial intelligence',
  'machine learning', 'ml', 'deep learning', 'llm',
  'gpt', 'chatgpt', 'openai', 'claude', 'gemini',
  'developer', 'dev', 'engineer', 'engineering',
  'software', 'code', 'coding', 'programmer',
  'programming', 'devops', 'cloud', 'data science',
  'data scientist', 'robotics', 'automation',
  'blockchain', 'web3', 'crypto', 'startup',
  'founder', 'cto', 'ceo', 'tech lead',
  // ... 50+ keywords
];
```

Add your own keywords to expand the target audience.

---

## 🎭 Bot Behavior

### Tweet Generation Priority

**1. RSS News (90%+ of time)** - Primary source:
```
Check RSS feeds (TechCrunch, The Verge, etc.)
   ↓
News found?
   ├─ YES → Generate AI commentary
   │         Post tweet with URL
   └─ NO  → Fallback to keyword mode
```

**2. Keyword Fallback (10% of time)** - When RSS is empty:
```
Pick random keyword (ChatGPT, OpenAI, etc.)
   ↓
Generate general tech analysis
   ↓
Post tweet (NO URL)
   ↓
Engage with keyword tweets (like/comment)
```

**Important:** Keyword mode does NOT base tweets on random tweets. It generates original analysis like a tech news page.

### Engagement Pattern

**Casual Engagement (80/20 split):**

**80% - Following Feed:**
```
Check tweets from people you follow
   ↓
Filter English-only tweets
   ↓
Like 4-5 tweets
   ↓
Reply to 1-2 tweets (AI-generated)
```

**20% - Keyword Search:**
```
Search for keyword (ChatGPT, OpenAI, etc.)
   ↓
Find 10 English tweets
   ↓
Like all 10
   ↓
Reply to 2-3 (AI-generated)
   ↓
Follow 1-2 verified accounts (if qualified)
```

### Following Strategy

**6-Step Verification Process:**

```
1. Navigate to profile
   ↓ (Crash protection)
   
2. Verified badge check (3 selectors)
   ❌ No badge → SKIP
   ✅ Badge found → Continue
   ↓
   
3. Location check
   ❌ India/Mumbai/Delhi/etc. → SKIP
   ✅ Other/Empty → Continue
   ↓
   
4. Bio check (MANDATORY)
   ❌ No bio → SKIP
   ❌ Not English → SKIP
   ❌ No tech keywords → SKIP
   ✅ English + Tech keywords → Continue
   ↓
   
5. Follower count check
   ❌ >10k followers → SKIP
   ❌ Can't parse → SKIP
   ✅ <10k followers → Continue
   ↓
   
6. Verified badge re-check (3rd time)
   ❌ Badge disappeared → SKIP
   ✅ Still verified → FOLLOW!
```

**Result:** Only follows verified, tech-focused, English-speaking accounts with <10k followers.

---

## 📁 File Structure

```
twitter-tech-bot/
├── src/
│   ├── services/
│   │   ├── scheduler.ts          ← SCHEDULE HOURS HERE
│   │   ├── twitter.ts            ← Following/engagement logic
│   │   ├── content-generator.ts  ← AI tweet generation
│   │   ├── news.ts               ← RSS feed handling
│   │   └── article-generator.ts  ← Long-form content
│   ├── config/
│   │   ├── index.ts              ← General settings
│   │   └── constants.ts          ← Selectors, URLs
│   ├── utils/
│   │   ├── logger.ts             ← Logging utility
│   │   └── delay.ts              ← Random delays
│   └── index.ts                  ← Main entry point
├── dist/                         ← Compiled JS (auto-generated)
├── data/                         ← Bot data, posted tweets
├── logs/                         ← Log files
├── .env                          ← CONFIGURATION (API keys, etc.)
├── package.json                  ← Dependencies
└── tsconfig.json                 ← TypeScript config
```

### Key Files to Edit

| File | Purpose | When to Edit |
|------|---------|--------------|
| `.env` | API keys, credentials | Initial setup, key changes |
| `src/services/scheduler.ts` | Schedule times, keywords | Change hours, add topics |
| `src/services/twitter.ts` | Bio keywords, filters | Adjust following criteria |
| `src/config/index.ts` | General bot settings | Daily limits, intervals |

---

## 🔧 Troubleshooting

### Common Issues

#### 1. "Page crashed" Error
**Symptom:** `Error checking/following user @username page.goto: Page crashed`

**Solution:** Bot handles this automatically now. If persists:
- Restart Brave browser
- Clear browser cache
- Ensure sufficient RAM available

#### 2. Reply Timeout
**Symptom:** `locator.click: Timeout 30000ms exceeded`

**Solution:** Already fixed with:
- 60-second timeout
- 3 different selectors
- Longer wait times

**If still occurs:**
- Check internet connection
- Restart Brave
- Run in test mode: `npm run dev -- --test`

#### 3. AI Generation Failed
**Symptom:** `❌ AI tweet generation failed - Skipping`

**Solution:**
- Check API key in `.env`
- Verify API key is valid (test at console.anthropic.com)
- Check API rate limits
- Ensure sufficient API credits

#### 4. No RSS News Found
**Symptom:** `⚠️ No new AI/Robotics items found` or `❌ RSS parser not available`

**Solution:**
- Run `npm install` to ensure all dependencies are installed
- Check if `rss-parser` is in `node_modules`
- Verify internet connection
- If RSS feeds are temporarily empty, bot switches to keyword mode automatically
- Check RSS sources in `.env` → `NEWS_SOURCES`

**If still not working:**
```bash
cd C:\Users\serca\.openclaw\workspace\twitter-tech-bot
npm install rss-parser
npm run build
```

#### 5. Not Following Anyone
**Symptom:** Bot likes/comments but never follows

**Reasons:**
- ❌ Not verified (no blue checkmark)
- ❌ Bio not in English
- ❌ No tech keywords in bio
- ❌ Location is India
- ❌ More than 10k followers

**Solution:** This is working as intended. Bot has VERY strict filters.

---

## 🎓 Advanced Configuration

### Adjusting Daily Tweet Limit

**File:** `.env`
```bash
MAX_TWEETS_PER_DAY=5  # Change to 3, 10, etc.
```

**File:** `src/config/index.ts`
```typescript
maxTweetsPerDay: parseNumber(process.env.MAX_TWEETS_PER_DAY, 5),
                                                              ↑
                                                         Default value
```

### RSS News Sources

**File:** `.env`
```bash
NEWS_SOURCES=techcrunch,verge,wired,arstechnica
                               ↑
                          Add more sources
```

Supported sources: `techcrunch`, `verge`, `wired`, `arstechnica`, `engadget`

### AI Model Selection

**Claude Models (Anthropic):**
```bash
AI_MODEL=claude-3-5-haiku-20241022   # Fast, cheap (default)
AI_MODEL=claude-3-5-sonnet-20241022  # Better quality, more expensive
```

**OpenAI Models:**
```bash
AI_MODEL=gpt-4o-mini    # Fast, cheap
AI_MODEL=gpt-4o         # Better quality
AI_MODEL=gpt-4-turbo    # Best quality, most expensive
```

### Timezone

**File:** `src/services/scheduler.ts`

Find all `cron.schedule()` calls and change:
```typescript
cron.schedule('0 8 * * *', async () => {
  // ...
}, {
  timezone: 'America/Toronto',  ← Change this
});
```

**Examples:**
- `America/New_York` (EST/EDT)
- `America/Los_Angeles` (PST/PDT)
- `Europe/London` (GMT/BST)
- `Asia/Tokyo` (JST)

### Engagement Ratios

**File:** `src/services/scheduler.ts` → `casualEngagement()` function

**Current:** 80% following feed, 20% keyword search
```typescript
const useFollowingFeed = Math.random() > 0.2; // 80% chance
                                         ↑
                                    Change this value
```

**Examples:**
- `> 0.2` = 80% following feed
- `> 0.5` = 50% following feed
- `> 0.1` = 90% following feed

### Verified Badge Only (Disable)

**File:** `src/services/twitter.ts` → `checkAndFollowUser()` function

To allow non-verified accounts (NOT RECOMMENDED):
```typescript
// Comment out this block:
/*
if (!isVerified) {
  logger.info(`@${username} - ❌ NOT VERIFIED - Skipping`);
  return false;
}
*/
```

### Location Filters

**File:** `src/services/twitter.ts` → `checkAndFollowUser()` function

Current banned locations:
```typescript
const bannedLocations = [
  'india', 'indian', 'mumbai', 'delhi', 'bangalore',
  'bengaluru', 'hyderabad', 'chennai', 'kolkata', 'pune'
];
```

Add more locations:
```typescript
const bannedLocations = [
  'india', 'indian', 'mumbai', 'delhi',
  'pakistan', 'bangladesh',  // ← Add more
  'nigeria', 'kenya',
];
```

---

## 📊 Monitoring & Logs

### Log Files

**Location:** `logs/`

**Files:**
- `combined.log` - All logs
- `error.log` - Errors only

**Tail logs in real-time:**
```bash
# Windows (PowerShell)
Get-Content .\logs\combined.log -Wait -Tail 50

# Linux/Mac
tail -f logs/combined.log
```

### Log Levels

**File:** `.env`
```bash
LOG_LEVEL=info   # info, debug, warn, error
```

**Levels:**
- `debug` - Very verbose (all details)
- `info` - Normal operation (default)
- `warn` - Warnings only
- `error` - Errors only

### Checking Bot Status

**While running:**
```bash
npm start
```

**Watch logs:**
```
00:04:21 [info]: === Bot Cycle Started (Tweet 1/5) ===
00:04:22 [info]: Fetching news item...
00:04:23 [info]: ✅ Selected: [TechCrunch] OpenAI announces GPT-5...
00:04:25 [info]: ✅ AI-generated tweet (245 chars)
00:04:30 [info]: ✅ Tweet posted successfully! (1/5)
```

---

## 🎯 Best Practices

### Do's ✅
- Keep API keys secure
- Monitor logs regularly
- Start with test mode (`--test`)
- Let bot run 24/7 for best results
- Check daily tweet count (stay under limit)
- Keep Brave browser open while bot runs

### Don'ts ❌
- Don't manually tweet from same account while bot runs
- Don't modify `.env` while bot is running
- Don't exceed Twitter's rate limits
- Don't disable anti-ban protections
- Don't remove verified badge checks
- Don't use multiple bots on same account

### Performance Tips
- Use Claude Haiku for speed + low cost
- Keep `MAX_TWEETS_PER_DAY` ≤ 5 for safety
- Run bot on stable internet connection
- Use VPS/server for 24/7 operation (optional)
- Monitor API costs monthly

---

## 🚀 Deployment

### Local (Windows/Mac/Linux)

```bash
# Start bot
npm start

# Stop bot
Ctrl+C

# Run in background (Linux/Mac)
nohup npm start &

# Run in background (Windows)
# Use Task Scheduler or PM2
```

### VPS/Cloud (Ubuntu Example)

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install dependencies
npm install

# Build
npm run build

# Install PM2 (process manager)
npm install -g pm2

# Start bot with PM2
pm2 start npm --name "twitter-bot" -- start

# Auto-start on reboot
pm2 startup
pm2 save

# Monitor
pm2 logs twitter-bot
pm2 status
```

---

## 🔒 Security

### Protecting API Keys
- Never commit `.env` to git
- Use environment variables on production
- Rotate keys regularly
- Monitor API usage

### Twitter Account Safety
- Use 2FA (Two-Factor Authentication)
- Don't share credentials
- Monitor account activity
- Keep bot behavior natural

### Rate Limits
- Twitter: ~300 tweets/day (bot uses 5)
- API: Check provider limits
- Bot automatically respects limits

---

## 📚 Resources

### Documentation
- [Playwright Docs](https://playwright.dev/)
- [Anthropic API](https://docs.anthropic.com/)
- [OpenAI API](https://platform.openai.com/docs)
- [Node-Cron](https://www.npmjs.com/package/node-cron)

### Support
- GitHub Issues: [Create Issue]
- Twitter: [@YourHandle]
- Email: your@email.com

---

## 📝 License

MIT License - See LICENSE file for details

---

## 🎉 Credits

Built with:
- [Playwright](https://playwright.dev/) - Browser automation
- [Claude](https://www.anthropic.com/) - AI content generation
- [Node.js](https://nodejs.org/) - Runtime
- [TypeScript](https://www.typescriptlang.org/) - Language

---

**Made with ❤️ for the tech community**

**Version:** 2.2.0 (2026-02-20)

---

## 🔵 Verified User Features

This bot is **optimized for verified Twitter accounts** (blue checkmark):
- **500 character tweets** (vs 280 for normal users)
- **3-5 paragraph format** for detailed analysis
- **Professional, expert-level content**
- **Smart URL handling** (Twitter's t.co shortening)

See [VERIFIED_USER.md](VERIFIED_USER.md) for details.

**Note:** Normal (non-verified) users have 280 char limit. This bot uses 500 chars.

## 🆕 What's New in v2.1.0

### ✅ Fixed Issues:
1. **Duplicate Replies Fixed** - Bot no longer replies to the same person twice
2. **RSS Parser Improved** - Better error handling and logging for RSS feeds
3. **Multi-line Tweet Formatting** - Professional layout (2-4 lines) instead of single line
4. **AI Fact-Checking** - Verifies news credibility before tweeting
5. **Full Thread Posting** - Articles now posted as complete threads (uses + button)
6. **Website Article Export** - Articles saved as HTML for website publishing

### 🔧 Technical Improvements:
- Added fact-checking system using AI
- Improved RSS feed error detection
- Better logging for debugging
- No duplicate reply tracking system
- Thread posting with tweetThread() method
- HTML article generation for websites
- Fixed broken RSS feed URLs (404/403 errors)

### 📁 New Features:
- **Thread Support**: Articles posted as multi-tweet threads using + button
- **HTML Export**: Articles automatically saved to `articles/html/` folder
- **Updated RSS Feeds**: Fixed broken feeds, added MIT Tech Review & Guardian AI
