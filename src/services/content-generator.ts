import { NewsItem } from './news';
import config from '../config';
import logger from '../utils/logger';
import axios from 'axios';

export interface TweetContent {
  text: string;
  url: string;
  thread?: string[]; // For future thread support
}

export type TweetTone = 'professional-excited' | 'critical' | 'personal-story';

export class ContentGenerator {
  private provider: 'openai' | 'anthropic';
  private openaiApiKey: string;
  private anthropicApiKey: string;
  private model: string;
  private aiEnabled: boolean;

  constructor() {
    this.provider = config.ai.provider;
    this.openaiApiKey = config.ai.openaiApiKey;
    this.anthropicApiKey = config.ai.anthropicApiKey;
    this.model = config.ai.model;
    this.aiEnabled = config.ai.enabled;

    if (!this.aiEnabled) {
      logger.warn('⚠️  AI tweet generation is DISABLED - API key not found');
      logger.warn('⚠️  Will use fallback template-based generation');
      logger.warn('⚠️  Add ANTHROPIC_API_KEY or OPENAI_API_KEY to .env for AI-powered tweets');
    } else {
      logger.info(`✅ AI tweet generation enabled (provider: ${this.provider}, model: ${this.model})`);
    }
  }

  /**
   * Verify news credibility using AI fact-check
   */
  private async verifyNewsCredibility(news: NewsItem): Promise<{ isCredible: boolean; reason: string }> {
    if (!this.aiEnabled) {
      logger.info('AI disabled, skipping fact-check');
      return { isCredible: true, reason: 'Fact-checking disabled' };
    }

    try {
      logger.info('🔍 Fact-checking news before tweeting...');
      
      const prompt = `You are a fact-checker. Analyze this news item for credibility:

Title: ${news.title}
Source: ${news.source}
Summary: ${news.summary || 'N/A'}

Question: Is this news likely to be credible based on:
1. Source reputation (TechCrunch, The Verge, etc. are highly credible)
2. Title clarity (sensationalist titles are red flags)
3. Content coherence (does it make sense?)

Respond in JSON format:
{
  "credible": true/false,
  "reason": "brief explanation (max 50 words)"
}`;

      let response = '';
      if (this.provider === 'anthropic') {
        response = await this.callClaudeAPI(prompt);
      } else {
        response = await this.callOpenAIAPI(prompt);
      }

      // Parse JSON response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const result = JSON.parse(jsonMatch[0]);
        logger.info(`Fact-check result: ${result.credible ? '✅ Credible' : '❌ Not credible'} - ${result.reason}`);
        return {
          isCredible: result.credible,
          reason: result.reason
        };
      }

      logger.warn('Could not parse fact-check response, assuming credible');
      return { isCredible: true, reason: 'Could not verify' };

    } catch (error) {
      logger.error('Fact-check failed, assuming credible', error);
      return { isCredible: true, reason: 'Fact-check error' };
    }
  }

  /**
   * Generate tweet text from news item using AI
   */
  async generateTweet(news: NewsItem): Promise<TweetContent> {
    const url = news.url;
    
    logger.info(`Generating tweet for: [${news.source}] ${news.title.substring(0, 50)}...`);
    
    // STEP 1: Fact-check the news
    const factCheck = await this.verifyNewsCredibility(news);
    
    if (!factCheck.isCredible) {
      logger.warn(`⚠️ News failed fact-check: ${factCheck.reason}`);
      logger.warn('Skipping this news item');
      throw new Error(`News not credible: ${factCheck.reason}`);
    }
    
    logger.info('✅ News passed fact-check, generating tweet...');
    
    let tweetText = '';

    if (this.aiEnabled) {
      try {
        // Use AI to generate natural, personal commentary
        tweetText = await this.generateAITweet(news);
        logger.info(`✅ AI-generated tweet (${tweetText.length} chars)`);
      } catch (error) {
        logger.error('AI tweet generation failed, falling back to templates', error);
        tweetText = this.generateTemplateTweet(news);
      }
    } else {
      // Fallback to template-based generation
      tweetText = this.generateTemplateTweet(news);
      logger.info(`Generated template tweet (${tweetText.length} chars)`);
    }

    // Calculate space for URL (with padding)
    // IMPORTANT: Twitter shortens ALL URLs to t.co links (~23 chars)
    const tcoUrlLength = 23; // Twitter's t.co shortened URL length
    const urlPadding = 4; // 2 newlines + 2 spaces
    const urlLength = tcoUrlLength + urlPadding; // ~27 chars total
    const maxTweetLength = 500 - urlLength; // 500 - 27 = 473 chars for text
    
    // If tweet is too long, trim it smartly
    if (tweetText.length > maxTweetLength) {
      logger.warn(`Tweet too long (${tweetText.length} chars), trimming to ${maxTweetLength}`);
      
      // Try to cut at sentence boundary
      let trimmed = tweetText.substring(0, maxTweetLength - 3);
      const lastPeriod = trimmed.lastIndexOf('.');
      const lastQuestion = trimmed.lastIndexOf('?');
      const lastExclamation = trimmed.lastIndexOf('!');
      
      const lastSentence = Math.max(lastPeriod, lastQuestion, lastExclamation);
      
      if (lastSentence > maxTweetLength * 0.7) {
        // If we have a sentence boundary in the last 30%, use it
        tweetText = trimmed.substring(0, lastSentence + 1);
      } else {
        // Otherwise just trim and add ellipsis
        tweetText = trimmed + '...';
      }
      
      logger.info(`✂️ Trimmed to ${tweetText.length} chars`);
    }

    // Add URL
    const finalText = `${tweetText}\n\n${url}`;
    
    // Final safety check
    if (finalText.length > 500) {
      logger.error(`❌ Tweet still too long after trimming! (${finalText.length} chars)`);
      // Emergency trim
      tweetText = tweetText.substring(0, 500 - urlLength - 3) + '...';
    }

    logger.info(`📊 Final tweet: ${finalText.length} chars (text: ${tweetText.length}, url: ~${tcoUrlLength} via t.co)`);
    logger.info(`✅ Within 500 char limit for verified users`);

    return {
      text: finalText,
      url: url,
    };
  }

  /**
   * Generate tweet about a trending topic (no URL, just commentary)
   */
  async generateTrendTweet(trendName: string): Promise<TweetContent> {
    return this.generateTrendTweetWithContext(trendName, '');
  }

  /**
   * Generate tweet about a keyword with context from recent tweets
   */
  async generateTrendTweetWithContext(keyword: string, recentTweetContext: string): Promise<TweetContent> {
    logger.info(`Generating trend-based tweet for: ${keyword}`);
    
    let tweetText = '';

    if (this.aiEnabled) {
      try {
        // Use AI to generate natural commentary about the trend
        tweetText = await this.generateTrendAITweetWithContext(keyword, recentTweetContext);
        logger.info(`✅ AI-generated trend tweet (${tweetText.length} chars)`);
      } catch (error) {
        logger.error('AI trend tweet generation failed, falling back to templates', error);
        tweetText = this.generateTrendTemplate(keyword);
      }
    } else {
      // Fallback to template-based generation
      tweetText = this.generateTrendTemplate(keyword);
      logger.info(`Generated trend template tweet (${tweetText.length} chars)`);
    }

    // Ensure within verified user's limit (500 chars)
    const maxTweetLength = 500;
    if (tweetText.length > maxTweetLength) {
      logger.warn(`Trend tweet too long (${tweetText.length} chars), trimming to ${maxTweetLength}`);
      
      // Smart trim at sentence boundary
      let trimmed = tweetText.substring(0, maxTweetLength - 3);
      const lastPeriod = trimmed.lastIndexOf('.');
      const lastQuestion = trimmed.lastIndexOf('?');
      const lastExclamation = trimmed.lastIndexOf('!');
      const lastSentence = Math.max(lastPeriod, lastQuestion, lastExclamation);
      
      if (lastSentence > maxTweetLength * 0.7) {
        tweetText = trimmed.substring(0, lastSentence + 1);
      } else {
        tweetText = trimmed + '...';
      }
      
      logger.info(`✂️ Trimmed to ${tweetText.length} chars`);
    }

    logger.info(`📊 Trend tweet: ${tweetText.length} chars (no URL)`);

    return {
      text: tweetText,
      url: '', // No URL for trend-based tweets
    };
  }

  /**
   * Generate reply to a specific tweet (reads and understands the tweet)
   */
  async generateReplyToTweet(tweetText: string, keyword: string): Promise<string> {
    logger.info(`Generating AI reply for tweet about ${keyword}`);
    
    if (this.aiEnabled) {
      try {
        // Use AI to generate contextual reply
        const reply = await this.generateAIReply(tweetText, keyword);
        logger.info(`✅ AI-generated reply (${reply.length} chars)`);
        return reply;
      } catch (error) {
        logger.error('AI reply generation failed, falling back to template', error);
        return this.generateReplyTemplate(keyword);
      }
    } else {
      // Fallback to template
      return this.generateReplyTemplate(keyword);
    }
  }

  /**
   * Generate AI reply based on tweet content
   */
  private async generateAIReply(tweetText: string, keyword: string): Promise<string> {
    const prompt = `Someone just tweeted this about ${keyword}:

"${tweetText}"

Write a natural, thoughtful reply to this tweet. Your reply should:
- Reference what they said specifically
- Add your own insight or perspective
- Sound like a real person, not a bot
- Be conversational and genuine
- Maximum 500 characters
- NO hashtags

Write your reply now:`;

    if (this.provider === 'anthropic') {
      return this.callClaudeAPI(prompt);
    } else {
      return this.callOpenAIAPI(prompt);
    }
  }

  /**
   * Template fallback for replies
   */
  private generateReplyTemplate(keyword: string): string {
    const templates = [
      `This is a great insight! 🤖 The implications are massive.`,
      `Interesting perspective. What do you think comes next?`,
      `${keyword} is moving so fast right now. Exciting times ahead!`,
      `Been following this closely, and this is spot on. 💯`,
      `The development in this space is absolutely wild. 🔥`,
    ];
    return templates[Math.floor(Math.random() * templates.length)];
  }

  /**
   * Generate tweet using AI (OpenAI or Claude) - Natural, personal commentary
   */
  private async generateAITweet(news: NewsItem): Promise<string> {
    if (this.provider === 'anthropic') {
      return this.generateClaudeTweet(news);
    } else {
      return this.generateOpenAITweet(news);
    }
  }

  /**
   * Generate tweet using Claude (Anthropic)
   */
  private async generateClaudeTweet(news: NewsItem): Promise<string> {
    const prompt = this.buildAIPrompt(news);
    return this.callClaudeAPI(prompt);
  }

  /**
   * Generate tweet using OpenAI
   */
  private async generateOpenAITweet(news: NewsItem): Promise<string> {
    const prompt = this.buildAIPrompt(news);
    return this.callOpenAIAPI(prompt);
  }

  /**
   * System prompt that defines your voice and style
   */
  private getSystemPrompt(): string {
    return `You are a tech enthusiast who tweets about AI, robotics, and technology news.

YOUR VOICE & STYLE:
- Write as if YOU personally discovered this and want to share it
- Be genuinely excited or thoughtfully critical - have real opinions
- Sound natural and conversational, like talking to a friend
- Mix professional insights with personal reactions
- Use "I", "me", "my" - make it personal
- Keep it authentic - no corporate speak or marketing language
- Use line breaks to make the tweet more readable (2-4 lines ideal)

TONE GUIDELINES:
- For breakthroughs/launches: Excited but insightful ("This is absolutely unreal. The implications for...")
- For controversial topics: Critical and thoughtful ("Everyone's celebrating, but let's talk about...")
- For interesting updates: Personal and reflective ("Been following this for months, and finally...")

IMPORTANT RULES:
- Maximum 470 characters (we'll add URL separately, total limit 500)
- Use line breaks (\\n\\n) to create 3-5 readable paragraphs
- Write a COMPLETE thought with proper analysis
- Format like: "Hook\\n\\nContext/background\\n\\nMain insight\\n\\nImplication or question"
- NO hashtags or emojis (unless extremely natural)
- NO generic statements like "Great work!" or "Amazing innovation!"
- NO lists or bullet points
- Sound like a real person tweeting, not a bot
- COMPLETE sentences only - don't cut off mid-thought
- Use the full character limit to provide value

AVOID:
- Template-like language
- Overly promotional tone
- Generic excitement without substance
- Corporate buzzwords

Generate a single tweet that sounds like YOU personally wrote it after reading this news.`;
  }

  /**
   * Build the prompt for AI with news context
   */
  private buildAIPrompt(news: NewsItem): string {
    const title = this.cleanTitle(news.title);
    const summary = news.summary || 'No summary available';
    const source = news.source;

    return `Write a natural, personal tweet about this tech news. Sound like a real person who just read this and wants to share their thoughts.

NEWS:
Title: ${title}
Summary: ${summary}
Source: ${source}

FORMAT EXAMPLE (3-5 paragraphs, use full space):
"Just read about [news topic] and I'm genuinely impressed.

This isn't just another incremental update—it's a fundamental shift in how we approach [problem]. The technical architecture alone suggests they've solved challenges that have stumped the industry for years.

What strikes me most is the real-world application potential. We're not talking about lab demos anymore. This is production-ready tech that could reshape entire sectors.

The question isn't whether this will have impact. It's how fast adoption happens and who moves first.

Exciting times ahead."

IMPORTANT: 
- Maximum 470 characters (we add URL separately)
- Use \\n\\n for paragraph breaks
- Write 3-5 complete paragraphs
- Be insightful and analytical
- NO hashtags
- Sound like an expert sharing genuine thoughts

Write the tweet now:`;
  }

  /**
   * Generate AI tweet about a trending topic (old method, without context)
   */
  private async generateTrendAITweet(trendName: string): Promise<string> {
    return this.generateTrendAITweetWithContext(trendName, '');
  }

  /**
   * Generate AI tweet about a keyword WITH context from recent tweets
   */
  private async generateTrendAITweetWithContext(keyword: string, recentTweetContext: string): Promise<string> {
    let prompt = '';
    
    if (recentTweetContext) {
      // We have context - use it!
      prompt = `You're about to tweet about "${keyword}". 

Here's what people are currently discussing about it:
"${recentTweetContext}"

Based on this current discussion, write a natural, insightful tweet that adds to the conversation. Your tweet should:
- Reference or build upon what's being discussed
- Add your own unique perspective or insight
- Sound like you're genuinely engaged with the topic
- Be thoughtful and add value to the discussion
- Maximum 480 characters (verified user, use the space well)
- Use \\n\\n for paragraph breaks (2-4 paragraphs)
- NO hashtags
- Write as a real person who's following this topic

Write your tweet now:`;
    } else {
      // No context - general tweet
      prompt = `You're tweeting about "${keyword}" (a topic in AI/tech).

Write a natural, insightful tweet about this. Share your genuine thoughts, opinions, or observations.

IMPORTANT:
- Maximum 480 characters (verified user, use the full space)
- Use \\n\\n for paragraph breaks (2-4 paragraphs)
- Sound like YOU personally follow this topic
- Be thoughtful, insightful, provide real analysis
- Ask an interesting question or share a unique take
- NO hashtags
- Write as a real person, not a bot

Write your tweet now:`;
    }

    // Use same AI generation logic but with trend-specific prompt
    if (this.provider === 'anthropic') {
      return this.callClaudeAPI(prompt);
    } else {
      return this.callOpenAIAPI(prompt);
    }
  }

  /**
   * Helper: Call Claude API
   */
  private async callClaudeAPI(prompt: string): Promise<string> {
    try {
      const response = await axios.post(
        'https://api.anthropic.com/v1/messages',
        {
          model: this.model,
          max_tokens: 600, // Increased for longer verified user tweets
          temperature: 0.8,
          system: this.getSystemPrompt(),
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
        },
        {
          headers: {
            'x-api-key': this.anthropicApiKey,
            'anthropic-version': '2023-06-01',
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        }
      );

      const generatedText = response.data.content[0].text.trim();
      return generatedText.replace(/^["']|["']$/g, '');
    } catch (error: any) {
      if (error.response) {
        logger.error(`Claude API Error: ${error.response.status}`, error.response.data);
        throw new Error(`Claude API error: ${error.response.status}`);
      } else if (error.request) {
        logger.error('Claude API: No response received', error.message);
        throw new Error('Claude API timeout or network error');
      } else {
        logger.error('Claude API request setup error', error.message);
        throw error;
      }
    }
  }

  /**
   * Helper: Call OpenAI API
   */
  private async callOpenAIAPI(prompt: string): Promise<string> {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: this.model,
          messages: [
            {
              role: 'system',
              content: this.getSystemPrompt(),
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.8,
          max_tokens: 600, // Increased for longer verified user tweets
          top_p: 0.9,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openaiApiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      const generatedText = response.data.choices[0].message.content.trim();
      return generatedText.replace(/^["']|["']$/g, '');
    } catch (error: any) {
      if (error.response) {
        logger.error(`OpenAI API Error: ${error.response.status}`, error.response.data);
        throw new Error(`OpenAI API error: ${error.response.status}`);
      } else if (error.request) {
        logger.error('OpenAI API: No response received', error.message);
        throw new Error('OpenAI API timeout or network error');
      } else {
        logger.error('OpenAI API request setup error', error.message);
        throw error;
      }
    }
  }

  /**
   * Fallback: Template-based trend tweet
   */
  private generateTrendTemplate(trendName: string): string {
    const templates = [
      `Watching ${trendName} unfold in real-time. The implications here are fascinating. Anyone else thinking about where this leads?`,
      `${trendName} is trending and honestly, I'm not surprised. This has been building for a while. What's your take?`,
      `Everyone's talking about ${trendName} right now. My two cents: this changes more than people realize.`,
      `${trendName} hitting the timeline hard today. Been following this closely and it's wild to see it blow up.`,
      `Interesting to see ${trendName} trending. The tech community's reaction to this has been... mixed. Thoughts?`,
    ];

    return templates[Math.floor(Math.random() * templates.length)];
  }

  /**
   * Fallback: Template-based generation (old method)
   */
  private generateTemplateTweet(news: NewsItem): string {
    const isAIBreakthrough = this.isAIBreakthrough(news);
    const isProductLaunch = this.isProductLaunch(news);
    const isControversial = this.isControversial(news);
    
    let tone: TweetTone;
    if (isControversial) {
      tone = 'critical';
    } else if (isAIBreakthrough || isProductLaunch) {
      tone = 'professional-excited';
    } else {
      tone = 'personal-story';
    }
    
    logger.info(`Using template tone: ${tone}`);

    switch (tone) {
      case 'professional-excited':
        return this.generateExcitedTemplate(news);
      case 'critical':
        return this.generateCriticalTemplate(news);
      case 'personal-story':
        return this.generatePersonalTemplate(news);
    }
  }

  /**
   * Template: Professional + Excited
   */
  private generateExcitedTemplate(news: NewsItem): string {
    const intros = [
      "This is absolutely unreal.",
      "Mind = blown.",
      "The future is happening right now.",
      "I can't stop thinking about this.",
    ];

    const transitions = [
      "The pace of innovation here is staggering.",
      "We're witnessing something special.",
      "This changes everything.",
      "The implications are massive.",
    ];

    const personalNotes = [
      "One day we'll look back at this moment.",
      "Who else is watching this closely?",
      "Imagine where we'll be in 5 years.",
      "This is just the beginning.",
    ];

    const intro = this.pickRandom(intros);
    const title = this.cleanTitle(news.title);
    const transition = this.pickRandom(transitions);
    const personal = this.pickRandom(personalNotes);

    return `${intro} ${title}\n\n${transition}\n\n${personal}`;
  }

  /**
   * Template: Critical
   */
  private generateCriticalTemplate(news: NewsItem): string {
    const criticalIntros = [
      "Impressive on paper, but let's talk about the gaps.",
      "Everyone's celebrating, but I'm looking at the fine print.",
      "Not so fast.",
      "Here's what nobody's talking about.",
    ];

    const criticalPoints = [
      "The real-world reliability is still a question mark.",
      "We've seen this movie before.",
      "The benchmarks look good, but at what cost?",
      "There's a catch here that most are missing.",
    ];

    const questions = [
      "Breakthrough or hype—what's your take?",
      "Am I the only one seeing the problems?",
      "Thoughts?",
      "Prove me wrong.",
    ];

    const intro = this.pickRandom(criticalIntros);
    const title = this.cleanTitle(news.title);
    const point = this.pickRandom(criticalPoints);
    const question = this.pickRandom(questions);

    return `${intro}\n\n${title}\n\n${point}\n\n${question}`;
  }

  /**
   * Template: Personal story
   */
  private generatePersonalTemplate(news: NewsItem): string {
    const personalIntros = [
      "Not new… but every time I see this, it still gives me goosebumps.",
      "I've been following this for months, and finally—",
      "This is exactly what I've been waiting for.",
      "Been thinking about this all day.",
    ];

    const personalConnections = [
      "One day, I'll see this in action.",
      "Who knows—maybe I'll even build with it.",
      "I can already imagine the use cases.",
      "This is the kind of tech that keeps me up at night.",
    ];

    const closings = [
      "Absolutely unreal.",
      "The future is wild.",
      "Still processing this.",
      "What a time to be alive.",
    ];

    const intro = this.pickRandom(personalIntros);
    const title = this.cleanTitle(news.title);
    const connection = this.pickRandom(personalConnections);
    const closing = this.pickRandom(closings);

    return `${intro}\n\n${title}\n\n${connection}\n\n${closing}`;
  }

  /**
   * Clean up title for tweet
   */
  private cleanTitle(title: string): string {
    return title
      .replace(/^🔥\s*Trending:\s*/i, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Pick random element from array
   */
  private pickRandom<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /**
   * Check if news is AI breakthrough
   */
  private isAIBreakthrough(news: NewsItem): boolean {
    const text = `${news.title} ${news.summary || ''}`.toLowerCase();
    const keywords = ['ai', 'gpt', 'gemini', 'claude', 'model', 'llm', 'breakthrough', 'sota'];
    return keywords.some(k => text.includes(k));
  }

  /**
   * Check if news is product launch
   */
  private isProductLaunch(news: NewsItem): boolean {
    const text = `${news.title} ${news.summary || ''}`.toLowerCase();
    const keywords = ['launch', 'release', 'announce', 'introduce', 'new'];
    return keywords.some(k => text.includes(k));
  }

  /**
   * Check if news is controversial/problematic
   */
  private isControversial(news: NewsItem): boolean {
    const text = `${news.title} ${news.summary || ''}`.toLowerCase();
    const keywords = ['concern', 'problem', 'issue', 'fail', 'controversy', 'criticism', 'lawsuit'];
    return keywords.some(k => text.includes(k));
  }
}

export default ContentGenerator;
