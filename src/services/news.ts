import axios from 'axios';
import config from '../config';
import logger from '../utils/logger';
import fs from 'fs';

// RSS Parser - dynamic import to avoid TS issues
let Parser: any;
let parserAvailable = false;
try {
  Parser = require('rss-parser');
  parserAvailable = true;
  logger.info('✅ rss-parser loaded successfully');
} catch (e) {
  logger.error('❌ rss-parser not available - RSS feeds will be skipped');
  logger.error('Run: npm install rss-parser');
}

// AI/Robot focused RSS feeds (TESTED & WORKING - 11 feeds)
const AI_ROBOT_FEEDS = [
  { url: 'https://techcrunch.com/category/artificial-intelligence/feed/', name: 'TechCrunch AI' },
  { url: 'https://www.theverge.com/rss/index.xml', name: 'The Verge' },
  { url: 'https://venturebeat.com/category/ai/feed/', name: 'VentureBeat AI' },
  { url: 'https://www.wired.com/feed/rss', name: 'Wired' },
  { url: 'https://www.therobotreport.com/feed/', name: 'The Robot Report' },
  { url: 'https://spectrum.ieee.org/feeds/feed.rss', name: 'IEEE Spectrum' },
  { url: 'https://www.artificialintelligence-news.com/feed/', name: 'AI News' },
  { url: 'https://deepmind.google/blog/rss.xml', name: 'DeepMind Blog' },
  { url: 'https://blog.google/technology/ai/rss/', name: 'Google AI Blog' },
  { url: 'https://www.technologyreview.com/feed/', name: 'MIT Tech Review' },
  { url: 'https://www.theguardian.com/technology/artificialintelligenceai/rss', name: 'Guardian AI' },
];

export interface NewsItem {
  title: string;
  url: string;
  source: string;
  summary?: string;
  publishedAt?: Date;
  category: 'ai' | 'robotics' | 'general';
  trending?: boolean;
}

export class NewsService {
  private rssParser: any;
  private postedUrls: Set<string> = new Set();
  private aiKeywords: string[] = [
    'ai', 'artificial intelligence', 'machine learning', 'deep learning', 'neural network',
    'gpt', 'llm', 'large language model', 'chatgpt', 'claude', 'gemini', 'bard',
    'openai', 'anthropic', 'google ai', 'deepmind', 'meta ai',
    'computer vision', 'nlp', 'natural language processing',
    'automation', 'agent', 'autonomous'
  ];
  
  private roboticsKeywords: string[] = [
    'robot', 'robotics', 'humanoid', 'autonomous vehicle', 'self-driving',
    'drone', 'bot', 'mechatronics', 'boston dynamics', 'tesla bot', 'optimus',
    'exoskeleton', 'prosthetic', 'cyborg'
  ];

  constructor() {
    if (Parser && parserAvailable) {
      this.rssParser = new Parser({
        timeout: 15000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });
      logger.info('✅ RSS parser initialized');
    } else {
      logger.warn('⚠️ RSS parser not available - will skip RSS feeds');
      logger.warn('To fix: Run "npm install" in project directory');
    }
    this.loadPostedUrls();
  }

  private loadPostedUrls(): void {
    try {
      if (fs.existsSync(config.paths.postedTweets)) {
        const data = JSON.parse(fs.readFileSync(config.paths.postedTweets, 'utf-8'));
        this.postedUrls = new Set(data.urls || []);
        logger.info(`Loaded ${this.postedUrls.size} previously posted URLs`);
      }
    } catch (error) {
      logger.warn('Failed to load posted URLs', error);
    }
  }

  async markAsPosted(url: string): Promise<void> {
    this.postedUrls.add(url);
    try {
      const data = { 
        urls: Array.from(this.postedUrls), 
        updatedAt: new Date().toISOString() 
      };
      fs.writeFileSync(config.paths.postedTweets, JSON.stringify(data, null, 2));
    } catch (error) {
      logger.error('Failed to save posted URL', error);
    }
  }

  isAlreadyPosted(url: string): boolean {
    return this.postedUrls.has(url);
  }

  /**
   * Categorize news item
   */
  categorizeNews(title: string, summary: string = ''): 'ai' | 'robotics' | 'general' {
    const text = `${title} ${summary}`.toLowerCase();
    
    if (this.roboticsKeywords.some(kw => text.includes(kw))) {
      return 'robotics';
    }
    if (this.aiKeywords.some(kw => text.includes(kw))) {
      return 'ai';
    }
    return 'general';
  }

