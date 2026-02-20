import cron from 'node-cron';
import { TwitterService } from './twitter';
import { NewsService } from './news';
import { ContentGenerator } from './content-generator';
import { ArticleGenerator } from './article-generator';
import config from '../config';
import logger from '../utils/logger';

export class BotScheduler {
  private twitter: TwitterService;
  private news: NewsService;
  private generator: ContentGenerator;
  private articleGenerator: ArticleGenerator;
  private isRunning: boolean = false;
  private tweetCount: number = 0;
  private lastReset: Date = new Date();
  private mode: 'standard' | 'article' | 'engagement' = 'standard';

  constructor() {
    this.twitter = new TwitterService();
    this.news = new NewsService();
    this.generator = new ContentGenerator();
    this.articleGenerator = new ArticleGenerator();
  }

  /**
   * Initialize and start the bot
   */
  async start(): Promise<void> {
    logger.info('=== Starting Twitter Tech Bot Scheduler ===');
    logger.info('Mode: AI/Robotics Focus + Trend Engagement + Article Generation');
    logger.info('Timezone: America/Toronto (Your Local Time)');
    
    // Connect to Brave
    await this.twitter.init();
    
    // Schedule different activities
    this.scheduleActivities();

    // Run initial cycle
    await this.runBotCycle();

    logger.info('Bot scheduler started successfully');
  }

  /**
   * Test function - run a full cycle with engagement
   */
  async test(): Promise<void> {
    logger.info('=== RUNNING TEST CYCLE ===');
    logger.info('This will:');
    logger.info('  1. Post 1 tweet (RSS news or keyword-based)');
    logger.info('  2. Engage with tweets (like, comment)');
    logger.info('  3. Possibly follow 1-2 verified accounts');
    logger.info('');
    
    await this.twitter.init();
    
    // Run main bot cycle (tweet)
    await this.runBotCycle();
    
    // Add delay before engagement (human-like)
    logger.info('');
    logger.info('💬 Waiting 5 seconds before engagement...');
    await this.sleep(5000);
    
    // Run engagement cycle
    logger.info('💬 Starting engagement (like, comment, follow)...');
    await this.casualEngagement();
    
    logger.info('');
    logger.info('=== TEST COMPLETE ===');
  }

  /**
   * Schedule all bot activities - NATURAL HUMAN-LIKE TIMING
   */
  private scheduleActivities(): void {
    logger.info('🕐 Setting up NATURAL scheduling (human-like behavior)...');
    
    // === MORNING ROUTINE (8:00-9:30 AM) ===
    // First tweet: 8:00-8:15 AM (with random delay)
    cron.schedule('0 8 * * *', async () => {
      const randomDelay = Math.floor(Math.random() * 15); // 0-15 min delay
      logger.info(`☀️ Morning routine starting (delay: ${randomDelay} min)...`);
      await this.sleep(randomDelay * 60 * 1000);
      
      this.mode = 'standard';
      await this.runBotCycle();
      
      // Random engagement after tweet
      await this.sleep(this.randomDelay(3, 8)); // 3-8 min
      await this.casualEngagement();
    }, {
      scheduled: true,
      timezone: 'America/Toronto',
    });

    // Second morning tweet: 8:30-9:00 AM
    cron.schedule('30 8 * * *', async () => {
      const randomDelay = Math.floor(Math.random() * 30); // 0-30 min delay
      logger.info(`☀️ Second morning tweet (delay: ${randomDelay} min)...`);
      await this.sleep(randomDelay * 60 * 1000);
      
      this.mode = 'standard';
      await this.runBotCycle();
      
      // Casual browsing after tweet
      await this.sleep(this.randomDelay(5, 12));
      await this.casualEngagement();
    }, {
      scheduled: true,
      timezone: 'America/Toronto',
    });

    // === MORNING ARTICLE (10:00-10:30 AM) ===
    cron.schedule('50 9 * * *', async () => {
      const randomDelay = Math.floor(Math.random() * 30); // 0-30 min delay
      logger.info(`📝 Morning article time (delay: ${randomDelay} min)...`);
      await this.sleep(randomDelay * 60 * 1000);
      
      this.mode = 'article';
      await this.runArticleCycle();
    }, {
      scheduled: true,
      timezone: 'America/Toronto',
    });

    // === MID-DAY ACTIVITY (14:00-15:00) ===
    cron.schedule('0 14 * * *', async () => {
      const randomDelay = Math.floor(Math.random() * 60); // 0-60 min delay
      logger.info(`☀️ Afternoon tweet (delay: ${randomDelay} min)...`);
      await this.sleep(randomDelay * 60 * 1000);
      
      this.mode = 'standard';
      await this.runBotCycle();
      
      // Browse after posting
      await this.sleep(this.randomDelay(4, 10));
      await this.casualEngagement();
    }, {
      scheduled: true,
      timezone: 'America/Toronto',
    });

    // === EVENING ACTIVITY (19:00-20:00) ===
    cron.schedule('0 19 * * *', async () => {
      const randomDelay = Math.floor(Math.random() * 60); // 0-60 min delay
      logger.info(`🌙 Evening tweet (delay: ${randomDelay} min)...`);
      await this.sleep(randomDelay * 60 * 1000);
      
      this.mode = 'standard';
      await this.runBotCycle();
      
      // Evening engagement
      await this.sleep(this.randomDelay(5, 15));
      await this.casualEngagement();
    }, {
      scheduled: true,
      timezone: 'America/Toronto',
    });

    // === RANDOM CASUAL ENGAGEMENT (throughout the day) ===
    // 11:00, 13:00, 16:00, 21:00 - just browse/like/comment (no tweet)
    const casualTimes = ['0 11 * * *', '0 13 * * *', '0 16 * * *', '0 21 * * *'];
    
    casualTimes.forEach(time => {
      cron.schedule(time, async () => {
        const randomDelay = Math.floor(Math.random() * 45); // 0-45 min delay
        logger.info(`💬 Casual engagement (delay: ${randomDelay} min)...`);
        await this.sleep(randomDelay * 60 * 1000);
        
        await this.casualEngagement();
      }, {
        scheduled: true,
        timezone: 'America/Toronto',
      });
    });

    logger.info('✅ Natural scheduling enabled:');
    logger.info('   ☀️  Morning tweets: 8:00-9:00 AM (2 tweets)');
    logger.info('   📝 Article: 10:00 AM (once daily)');
    logger.info('   ☀️  Afternoon tweet: 14:00-15:00');
    logger.info('   🌙 Evening tweet: 19:00-20:00');
    logger.info('   💬 Casual engagement: 11:00, 13:00, 16:00, 21:00');
    logger.info('   ⏱️  Random delays: 0-60 minutes per activity');
  }

