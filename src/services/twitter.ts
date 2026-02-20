import { chromium, Browser, BrowserContext, Page } from 'playwright';
import { TWITTER_SELECTORS, URLS } from '../config/constants';
import config from '../config';
import logger from '../utils/logger';
import { randomDelay } from '../utils/delay';
import { ContentGenerator } from './content-generator';
import fs from 'fs';
import path from 'path';

export interface TrendingTopic {
  name: string;
  volume?: string;
  category?: string;
}

export interface TweetToEngage {
  id: string;
  text: string;
  author: string;
  url: string;
}

export class TwitterService {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private isLoggedIn: boolean = false;
  private contentGenerator: ContentGenerator;

  constructor() {
    this.contentGenerator = new ContentGenerator();
  }

  async init(): Promise<void> {
    logger.info('Initializing browser...');

    // Try to connect to existing Brave/Chrome via CDP
    const cdpUrl = 'http://localhost:9222';
    try {
      this.browser = await chromium.connectOverCDP(cdpUrl);
      logger.info('Connected to existing Brave browser via CDP');
      
      this.context = this.browser.contexts()[0];
      this.page = this.context.pages()[0];
      
      this.isLoggedIn = true;
      logger.info('Using existing browser session');
      return;
    } catch (error) {
      logger.warn('Could not connect to CDP, falling back to launching new browser');
    }

    // Fallback: launch new browser (should not happen with Brave workflow)
    throw new Error('Brave browser must be running with --remote-debugging-port=9222');
  }

  /**
   * Get trending topics from Twitter
   */
  async getTrendingTopics(): Promise<TrendingTopic[]> {
    if (!this.page) throw new Error('Browser not initialized');

    logger.info('Fetching trending topics...');
    
    try {
      // Navigate to explore page
      await this.page.goto('https://x.com/explore/tabs/trending', { waitUntil: 'domcontentloaded' });
      await randomDelay(2000, 4000);

      // Extract trending topics
      const trends = await this.page.evaluate(() => {
        const items: TrendingTopic[] = [];
        const trendElements = document.querySelectorAll('[data-testid="trend"]');
        
        trendElements.forEach((el: Element) => {
          const nameEl = el.querySelector('span');
          const volumeEl = el.querySelector('[data-testid="trendVolume"]');
          
          if (nameEl) {
            items.push({
              name: nameEl.textContent || '',
              volume: volumeEl?.textContent || undefined,
            });
          }
        });
        
        return items;
      });

      // Filter for tech/AI related trends
      const techTrends = trends.filter(t => {
        const techKeywords = ['ai', 'tech', 'robot', 'gpt', 'google', 'openai', 'tesla', 'crypto', 'bitcoin'];
        return techKeywords.some(kw => t.name.toLowerCase().includes(kw));
      });

      logger.info(`Found ${techTrends.length} tech trends`);
      return techTrends.slice(0, 5); // Top 5

    } catch (error) {
      logger.error('Failed to fetch trending topics', error);
      return [];
    }
  }

  /**
   * Search for tweets about a specific topic
   */
  async searchTweets(query: string, maxResults: number = 10): Promise<TweetToEngage[]> {
    if (!this.page) throw new Error('Browser not initialized');

    logger.info(`Searching tweets for: ${query}`);
    
    try {
      const encodedQuery = encodeURIComponent(query);
      await this.page.goto(`https://x.com/search?q=${encodedQuery}&src=typed_query&f=live`, { 
        waitUntil: 'domcontentloaded',
        timeout: 60000
      });
      
      // Wait longer for tweets to load
      await randomDelay(5000, 8000);
      
      // Scroll a bit to trigger lazy loading
      await this.page.evaluate(() => {
        window.scrollBy(0, 500);
      });
      await randomDelay(2000, 3000);

      // Try to wait for tweets to appear
      try {
        await this.page.waitForSelector('article[data-testid="tweet"]', { timeout: 10000 });
      } catch (e) {
        logger.warn('Tweet elements not found on page, trying anyway...');
      }

      // Extract tweets
      const tweets = await this.page.evaluate((max) => {
        const items: any[] = [];
        const tweetElements = document.querySelectorAll('article[data-testid="tweet"]');
        
        console.log(`Found ${tweetElements.length} tweet elements`);
        
        tweetElements.forEach((el: Element, index: number) => {
          if (index >= max) return;
          
          const textEl = el.querySelector('[data-testid="tweetText"]');
          const authorEl = el.querySelector('[data-testid="User-Names"]');
          const linkEl = el.querySelector('a[href*="/status/"]');
          
          if (textEl && linkEl) {
            const href = linkEl.getAttribute('href') || '';
            const tweetId = href.split('/status/')[1]?.split('?')[0];
            
            // Extract author from link if authorEl doesn't work
            let author = '';
            if (authorEl) {
              author = authorEl.textContent?.split('@')[1]?.split('·')[0]?.trim() || '';
            }
            if (!author && href) {
              author = href.split('/')[1] || '';
            }
            
            items.push({
              id: tweetId || '',
              text: textEl.textContent || '',
              author: author,
              url: `https://x.com${href}`,
            });
          }
        });
        
        return items;
      }, maxResults);

      logger.info(`Found ${tweets.length} tweets for "${query}"`);
      
      // If no tweets found, log the page content for debugging
      if (tweets.length === 0) {
        const bodyText = await this.page.evaluate(() => document.body.innerText.substring(0, 500));
        logger.warn(`No tweets found. Page content preview: ${bodyText}`);
      }
      
      return tweets;

    } catch (error) {
      logger.error('Failed to search tweets', error);
      return [];
    }
  }

