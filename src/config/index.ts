import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

export interface Config {
  twitter: {
    username: string;
    password: string;
  };
  bot: {
    tweetIntervalHours: number;
    maxTweetsPerDay: number;
    newsSources: string[];
  };
  tweet: {
    includeHashtags: boolean;
    maxLength: number;
  };
  ai: {
    provider: 'openai' | 'anthropic';
    openaiApiKey: string;
    anthropicApiKey: string;
    model: string;
    enabled: boolean;
  };
  browser: {
    headless: boolean;
    stealthMode: boolean;
    slowMoMs: number;
    proxyServer?: string;
  };
  logging: {
    level: string;
  };
  paths: {
    cookies: string;
    data: string;
    logs: string;
    postedTweets: string;
    lastCheck: string;
  };
}

function getEnvVar(key: string, required: boolean = true, defaultValue?: string): string {
  const value = process.env[key];
  if (required && !value && !defaultValue) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value || defaultValue || '';
}

function parseBoolean(value: string | undefined, defaultValue: boolean): boolean {
  if (!value) return defaultValue;
  return value.toLowerCase() === 'true' || value === '1';
}

function parseNumber(value: string | undefined, defaultValue: number): number {
  if (!value) return defaultValue;
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

const basePath = path.join(__dirname, '../..');

export const config: Config = {
  twitter: {
    username: getEnvVar('TWITTER_USERNAME'),
    password: getEnvVar('TWITTER_PASSWORD'),
  },
  bot: {
    tweetIntervalHours: parseNumber(process.env.TWEET_INTERVAL_HOURS, 3),
    maxTweetsPerDay: parseNumber(process.env.MAX_TWEETS_PER_DAY, 5),
    newsSources: getEnvVar('NEWS_SOURCES', false, 'techcrunch,verge').split(',').map(s => s.trim()),
  },
  tweet: {
    includeHashtags: parseBoolean(process.env.INCLUDE_HASHTAGS, true),
    maxLength: parseNumber(process.env.MAX_TWEET_LENGTH, 280),
  },
  ai: {
    provider: (getEnvVar('AI_PROVIDER', false, 'anthropic') as 'openai' | 'anthropic'),
    openaiApiKey: getEnvVar('OPENAI_API_KEY', false, ''),
    anthropicApiKey: getEnvVar('ANTHROPIC_API_KEY', false, ''),
    model: getEnvVar('AI_MODEL', false, 'claude-3-5-haiku-20241022'),
    enabled: !!(getEnvVar('OPENAI_API_KEY', false, '') || getEnvVar('ANTHROPIC_API_KEY', false, '')),
  },
  browser: {
    headless: parseBoolean(process.env.HEADLESS, true),
    stealthMode: parseBoolean(process.env.STEALTH_MODE, true),
    slowMoMs: parseNumber(process.env.SLOW_MO_MS, 100),
    proxyServer: getEnvVar('PROXY_SERVER', false),
  },
  logging: {
    level: getEnvVar('LOG_LEVEL', false, 'info'),
  },
  paths: {
    cookies: path.join(basePath, 'data', 'cookies', 'twitter.json'),
    data: path.join(basePath, 'data'),
    logs: path.join(basePath, 'logs'),
    postedTweets: path.join(basePath, 'data', 'posted-tweets.json'),
    lastCheck: path.join(basePath, 'data', 'last-check.json'),
  },
};

export default config;