  /**
   * Get AI & Robotics news from RSS feeds
   */
  async getRSSNews(): Promise<NewsItem[]> {
    if (!this.rssParser || !parserAvailable) {
      logger.error('❌ RSS parser not available - cannot fetch RSS feeds');
      logger.error('Fix: Run "npm install" to install dependencies');
      return [];
    }

    const allNews: NewsItem[] = [];
    let successCount = 0;
    let failCount = 0;

    for (const feed of AI_ROBOT_FEEDS) {
      try {
        logger.info(`📡 Fetching RSS: ${feed.name}...`);
        const parsed = await this.rssParser.parseURL(feed.url);
        
        if (!parsed || !parsed.items || parsed.items.length === 0) {
          logger.warn(`⚠️ ${feed.name}: No items found`);
          failCount++;
          continue;
        }
        
        const items = parsed.items.slice(0, 3).map((item: any) => {
          const title = item.title || '';
          const summary = item.contentSnippet?.substring(0, 300) || '';
          const category = this.categorizeNews(title, summary);
          
          return {
            title: title,
            url: item.link || '',
            source: feed.name,
            summary: summary,
            publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
            category: category,
          };
        }).filter((item: NewsItem) => item.category !== 'general'); // Only AI/Robotics

        allNews.push(...items);
        successCount++;
        logger.info(`✅ ${feed.name}: Found ${items.length} AI/Robotics items`);
        await new Promise(r => setTimeout(r, 1500)); // Rate limiting
      } catch (error) {
        failCount++;
        logger.error(`❌ Failed to fetch RSS from ${feed.name}`, error);
      }
    }

    logger.info(`📊 RSS Summary: ${successCount} feeds succeeded, ${failCount} failed, ${allNews.length} total items`);
    
    if (allNews.length === 0) {
      logger.warn('⚠️ No RSS items found from any feed - check internet connection or feed URLs');
    }

    return allNews;
  }

  /**
   * Get trending tech topics from web search
   */
  async getTrendingTopics(): Promise<string[]> {
    try {
      logger.info('Searching for trending AI topics...');
      
      // Search for latest AI trends
      const queries = [
        'trending AI artificial intelligence news today',
        'latest breakthrough AI 2025',
        'viral AI robot technology',
      ];
      
      // For now, return static trending topics
      // In production, this would use web_search tool
      return [
        'Gemini Pro',
        'Claude ',
        'GPT-5 rumors',
        'Tesla Optimus',
        'Figure AI',
        'Humanoid robots',
      ];
    } catch (error) {
      logger.error('Failed to get trending topics', error);
      return [];
    }
  }

  /**
   * Get GitHub trending AI/ML repos
   */
  async getGitHubTrendingAI(): Promise<NewsItem[]> {
    try {
      logger.info('Fetching GitHub trending AI repos...');
      
      let cheerio: any;
      try {
        cheerio = require('cheerio');
      } catch (e) {
        logger.warn('cheerio not available');
        return [];
      }
      
      const response = await axios.get('https://github.com/trending?l=python', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'text/html',
        },
        timeout: 10000,
      });

      const $ = cheerio.load(response.data);
      const repos: NewsItem[] = [];

      $('article.Box-row').slice(0, 5).each((i: number, elem: any) => {
        const linkElem = $(elem).find('h2 a');
        const repoName = linkElem.text().trim().replace(/\s+/g, '');
        const url = 'https://github.com' + linkElem.attr('href');
        const description = $(elem).find('p').text().trim();
        
        // Filter for AI/ML repos
        const isAI = this.categorizeNews(repoName, description) !== 'general';

        if (repoName && url && isAI) {
          repos.push({
            title: `🔥 AI Trending: ${repoName}`,
            url: url,
            source: 'GitHub AI',
            summary: description,
            publishedAt: new Date(),
            category: 'ai',
          });
        }
      });

      return repos;
    } catch (error) {
      logger.error('GitHub AI trending fetch failed', error);
      return [];
    }
  }

  /**
   * Get all AI/Robotics news (RSS ONLY - NO GitHub)
   */
  async getAllNews(): Promise<NewsItem[]> {
    logger.info('Fetching AI & Robotics news from RSS feeds...');

    // ONLY RSS feeds - NO GitHub
    const rssNews = await this.getRSSNews();

    // Filter out already posted
    const newNews = rssNews.filter(item => !this.isAlreadyPosted(item.url));

    logger.info(`Found ${rssNews.length} RSS items, ${newNews.length} are new`);
    
    // Sort by date, newest first
    return newNews.sort((a, b) => 
      (b.publishedAt?.getTime() || 0) - (a.publishedAt?.getTime() || 0)
    );
  }

  /**
   * Shuffle array (Fisher-Yates algorithm)
   */
  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * Get the best news item to tweet (randomly selected from RSS only - NO GitHub)
   */
  async getNextTweetItem(): Promise<NewsItem | null> {
    const news = await this.getAllNews();
    
    if (news.length === 0) return null;
    
    // Filter out GitHub repos - only RSS news
    const rssNews = news.filter(n => !n.source.includes('GitHub'));
    
    if (rssNews.length === 0) {
      logger.warn('No RSS news available, skipping this cycle');
      return null;
    }
    
    // Shuffle to get random selection
    const shuffledNews = this.shuffleArray(rssNews);
    
    const selected = shuffledNews[0];
    logger.info(`Selected RSS news: ${selected.source} - ${selected.title.substring(0, 50)}`);
    
    return selected;
  }
}

export default NewsService;