  /**
   * Like a tweet
   */
  async likeTweet(tweetUrl: string): Promise<boolean> {
    if (!this.page) throw new Error('Browser not initialized');

    logger.info(`Liking tweet: ${tweetUrl}`);
    
    try {
      await this.page.goto(tweetUrl, { waitUntil: 'domcontentloaded' });
      await randomDelay(3000, 6000); // Slower - more human-like

      // Find and click like button
      const likeButton = await this.page.locator('[data-testid="like"]').first();
      
      if (await likeButton.isVisible().catch(() => false)) {
        await randomDelay(500, 1500); // Small pause before clicking
        await likeButton.click();
        await randomDelay(2000, 4000); // Wait after liking
        logger.info('Tweet liked successfully');
        return true;
      }

      // Check if already liked
      const unlikeButton = await this.page.locator('[data-testid="unlike"]').first();
      if (await unlikeButton.isVisible().catch(() => false)) {
        logger.info('Tweet already liked');
        return true;
      }

      return false;
    } catch (error) {
      logger.error('Failed to like tweet', error);
      return false;
    }
  }

  /**
   * Retweet with comment (quote tweet)
   */
  async retweetWithComment(tweetUrl: string, comment: string): Promise<boolean> {
    if (!this.page) throw new Error('Browser not initialized');

    logger.info(`Retweeting with comment: ${tweetUrl}`);
    
    try {
      await this.page.goto(tweetUrl, { waitUntil: 'domcontentloaded' });
      await randomDelay(2000, 4000);

      // Click retweet button
      const retweetButton = await this.page.locator('[data-testid="retweet"]').first();
      if (!await retweetButton.isVisible().catch(() => false)) {
        logger.warn('Retweet button not found');
        return false;
      }

      await retweetButton.click();
      await randomDelay(1000, 2000);

      // Select "Quote" option
      const quoteButton = await this.page.locator('[data-testid="retweetConfirm"]').first();
      if (await quoteButton.isVisible().catch(() => false)) {
        await quoteButton.click();
        await randomDelay(1000, 2000);
      }

      // Type comment
      const textInput = await this.page.locator('[data-testid="tweetTextarea_0"]').first();
      await textInput.fill(comment);
      await randomDelay(1000, 2000);

      // Post
      await textInput.press('Control+Enter');
      await randomDelay(2000, 3000);

      logger.info('Retweet with comment posted');
      return true;

    } catch (error) {
      logger.error('Failed to retweet', error);
      return false;
    }
  }

