// Test RSS feeds to check which ones are working

const Parser = require('rss-parser');
const parser = new Parser({ timeout: 10000 });

const feeds = [
  { url: 'https://techcrunch.com/category/artificial-intelligence/feed/', name: 'TechCrunch AI' },
  { url: 'https://www.theverge.com/rss/index.xml', name: 'The Verge' },
  { url: 'https://venturebeat.com/category/ai/feed/', name: 'VentureBeat AI' },
  { url: 'https://www.wired.com/feed/rss', name: 'Wired' },
  { url: 'https://www.therobotreport.com/feed/', name: 'The Robot Report' },
  { url: 'https://spectrum.ieee.org/feeds/feed.rss', name: 'IEEE Spectrum' },
  { url: 'https://www.artificialintelligence-news.com/feed/', name: 'AI News' },
  { url: 'https://deepmind.google/blog/rss.xml', name: 'DeepMind Blog' },
  { url: 'https://openai.com/blog/rss/', name: 'OpenAI Blog' },
  { url: 'https://blog.google/technology/ai/rss/', name: 'Google AI Blog' },
  { url: 'https://www.technologyreview.com/feed/', name: 'MIT Tech Review' },
  { url: 'https://www.theguardian.com/technology/artificialintelligenceai/rss', name: 'Guardian AI' },
];

async function testFeeds() {
  console.log('🧪 Testing RSS Feeds...\n');
  
  let successCount = 0;
  let failCount = 0;
  
  for (const feed of feeds) {
    try {
      console.log(`📡 Testing: ${feed.name}...`);
      const result = await parser.parseURL(feed.url);
      
      if (result && result.items && result.items.length > 0) {
        console.log(`✅ ${feed.name}: SUCCESS (${result.items.length} items)`);
        console.log(`   Latest: "${result.items[0].title}"`);
        successCount++;
      } else {
        console.log(`⚠️  ${feed.name}: No items found`);
        failCount++;
      }
    } catch (error) {
      console.log(`❌ ${feed.name}: FAILED`);
      console.log(`   Error: ${error.message}`);
      failCount++;
    }
    console.log('');
  }
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📊 Results: ${successCount} working, ${failCount} failed`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

testFeeds().catch(console.error);