  /**
   * Helper: Random delay in milliseconds
   */
  private randomDelay(minMinutes: number, maxMinutes: number): number {
    const min = minMinutes * 60 * 1000;
    const max = maxMinutes * 60 * 1000;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Helper: Sleep for X milliseconds
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Casual engagement - just browse, like, maybe comment (no tweet)
   * 80% following feed, 20% keyword search
   */
  private async casualEngagement(): Promise<void> {
    if (this.isRunning) {
      logger.info('Bot busy, skipping casual engagement');
      return;
    }

    logger.info('');
    logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    logger.info('💬 STARTING ENGAGEMENT CYCLE');
    logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    logger.info('Actions: Like tweets, reply with AI comments, follow verified accounts');
    logger.info('');

    try {
      // 80% chance: Engage with following feed (prioritize followed accounts)
      // 20% chance: Keyword search
      const useFollowingFeed = Math.random() > 0.2; // 80% chance

      if (useFollowingFeed) {
        logger.info('💙 Strategy: Engage with tweets from people I follow...');
        try {
          await this.twitter.engageWithFollowingTweets();
        } catch (error) {
          logger.error('Failed to engage with following tweets', error);
        }
      } else {
        // Tech keywords to search for (UPDATED LIST)
        const keywords = [
          'OpenAI',
          'Gemini',
          'Claude',
          'ChatGPT',
          'DeepSeek',
          'Kimi AI',
          'Kimi 2.5',
          'Google AI',
          'Google DeepMind',
          'LLM',
          'android',
          'OpenClaw',
          'Moldbook',
        ];

        // Pick 1-2 random keywords
        const numKeywords = Math.random() > 0.5 ? 2 : 1;
        const selectedKeywords: string[] = [];
        
        for (let i = 0; i < numKeywords; i++) {
          const randomIdx = Math.floor(Math.random() * keywords.length);
          selectedKeywords.push(keywords[randomIdx]);
        }

        for (const keyword of selectedKeywords) {
          logger.info(`💬 Casually engaging with: "${keyword}"`);
          
          try {
            // Just engagement (like, comment, follow), no tweet
            await this.twitter.searchAndEngageWithKeyword(keyword);
            
            // Random break between keywords
            if (selectedKeywords.length > 1) {
              await this.sleep(this.randomDelay(2, 5)); // 2-5 min
            }
          } catch (error) {
            logger.error(`Casual engagement failed for "${keyword}"`, error);
          }
        }
      }

      logger.info('');
      logger.info('✅ Engagement cycle complete');
      logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    } catch (error) {
      logger.error('Error in casual engagement', error);
      logger.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    }
  }

  /**
   * Run standard bot cycle (AI/Robotics news tweet)
   */
  private async runBotCycle(): Promise<void> {
    if (this.isRunning) {
      logger.warn('Bot cycle already running, skipping');
      return;
    }

    this.resetDailyCountIfNeeded();

    if (this.tweetCount >= config.bot.maxTweetsPerDay) {
      logger.info(`Daily tweet limit (${config.bot.maxTweetsPerDay}) reached, skipping`);
      return;
    }

    this.isRunning = true;
    logger.info(`=== Bot Cycle Started (Tweet ${this.tweetCount + 1}/${config.bot.maxTweetsPerDay}) ===`);

    try {
      // Get next AI/Robotics news item
      logger.info('Fetching news item...');
      const newsItem = await this.news.getNextTweetItem();
      
      if (!newsItem) {
        logger.warn('⚠️ No new AI/Robotics items found - RSS feeds might be empty or all items already posted');
        logger.info('🔄 Switching to KEYWORD-BASED mode...');
        
        // No RSS news? Search for tech keywords and engage
        const success = await this.tweetAboutKeyword();
        
        if (!success) {
          logger.warn('❌ Failed to generate keyword-based tweet');
        }
        
        this.isRunning = false;
        return;
      }
      
      logger.info(`✅ Selected: [${newsItem.source}] ${newsItem.title.substring(0, 60)}...`);

      logger.info(`Selected ${newsItem.category} news: ${newsItem.title}`);

      // Generate tweet content with AI (NO TEMPLATES - will throw error if AI fails)
      let tweet;
      try {
        tweet = await this.generator.generateTweet(newsItem);
      } catch (error) {
        logger.error('❌ AI tweet generation failed - Skipping this tweet (no template fallback)', error);
        this.isRunning = false;
        return;
      }

      // Post tweet
      const success = await this.twitter.tweet(tweet.text);

      if (success) {
        await this.news.markAsPosted(newsItem.url);
        this.tweetCount++;
        logger.info(`✅ Tweet posted successfully! (${this.tweetCount}/${config.bot.maxTweetsPerDay})`);
      } else {
        logger.error('❌ Failed to post tweet');
      }

    } catch (error) {
      logger.error('Error in bot cycle', error);
    } finally {
      this.isRunning = false;
      logger.info('=== Bot Cycle Completed ===');
    }
  }

  /**
   * Run engagement cycle (like, reply, retweet based on keywords)
   */
  private async runEngagementCycle(): Promise<void> {
    if (this.isRunning) {
      logger.warn('Bot cycle already running, skipping engagement');
      return;
    }

    this.isRunning = true;
    logger.info('=== Keyword Engagement Cycle Started ===');

    try {
      // Tech keywords to search for (UPDATED LIST)
      const keywords = [
        'OpenAI',
        'Gemini',
        'Claude',
        'ChatGPT',
        'DeepSeek',
        'Kimi AI',
        'Kimi 2.5',
        'Google AI',
        'Google DeepMind',
        'LLM',
        'android',
        'OpenClaw',
        'Moldbook',
      ];

      // Pick 2-3 random keywords
      const numKeywords = Math.floor(Math.random() * 2) + 2; // 2-3
      const selectedKeywords: string[] = [];
      
      for (let i = 0; i < numKeywords; i++) {
        const randomIdx = Math.floor(Math.random() * keywords.length);
        if (!selectedKeywords.includes(keywords[randomIdx])) {
          selectedKeywords.push(keywords[randomIdx]);
        }
      }

      logger.info(`Selected ${selectedKeywords.length} keywords to engage with`);

      // Engage with each keyword
      for (const keyword of selectedKeywords) {
        logger.info(`Engaging with keyword: "${keyword}"`);
        
        try {
          await this.twitter.searchAndEngageWithKeyword(keyword);
          logger.info(`✅ Engagement complete for: "${keyword}"`);
          
          // Wait between engagements
          await this.sleep(this.randomDelay(3, 6)); // 3-6 minutes
        } catch (error) {
          logger.error(`Failed to engage with "${keyword}"`, error);
        }
      }

    } catch (error) {
      logger.error('Error in engagement cycle', error);
    } finally {
      this.isRunning = false;
      logger.info('=== Engagement Cycle Completed ===');
    }
  }

  /**
   * Run article generation cycle (long-form content)
   */
  private async runArticleCycle(): Promise<void> {
    if (this.isRunning) {
      logger.warn('Bot cycle already running, skipping article');
      return;
    }

    this.isRunning = true;
    logger.info('=== Article Generation Cycle Started ===');

    try {
      // Get a significant AI/Robotics news
      const newsItem = await this.news.getNextTweetItem();
      
      if (!newsItem) {
        logger.info('No news items for article');
        this.isRunning = false;
        return;
      }

      logger.info(`Generating article for: ${newsItem.title}`);

      // Generate comprehensive article
      const article = this.articleGenerator.generateArticle(newsItem);
      
      // Save article to file (Markdown)
      this.articleGenerator.saveArticle(article);
      
      // Save article as HTML for website
      const htmlPath = this.articleGenerator.saveArticleHTML(article);
      logger.info(`📄 Article also saved as HTML: ${htmlPath}`);
      
      // Format as thread
      const threadTweets = this.articleGenerator.formatAsThread(article);
      
      logger.info(`Generated article with ${threadTweets.length} tweets in thread`);

      // Post full thread using tweetThread method
      if (threadTweets.length > 0) {
        logger.info(`📝 Posting full article thread (${threadTweets.length} tweets)...`);
        
        const success = await this.twitter.tweetThread(threadTweets);
        
        if (success) {
          logger.info(`✅ Article thread posted successfully! (${threadTweets.length} tweets)`);
          this.tweetCount++;
          
          // Mark as posted
          await this.news.markAsPosted(newsItem.url);
        } else {
          logger.error('❌ Failed to post article thread');
        }
      } else {
        logger.warn('No tweets generated for thread');
      }

    } catch (error) {
      logger.error('Error in article cycle', error);
    } finally {
      this.isRunning = false;
      logger.info('=== Article Cycle Completed ===');
    }
  }

  /**
   * Tweet about a tech keyword (when no RSS news available)
   * IMPORTANT: Don't base tweet on random tweet - generate general insight/commentary
   */
  private async tweetAboutKeyword(): Promise<boolean> {
    try {
      // Tech keywords to search for (UPDATED LIST)
      const keywords = [
        'OpenAI',
        'Gemini',
        'Claude',
        'ChatGPT',
        'DeepSeek',
        'Kimi AI',
        'Kimi 2.5',
        'Google AI',
        'Google DeepMind',
        'LLM',
        'android',
        'OpenClaw',
        'Moldbook',
      ];

      // Pick a random keyword
      const selectedKeyword = keywords[Math.floor(Math.random() * keywords.length)];
      logger.info(`✅ Selected keyword: "${selectedKeyword}"`);

      // Generate AI-powered tweet about this keyword WITHOUT context
      // This ensures we create general commentary/insight, not based on a specific tweet
      logger.info(`🤖 Generating general AI commentary about "${selectedKeyword}"...`);
      logger.info('📝 Creating original insight/analysis (NOT based on any specific tweet)');
      
      let tweet;
      try {
        // Generate tweet without context - pure original commentary
        tweet = await this.generator.generateTrendTweetWithContext(selectedKeyword, '');
      } catch (error) {
        logger.error('❌ AI keyword tweet generation failed - Skipping (no template fallback)', error);
        return false;
      }

      // Post the tweet
      logger.info('📤 Posting original commentary tweet...');
      const success = await this.twitter.tweet(tweet.text);

      if (success) {
        this.tweetCount++;
        logger.info(`✅ Original commentary tweet posted successfully! (${this.tweetCount}/${config.bot.maxTweetsPerDay})`);
        logger.info(`📊 Tweet content: "${tweet.text.substring(0, 100)}..."`);
        
        // Engage with tweets about this keyword AFTER posting
        logger.info('💬 Engaging with related tweets (like, comment, follow)...');
        try {
          await this.twitter.searchAndEngageWithKeyword(selectedKeyword);
          logger.info('✅ Engagement complete');
        } catch (engageError) {
          logger.warn('⚠️ Engagement failed, but tweet was posted', engageError);
        }
        
        return true;
      } else {
        logger.error('❌ Failed to post keyword tweet');
        return false;
      }

    } catch (error) {
      logger.error('Error generating keyword-based tweet', error);
      return false;
    }
  }

  /**
   * Reset daily count at midnight
   */
  private resetDailyCountIfNeeded(): void {
    const now = new Date();
    const isNewDay = now.getDate() !== this.lastReset.getDate() ||
                     now.getMonth() !== this.lastReset.getMonth() ||
                     now.getFullYear() !== this.lastReset.getFullYear();

    if (isNewDay) {
      this.tweetCount = 0;
      this.lastReset = now;
      logger.info('Daily tweet count reset');
    }
  }

  /**
   * Stop the bot
   */
  stop(): void {
    logger.info('Stopping bot scheduler...');
    this.isRunning = false;
  }
}

export default BotScheduler;