  /**
   * Reply to a tweet - FIXED with better timeout and selectors
   */
  async replyToTweet(tweetUrl: string, reply: string): Promise<boolean> {
    if (!this.page) throw new Error('Browser not initialized');

    logger.info(`Replying to tweet: ${tweetUrl}`);
    
    try {
      await this.page.goto(tweetUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await randomDelay(4000, 7000); // Slower - more human-like

      // Click reply button
      const replyButton = await this.page.locator('[data-testid="reply"]').first();
      
      // Wait for reply button to be visible
      try {
        await replyButton.waitFor({ state: 'visible', timeout: 15000 });
      } catch (e) {
        logger.warn('Reply button not found after waiting');
        return false;
      }

      await randomDelay(800, 1500); // Pause before clicking
      await replyButton.click();
      await randomDelay(4000, 6000); // LONGER wait for reply box

      // Try multiple selectors for text input (Twitter changes these frequently)
      let textInput = null;
      const selectors = [
        '[data-testid="tweetTextarea_0"]',
        '[contenteditable="true"][data-testid="tweetTextarea_0"]',
        'div[contenteditable="true"]',
      ];

      for (const selector of selectors) {
        try {
          textInput = this.page.locator(selector).first();
          await textInput.waitFor({ state: 'visible', timeout: 10000 });
          logger.info(`✅ Found text input with selector: ${selector}`);
          break;
        } catch (e) {
          logger.warn(`Selector ${selector} not found, trying next...`);
        }
      }

      if (!textInput) {
        logger.error('❌ Could not find reply text input with any selector');
        return false;
      }

      // Type reply (slowly, like a human)
      await textInput.click();
      await randomDelay(500, 1000);
      await textInput.fill(reply);
      await randomDelay(2000, 4000); // Pause before posting (like reading/thinking)

      // Post reply (Ctrl+Enter)
      await textInput.press('Control+Enter');
      await randomDelay(3000, 5000); // Wait after posting

      logger.info('Reply posted successfully');
      return true;

    } catch (error) {
      logger.error('Failed to reply', error);
      return false;
    }
  }

  /**
   * Engage with trending topic (search, like, retweet, reply)
   */
  async engageWithTrend(topic: string): Promise<void> {
    logger.info(`Engaging with trend: ${topic}`);

    // Search for tweets about this trend
    const tweets = await this.searchTweets(topic, 5);
    
    if (tweets.length === 0) {
      logger.warn('No tweets found for this trend');
      return;
    }

    // Like the first tweet
    const tweetToLike = tweets[0];
    await this.likeTweet(tweetToLike.url);

    // Reply to second tweet with insight
    if (tweets.length > 1) {
      const replies = [
        `This is huge for ${topic}! 🤖 The implications are massive.`,
        `Interesting take on ${topic}. What do you think comes next?`,
        `${topic} is moving fast. One day we'll look back at this moment.`,
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      await this.replyToTweet(tweets[1].url, randomReply);
    }

    // Retweet third tweet with comment
    if (tweets.length > 2) {
      const comments = [
        `${topic} - This changes everything 🔥`,
        `The future is happening right now with ${topic} 🚀`,
        `Absolutely unreal development in ${topic} 🤖`,
      ];
      const randomComment = comments[Math.floor(Math.random() * comments.length)];
      await this.retweetWithComment(tweets[2].url, randomComment);
    }

    logger.info(`Engagement complete for trend: ${topic}`);
  }

  /**
   * Post a tweet
   */
  async tweet(text: string): Promise<boolean> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    logger.info('📤 POSTING TWEET');
    logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    logger.info('');
    logger.info(text);
    logger.info('');
    logger.info(`📊 Length: ${text.length} chars`);
    logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    try {
      // Navigate to compose page
      await this.page.goto(URLS.twitter.compose, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await randomDelay(3000, 5000); // Slower - wait for page load

      // Find and fill tweet input
      const tweetInput = this.page.locator(TWITTER_SELECTORS.compose.tweetInput).first();
      await tweetInput.waitFor({ state: 'visible', timeout: 10000 });
      
      await randomDelay(800, 1500); // Pause before clicking
      await tweetInput.click();
      await randomDelay(1000, 2000); // Pause after clicking
      await tweetInput.fill(text);
      
      logger.info('✅ Tweet text filled in compose box');
      await randomDelay(3000, 6000); // Longer pause - like reading/thinking

      // Press Ctrl+Enter to post
      await tweetInput.press('Control+Enter');
      logger.info('⌨️  Pressed Ctrl+Enter to post tweet');

      await randomDelay(4000, 7000); // Wait after posting

      logger.info('✅ Tweet posted successfully!');
      logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      return true;
    } catch (error) {
      logger.error('❌ Failed to post tweet', error);
      logger.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      return false;
    }
  }

  /**
   * Post a thread (multiple tweets connected with + button)
   */
  async tweetThread(tweets: string[]): Promise<boolean> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    if (tweets.length === 0) {
      logger.warn('No tweets in thread, skipping');
      return false;
    }

    logger.info(`📝 Preparing to post thread with ${tweets.length} tweets...`);

    try {
      // Navigate to compose page
      await this.page.goto(URLS.twitter.compose, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await randomDelay(3000, 5000);

      // Post first tweet
      let tweetInput = this.page.locator(TWITTER_SELECTORS.compose.tweetInput).first();
      await tweetInput.waitFor({ state: 'visible', timeout: 10000 });
      
      await randomDelay(800, 1500);
      await tweetInput.click();
      await randomDelay(1000, 2000);
      await tweetInput.fill(tweets[0]);
      
      logger.info(`✅ Tweet 1/${tweets.length}: "${tweets[0].substring(0, 50)}..."`);
      await randomDelay(2000, 4000);

      // Add remaining tweets using + button
      for (let i = 1; i < tweets.length; i++) {
        logger.info(`➕ Adding tweet ${i + 1}/${tweets.length}...`);
        
        // Click the "+" button to add another tweet to thread
        const addTweetButtonSelectors = [
          '[data-testid="addButton"]',
          '[aria-label="Add another tweet"]',
          'button:has-text("+")',
          '[data-testid="toolBar"] button:last-child',
        ];

        let addButton = null;
        for (const selector of addTweetButtonSelectors) {
          try {
            addButton = this.page.locator(selector).first();
            const isVisible = await addButton.isVisible({ timeout: 3000 }).catch(() => false);
            if (isVisible) {
              logger.info(`Found + button with selector: ${selector}`);
              break;
            }
          } catch (e) {
            // Try next selector
          }
        }

        if (!addButton || !await addButton.isVisible().catch(() => false)) {
          logger.error('❌ Could not find + button to add tweet to thread');
          logger.warn('Posting thread as-is with existing tweets');
          break;
        }

        await randomDelay(1000, 2000);
        await addButton.click();
        await randomDelay(2000, 3000); // Wait for new input to appear

        // Find the new tweet input (usually the last one)
        const allInputs = this.page.locator('[data-testid="tweetTextarea_0"]');
        const inputCount = await allInputs.count();
        
        if (inputCount < i + 1) {
          logger.error(`❌ Expected ${i + 1} inputs but found ${inputCount}`);
          break;
        }

        tweetInput = allInputs.nth(i); // Get the i-th input (0-indexed)
        await tweetInput.waitFor({ state: 'visible', timeout: 5000 });
        
        await randomDelay(500, 1000);
        await tweetInput.click();
        await randomDelay(500, 1000);
        await tweetInput.fill(tweets[i]);
        
        logger.info(`✅ Tweet ${i + 1}/${tweets.length}: "${tweets[i].substring(0, 50)}..."`);
        await randomDelay(2000, 3000);
      }

      // Post the entire thread
      logger.info('📤 Posting thread...');
      await randomDelay(2000, 4000); // Final pause before posting
      
      // Press Ctrl+Enter to post thread
      await tweetInput.press('Control+Enter');
      logger.info('Pressed Ctrl+Enter to post thread');

      await randomDelay(5000, 8000); // Wait after posting thread

      logger.info(`✅ Thread posted successfully! (${tweets.length} tweets)`);
      return true;

    } catch (error) {
      logger.error('Failed to post thread', error);
      return false;
    }
  }

  /**
   * Get tweet content for AI analysis
   */
  async getTweetContent(tweetUrl: string): Promise<string> {
    if (!this.page) return '';

    try {
      await this.page.goto(tweetUrl, { waitUntil: 'domcontentloaded' });
      await randomDelay(2000, 3000);

      // Get tweet text
      const tweetText = await this.page.locator('[data-testid="tweetText"]').first().textContent().catch(() => '');
      
      return tweetText || '';
    } catch (error) {
      logger.error('Failed to get tweet content', error);
      return '';
    }
  }

  /**
   * Check if tweet is in English (ENHANCED detection)
   */
  private isEnglishTweet(text: string): boolean {
    if (!text || text.trim().length === 0) return false;

    // STEP 1: Check for non-English scripts (Arabic, Chinese, Japanese, Korean, Cyrillic, Devanagari/Hindi, etc.)
    const nonEnglishPatterns = [
      /[\u0600-\u06FF]/,     // Arabic
      /[\u0750-\u077F]/,     // Arabic Supplement
      /[\u4E00-\u9FFF]/,     // Chinese (CJK)
      /[\u3040-\u309F]/,     // Hiragana (Japanese)
      /[\u30A0-\u30FF]/,     // Katakana (Japanese)
      /[\uAC00-\uD7AF]/,     // Korean (Hangul)
      /[\u0400-\u04FF]/,     // Cyrillic (Russian, etc.)
      /[\u0900-\u097F]/,     // Devanagari (Hindi, Sanskrit)
      /[\u0980-\u09FF]/,     // Bengali
      /[\u0A80-\u0AFF]/,     // Gujarati
      /[\u0B00-\u0B7F]/,     // Oriya
      /[\u0B80-\u0BFF]/,     // Tamil
      /[\u0C00-\u0C7F]/,     // Telugu
      /[\u0C80-\u0CFF]/,     // Kannada
      /[\u0E00-\u0E7F]/,     // Thai
    ];

    for (const pattern of nonEnglishPatterns) {
      if (pattern.test(text)) {
        return false;
      }
    }

    // STEP 2: Check for common English words (EXPANDED list)
    const commonEnglishWords = [
      'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i',
      'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
      'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
      'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their',
      'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go',
      'me', 'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know',
      'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them',
      'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over',
      'think', 'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work',
      'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any', 'these',
      'give', 'day', 'most', 'us', 'is', 'was', 'are', 'been', 'has', 'had',
      'were', 'said', 'did', 'having', 'may', 'should', 'AI', 'tech', 'ChatGPT',
      'OpenAI', 'Google', 'Microsoft', 'Apple', 'Tesla', 'Twitter', 'Meta',
    ];

    const lowerText = text.toLowerCase();
    
    // Count how many common English words are present
    let englishWordCount = 0;
    for (const word of commonEnglishWords) {
      // Check if word appears as a standalone word (with word boundaries)
      const regex = new RegExp(`\\b${word}\\b`, 'i');
      if (regex.test(lowerText)) {
        englishWordCount++;
      }
    }

    // STEP 3: Calculate English word ratio
    const words = text.split(/\s+/).filter(w => w.length > 0);
    const totalWords = words.length;

    if (totalWords === 0) return false;

    // At least 30% of words should be common English words
    const englishRatio = englishWordCount / totalWords;

    // STEP 4: Also check for Latin alphabet (a-z, A-Z)
    const latinCharCount = (text.match(/[a-zA-Z]/g) || []).length;
    const totalCharsNoSpaces = text.replace(/\s/g, '').length;
    const latinRatio = totalCharsNoSpaces > 0 ? latinCharCount / totalCharsNoSpaces : 0;

    // Must have at least 60% Latin characters AND 30% English words
    const isEnglish = latinRatio >= 0.6 && (englishRatio >= 0.3 || englishWordCount >= 3);

    if (!isEnglish) {
      logger.debug(`❌ Not English - Latin: ${(latinRatio * 100).toFixed(1)}%, EnglishWords: ${englishWordCount}/${totalWords} (${(englishRatio * 100).toFixed(1)}%)`);
    }

    return isEnglish;
  }

  /**
   * Engage with tweets from followed accounts (check their recent tweets)
   */
  async engageWithFollowingTweets(): Promise<void> {
    logger.info(`💙 Checking tweets from people I follow...`);

    try {
      // Navigate to "Following" feed
      await this.page!.goto('https://x.com/home', { waitUntil: 'domcontentloaded' });
      await randomDelay(4000, 7000);

      // Scroll a bit to load tweets
      await this.page!.evaluate(() => {
        window.scrollBy(0, 800);
      });
      await randomDelay(3000, 5000);

      // Get recent tweets from following feed
      const tweets = await this.page!.evaluate(() => {
        const items: any[] = [];
        const tweetElements = document.querySelectorAll('article[data-testid="tweet"]');
        
        tweetElements.forEach((el: Element, index: number) => {
          if (index >= 10) return; // Only get first 10

          const textEl = el.querySelector('[data-testid="tweetText"]');
          const linkEl = el.querySelector('a[href*="/status/"]');
          
          if (textEl && linkEl) {
            const href = linkEl.getAttribute('href') || '';
            items.push({
              text: textEl.textContent || '',
              url: `https://x.com${href}`,
            });
          }
        });
        
        return items;
      });

      logger.info(`Found ${tweets.length} tweets from following feed`);

      if (tweets.length === 0) {
        logger.warn('No tweets found in following feed');
        return;
      }

      // Filter English-only tweets
      const englishTweets = tweets.filter((t: any) => this.isEnglishTweet(t.text));
      logger.info(`Filtered to ${englishTweets.length} English tweets`);

      if (englishTweets.length === 0) {
        logger.warn('No English tweets found');
        return;
      }

      // Like 4-5 random tweets
      const numLikes = Math.min(Math.floor(Math.random() * 2) + 4, englishTweets.length); // 4-5
      for (let i = 0; i < numLikes; i++) {
        await this.likeTweet(englishTweets[i].url);
        await randomDelay(8000, 15000); // 8-15 seconds between likes
      }

      // Reply to 1-2 random tweets with AI
      const numReplies = Math.min(Math.random() > 0.5 ? 2 : 1, englishTweets.length); // 1-2
      for (let i = 0; i < numReplies; i++) {
        const randomIdx = Math.floor(Math.random() * englishTweets.length);
        const tweet = englishTweets[randomIdx];
        
        try {
          logger.info(`📖 Reading tweet: "${tweet.text.substring(0, 80)}..."`);
          
          // Generate AI reply
          const aiReply = await this.contentGenerator.generateReplyToTweet(tweet.text, 'tech');
          logger.info(`Generated reply: "${aiReply}"`);
          
          await this.replyToTweet(tweet.url, aiReply);
          await randomDelay(12000, 20000); // 12-20 seconds after reply
        } catch (error) {
          logger.error('Failed to reply to following tweet', error);
        }
      }

      logger.info(`✅ Engaged with following tweets (${numLikes} likes, ${numReplies} replies)`);

    } catch (error) {
      logger.error('Error engaging with following tweets', error);
    }
  }

  /**
   * Search and engage with a keyword (like, comment, follow)
   * ENGLISH ONLY + More engagement (10 tweets per keyword)
   */
  async searchAndEngageWithKeyword(keyword: string): Promise<void> {
    logger.info(`🔍 Searching and engaging with keyword: "${keyword}"`);

    try {
      // Search for tweets about this keyword (get more tweets)
      const tweets = await this.searchTweets(keyword, 15); // Get 15 to filter down to 10 English
      
      if (tweets.length === 0) {
        logger.warn(`No tweets found for keyword: ${keyword}`);
        return;
      }

      logger.info(`Found ${tweets.length} tweets for "${keyword}"`);

      // Filter out own tweets
      const myUsername = config.twitter.username.toLowerCase();
      const otherTweets = tweets.filter(t => t.author.toLowerCase() !== myUsername);
      
      if (otherTweets.length === 0) {
        logger.warn(`All tweets are from own account, skipping engagement`);
        return;
      }

      // Filter English-only tweets
      const englishTweets = otherTweets.filter(t => this.isEnglishTweet(t.text));
      logger.info(`Found ${englishTweets.length} English tweets from other users`);

      if (englishTweets.length === 0) {
        logger.warn(`No English tweets found for "${keyword}"`);
        return;
      }

      // Take first 10 English tweets
      const tweetsToEngage = englishTweets.slice(0, 10);

      // Like all 10 tweets - SLOWER
      logger.info(`👍 Liking ${tweetsToEngage.length} tweets...`);
      for (let i = 0; i < tweetsToEngage.length; i++) {
        await this.likeTweet(tweetsToEngage[i].url);
        await randomDelay(8000, 15000); // 8-15 seconds between likes (more human-like)
      }

      // Reply to 2-3 tweets (random) - SLOWER, WITH AI
      const numReplies = Math.min(Math.floor(Math.random() * 2) + 2, tweetsToEngage.length); // 2-3
      logger.info(`💬 Replying to ${numReplies} tweets...`);
      
      // Track which tweets we've replied to (no duplicates)
      const repliedIndexes = new Set<number>();
      
      for (let i = 0; i < numReplies; i++) {
        // Find a tweet we haven't replied to yet
        let replyIdx;
        let attempts = 0;
        do {
          replyIdx = Math.floor(Math.random() * tweetsToEngage.length);
          attempts++;
          if (attempts > 20) break; // Safety: avoid infinite loop
        } while (repliedIndexes.has(replyIdx) && attempts < 20);
        
        if (repliedIndexes.has(replyIdx)) {
          logger.warn('Could not find unique tweet to reply to, skipping');
          continue;
        }
        
        repliedIndexes.add(replyIdx);
        const tweetToReply = tweetsToEngage[replyIdx];
        
        try {
          logger.info(`📖 Reading tweet content before replying...`);
          // Get the actual tweet content
          const tweetContent = await this.getTweetContent(tweetToReply.url);
          
          if (tweetContent && this.isEnglishTweet(tweetContent)) {
            logger.info(`Tweet says: "${tweetContent.substring(0, 100)}..."`);
            
            // Generate AI reply based on tweet content
            const aiReply = await this.contentGenerator.generateReplyToTweet(tweetContent, keyword);
            logger.info(`Generated contextual reply: "${aiReply}"`);
            
            await this.replyToTweet(tweetToReply.url, aiReply);
            await randomDelay(10000, 20000); // 10-20 seconds after reply
          } else {
            logger.warn('Tweet not in English or could not read, skipping reply');
          }
        } catch (error) {
          logger.error('Failed to reply to tweet', error);
        }
      }

      // Try to follow 1-2 verified accounts with low followers - SLOWER
      logger.info(`🔍 Looking for verified accounts with low followers to follow...`);
      let followCount = 0;
      const maxFollows = Math.random() > 0.5 ? 2 : 1; // 1-2 follows

      for (const tweet of tweetsToEngage) {
        if (followCount >= maxFollows) break;

        // Check if author is verified and has low followers
        const shouldFollow = await this.checkAndFollowUser(tweet.author);
        if (shouldFollow) {
          followCount++;
          await randomDelay(15000, 25000); // 15-25 seconds between follows
        }
      }

      logger.info(`✅ Engagement complete for keyword: ${keyword} (${tweetsToEngage.length} likes, ${numReplies} comments, ${followCount} follows)`);

    } catch (error) {
      logger.error(`Error engaging with keyword ${keyword}`, error);
    }
  }

  /**
   * Check if user is verified with low followers, then follow
   * STRICT FILTERS: Verified + <10k followers + NOT from India + English profile + TECH/AI bio
   */
  private async checkAndFollowUser(username: string): Promise<boolean> {
    if (!this.page) return false;

    try {
      // Navigate to user profile (with crash protection)
      const profileUrl = `https://x.com/${username}`;
      
      try {
        await this.page.goto(profileUrl, { 
          waitUntil: 'domcontentloaded', 
          timeout: 60000 
        });
      } catch (navError: any) {
        if (navError.message.includes('crashed')) {
          logger.error(`@${username} - ❌ Page crashed, skipping`);
          // Try to reload page to recover
          try {
            await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
          } catch (reloadError) {
            logger.error('Failed to recover from crash');
          }
          return false;
        }
        throw navError;
      }
      
      await randomDelay(5000, 8000); // Wait for profile to load

      // STEP 1: Check for verified badge (MULTIPLE SELECTORS)
      const verifiedSelectors = [
        '[data-testid="icon-verified"]',
        'svg[aria-label="Verified account"]',
        '[aria-label*="Verified"]',
      ];

      let isVerified = false;
      for (const selector of verifiedSelectors) {
        const badge = this.page.locator(selector).first();
        isVerified = await badge.isVisible().catch(() => false);
        if (isVerified) {
          logger.info(`@${username} - ✅ VERIFIED badge found (${selector})`);
          break;
        }
      }

      if (!isVerified) {
        logger.info(`@${username} - ❌ NOT VERIFIED - Skipping (no blue checkmark)`);
        return false;
      }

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

      // STEP 3: Check bio for English AND tech/AI keywords (MANDATORY)
      try {
        const bioElement = await this.page.locator('[data-testid="UserDescription"]').first().textContent().catch(() => null);
        
        if (!bioElement || bioElement.trim().length === 0) {
          logger.info(`@${username} - ❌ No bio - Skipping (need tech-related bio)`);
          return false;
        }
        
        // Check if English
        if (!this.isEnglishTweet(bioElement)) {
          logger.info(`@${username} - ❌ Bio not in English - Skipping`);
          return false;
        }
        
        // CRITICAL: Check for tech/AI keywords in bio
        const bioLower = bioElement.toLowerCase();
        const techKeywords = [
          'tech', 'technology', 'ai', 'artificial intelligence', 'machine learning',
          'ml', 'deep learning', 'llm', 'gpt', 'chatgpt', 'openai', 'claude',
          'gemini', 'developer', 'dev', 'engineer', 'engineering', 'software',
          'code', 'coding', 'programmer', 'programming', 'devops', 'cloud',
          'data science', 'data scientist', 'robotics', 'automation', 'blockchain',
          'web3', 'crypto', 'startup', 'founder', 'cto', 'ceo', 'tech lead',
          'senior developer', 'full stack', 'backend', 'frontend', 'mobile',
          'app developer', 'software developer', 'computer science', 'cs',
          'python', 'javascript', 'react', 'node', 'ai researcher', 'research',
          'innovation', 'digital', 'product', 'saas', 'api', 'security',
        ];
        
        const hasTechKeyword = techKeywords.some(keyword => bioLower.includes(keyword));
        
        if (!hasTechKeyword) {
          logger.info(`@${username} - ❌ Bio has NO tech/AI keywords - Skipping`);
          logger.debug(`Bio: "${bioElement.substring(0, 100)}..."`);
          return false;
        }
        
        logger.info(`@${username} - ✅ Bio has tech/AI keywords: "${bioElement.substring(0, 80)}..."`);
        
      } catch (e) {
        logger.info(`@${username} - ❌ Could not read bio - Skipping`);
        return false;
      }

      // STEP 4: Get follower count
      const followerSelectors = [
        'a[href$="/verified_followers"] span',
        'a[href$="/followers"] span',
        '[href*="/followers"] span',
      ];

      let followersText = null;
      for (const selector of followerSelectors) {
        followersText = await this.page.locator(selector).first().textContent().catch(() => null);
        if (followersText) break;
      }

      const followerCount = this.parseFollowerCount(followersText || '');

      if (followerCount === 0) {
        logger.info(`@${username} - Could not parse follower count, skipping`);
        return false;
      }

      if (followerCount >= 10000) {
        logger.info(`@${username} - Too many followers (${followerCount.toLocaleString()}), skipping`);
        return false;
      }

      // STEP 5: All checks passed!
      logger.info(`@${username} - ✅ ALL CHECKS PASSED: Verified + ${followerCount.toLocaleString()} followers + NOT India`);
      
      // STEP 6: Triple-check verified badge before following
      let verifiedFinal = false;
      for (const selector of verifiedSelectors) {
        const badge = this.page.locator(selector).first();
        verifiedFinal = await badge.isVisible().catch(() => false);
        if (verifiedFinal) break;
      }

      if (!verifiedFinal) {
        logger.warn(`@${username} - ❌ Verified badge disappeared on final check, skipping`);
        return false;
      }

      // STEP 7: Click follow button
      const followButtonSelectors = [
        '[data-testid="follow"]',
        '[data-testid*="follow"]',
        'button:has-text("Follow")',
      ];

      let followButton = null;
      for (const selector of followButtonSelectors) {
        followButton = this.page.locator(selector).first();
        const isVisible = await followButton.isVisible().catch(() => false);
        if (isVisible) {
          logger.info(`Found follow button with selector: ${selector}`);
          break;
        }
      }

      if (followButton && await followButton.isVisible().catch(() => false)) {
        await randomDelay(1500, 2500); // Pause before clicking
        await followButton.click();
        await randomDelay(4000, 6000); // Wait after following
        logger.info(`✅ Successfully followed @${username} (verified + ${followerCount} followers + NOT India)`);
        return true;
      } else {
        logger.info(`@${username} - Already following or follow button not found`);
        return false;
      }

    } catch (error) {
      logger.error(`Error checking/following user @${username}`, error);
      return false;
    }
  }

  /**
   * Parse follower count from text (e.g., "1.2K" → 1200, "500" → 500)
   */
  private parseFollowerCount(text: string): number {
    if (!text) return 0;

    text = text.trim().toUpperCase();
    
    // Remove commas
    text = text.replace(/,/g, '');

    // Parse K (thousands)
    if (text.includes('K')) {
      const num = parseFloat(text.replace('K', ''));
      return Math.floor(num * 1000);
    }

    // Parse M (millions)
    if (text.includes('M')) {
      const num = parseFloat(text.replace('M', ''));
      return Math.floor(num * 1000000);
    }

    // Regular number
    return parseInt(text) || 0;
  }

  /**
   * Close browser connection
   */
  async close(): Promise<void> {
    logger.info('Disconnecting from browser...');
    
    if (this.browser) {
      // Don't close Brave, just disconnect
      this.browser = null;
      this.context = null;
      this.page = null;
    }
    
    logger.info('Disconnected');
  }
}

export default TwitterService;
