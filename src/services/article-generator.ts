import logger from '../utils/logger';
import { NewsItem } from './news';

export interface Article {
  title: string;
  sections: ArticleSection[];
  hashtags: string[];
  summary: string;
}

export interface ArticleSection {
  heading: string;
  content: string;
}

export class ArticleGenerator {
  /**
   * Generate a comprehensive article about AI/Robotics news
   */
  generateArticle(news: NewsItem): Article {
    logger.info(`Generating article for: ${news.title}`);

    const title = this.generateTitle(news);
    const sections = this.generateSections(news);
    const hashtags = this.generateHashtags(news);
    const summary = this.generateSummary(news);

    return {
      title,
      sections,
      hashtags,
      summary,
    };
  }

  /**
   * Generate article title
   */
  private generateTitle(news: NewsItem): string {
    const templates = [
      `Deep Dive: ${news.title}`,
      `Analysis: What's Really Happening with ${this.extractTopic(news.title)}`,
      `The ${this.extractTopic(news.title)} Revolution: A Complete Breakdown`,
      `Understanding ${news.title}: Beyond the Headlines`,
    ];

    return templates[Math.floor(Math.random() * templates.length)];
  }

  /**
   * Generate article sections
   */
  private generateSections(news: NewsItem): ArticleSection[] {
    const sections: ArticleSection[] = [];

    // Introduction
    sections.push({
      heading: "🎯 The Big Picture",
      content: this.generateIntroduction(news),
    });

    // Technical Details
    if (news.category === 'ai') {
      sections.push({
        heading: "🤖 Technical Analysis",
        content: this.generateTechnicalAnalysis(news),
      });
    } else if (news.category === 'robotics') {
      sections.push({
        heading: "🔧 Hardware & Engineering",
        content: this.generateRoboticsAnalysis(news),
      });
    }

    // Industry Impact
    sections.push({
      heading: "💼 Industry Impact",
      content: this.generateImpactAnalysis(news),
    });

    // Future Implications
    sections.push({
      heading: "🔮 What's Next?",
      content: this.generateFutureOutlook(news),
    });

    // Personal Take
    sections.push({
      heading: "💭 My Thoughts",
      content: this.generatePersonalTake(news),
    });

    return sections;
  }

  /**
   * Generate introduction
   */
  private generateIntroduction(news: NewsItem): string {
    const intros = [
      `The AI/Robotics landscape just shifted. ${news.title} isn't just another headline—it's a signal of where we're heading. Let me break down why this matters.`,
      `I've been tracking developments in ${news.category} for months, and this is one of those moments that makes you pause. ${news.title} represents something bigger than the sum of its parts.`,
      `Every once in a while, a development comes along that changes the conversation. ${news.title} is exactly that. Here's what you need to know.`,
    ];

    return intros[Math.floor(Math.random() * intros.length)];
  }

  /**
   * Generate technical analysis for AI
   */
  private generateTechnicalAnalysis(news: NewsItem): string {
    const analyses = [
      `From a technical standpoint, this represents significant advancement in model architecture. The improvements in reasoning capabilities and context understanding suggest we're moving closer to systems that can handle complex, multi-step tasks with minimal human intervention.`,
      `The technical implications here are massive. We're looking at breakthroughs in training efficiency and parameter optimization that could democratize access to high-performance AI systems. This isn't just about bigger models—it's about smarter architectures.`,
      `What makes this technically fascinating is the approach to alignment and safety. The architecture suggests a deliberate focus on controllability while pushing performance boundaries. That's a delicate balance few have achieved.`,
    ];

    return analyses[Math.floor(Math.random() * analyses.length)];
  }

  /**
   * Generate robotics analysis
   */
  private generateRoboticsAnalysis(news: NewsItem): string {
    const analyses = [
      `The hardware innovations here are pushing the boundaries of what's physically possible. The integration of advanced sensors with real-time processing creates a robot that can operate in unstructured environments—something that's been the holy grail of robotics for decades.`,
      `From an engineering perspective, the breakthrough is in the actuator design and control systems. The precision of movement combined with adaptive learning algorithms suggests we're entering a new era of robotic capability.`,
      `What's particularly impressive is the power-to-weight ratio and energy efficiency. These improvements address the fundamental constraints that have limited robotics applications in the real world.`,
    ];

    return analyses[Math.floor(Math.random() * analyses.length)];
  }

  /**
   * Generate industry impact analysis
   */
  private generateImpactAnalysis(news: NewsItem): string {
    const impacts = [
      `For businesses, this changes the calculation on AI adoption timelines. Companies that were planning for 5-year horizons might need to accelerate to 12-18 months. The competitive advantage window is shrinking rapidly.`,
      `The ripple effects will be felt across multiple sectors. From healthcare to finance, education to creative industries, the bar for what's possible just got raised. Organizations need to start thinking about integration strategies now.`,
      `Investors and VCs are already recalibrating. This development validates certain bets while making others obsolete. We're likely to see a shift in funding priorities over the next quarter.`,
    ];

    return impacts[Math.floor(Math.random() * impacts.length)];
  }

  /**
   * Generate future outlook
   */
  private generateFutureOutlook(news: NewsItem): string {
    const outlooks = [
      `Looking ahead, I expect we'll see rapid iteration on these foundations. The next 6-12 months will likely bring applications we haven't even imagined yet. The key question isn't what this can do today, but what it enables for tomorrow.`,
      `The trajectory from here depends on adoption rates and regulatory responses. If history is any guide, we're 18-24 months away from widespread integration in consumer applications. Enterprise adoption will be faster—maybe 6-12 months.`,
      `What's exciting is the compounding effect. Each breakthrough makes the next one easier. We're approaching a tipping point where AI/Robotics capabilities will expand exponentially rather than linearly.`,
    ];

    return outlooks[Math.floor(Math.random() * outlooks.length)];
  }

  /**
   * Generate personal take
   */
  private generatePersonalTake(news: NewsItem): string {
    const takes = [
      `I've been watching this space evolve, and honestly? This is the kind of development that keeps me up at night—not from worry, but from excitement. The possibilities are becoming realities faster than most expected.`,
      `Not new to this topic, but every time I see progress like this, it still gives me goosebumps. One day, I'll see these technologies in action in ways that seem like science fiction today. Who knows—maybe I'll even build with them.`,
      `What strikes me most is the rate of progress. We're living through a technological shift that future historians will write about. Being able to witness and analyze these developments as they happen is a privilege.`,
    ];

    return takes[Math.floor(Math.random() * takes.length)];
  }

  /**
   * Generate summary for social media
   */
  private generateSummary(news: NewsItem): string {
    return `${news.title} - A comprehensive analysis of the latest developments in ${news.category}, exploring technical innovations, industry impact, and future implications.`;
  }

  /**
   * Generate hashtags
   */
  private generateHashtags(news: NewsItem): string[] {
    const baseTags = ['#AI', '#ArtificialIntelligence', '#TechNews'];
    
    if (news.category === 'robotics') {
      baseTags.push('#Robotics', '#Automation');
    }
    
    if (news.title.toLowerCase().includes('gpt') || news.summary?.toLowerCase().includes('gpt')) {
      baseTags.push('#GPT', '#LLM');
    }
    
    if (news.title.toLowerCase().includes('google') || news.summary?.toLowerCase().includes('google')) {
      baseTags.push('#GoogleAI');
    }
    
    if (news.title.toLowerCase().includes('tesla') || news.summary?.toLowerCase().includes('tesla')) {
      baseTags.push('#Tesla', '#Optimus');
    }

    return baseTags;
  }

  /**
   * Extract main topic from title
   */
  private extractTopic(title: string): string {
    // Remove common prefixes/suffixes
    return title
      .replace(/^(New|Latest|Breaking|Update)\s*/i, '')
      .replace(/:\s*.+$/, '')
      .split(' ')
      .slice(0, 4)
      .join(' ');
  }

  /**
   * Format article as thread tweets
   */
  formatAsThread(article: Article): string[] {
    const tweets: string[] = [];
    
    // First tweet - Title and hook
    tweets.push(`${article.title}\n\nA thread 🧵👇`);
    
    // Each section as a tweet
    for (const section of article.sections) {
      const content = `${section.heading}\n\n${section.content}`;
      
      // Split if too long
      if (content.length > 280) {
        const parts = this.splitIntoChunks(content, 270);
        tweets.push(...parts);
      } else {
        tweets.push(content);
      }
    }
    
    // Final tweet with hashtags
    const hashtagStr = article.hashtags.join(' ');
    tweets.push(`What are your thoughts? 🤔\n\n${hashtagStr}`);
    
    return tweets;
  }

  /**
   * Split long content into tweet-sized chunks
   */
  private splitIntoChunks(text: string, maxLength: number): string[] {
    const chunks: string[] = [];
    const sentences = text.split(/(?<=[.!?])\s+/);
    
    let currentChunk = '';
    
    for (const sentence of sentences) {
      if ((currentChunk + sentence).length <= maxLength) {
        currentChunk += sentence + ' ';
      } else {
        if (currentChunk) {
          chunks.push(currentChunk.trim());
        }
        currentChunk = sentence + ' ';
      }
    }
    
    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }
    
    return chunks;
  }

  /**
   * Save article to file (Markdown)
   */
  saveArticle(article: Article, filename?: string): void {
    const fs = require('fs');
    const path = require('path');
    
    const timestamp = new Date().toISOString().split('T')[0];
    const safeTitle = article.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const fileName = filename || `${timestamp}_${safeTitle}.md`;
    const filePath = path.join(process.cwd(), 'articles', fileName);
    
    // Ensure directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    let content = `# ${article.title}\n\n`;
    content += `**Summary:** ${article.summary}\n\n`;
    content += `**Hashtags:** ${article.hashtags.join(' ')}\n\n`;
    content += `---\n\n`;
    
    for (const section of article.sections) {
      content += `## ${section.heading}\n\n`;
      content += `${section.content}\n\n`;
    }
    
    content += `---\n\n`;
    content += `*Generated on ${new Date().toLocaleString()}*`;
    
    fs.writeFileSync(filePath, content);
    logger.info(`✅ Article saved to ${filePath}`);
  }

  /**
   * Save article as HTML for website
   */
  saveArticleHTML(article: Article, filename?: string): string {
    const fs = require('fs');
    const path = require('path');
    
    const timestamp = new Date().toISOString().split('T')[0];
    const safeTitle = article.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const fileName = filename || `${timestamp}_${safeTitle}.html`;
    const filePath = path.join(process.cwd(), 'articles', 'html', fileName);
    
    // Ensure directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    // Generate HTML
    const html = this.generateHTML(article);
    
    fs.writeFileSync(filePath, html);
    logger.info(`✅ HTML article saved to ${filePath}`);
    
    return filePath;
  }

  /**
   * Generate HTML for article
   */
  private generateHTML(article: Article): string {
    const date = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="${this.escapeHtml(article.summary)}">
    <meta name="keywords" content="${article.hashtags.join(', ').replace(/#/g, '')}">
    <title>${this.escapeHtml(article.title)}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #f8f9fa;
        }
        
        .container {
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
        }
        
        article {
            background: white;
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        
        h1 {
            font-size: 2.5rem;
            font-weight: 700;
            color: #1a1a1a;
            margin-bottom: 20px;
            line-height: 1.2;
        }
        
        .meta {
            color: #666;
            font-size: 0.95rem;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #f0f0f0;
        }
        
        .summary {
            font-size: 1.1rem;
            color: #555;
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
            border-left: 4px solid #007bff;
        }
        
        h2 {
            font-size: 1.8rem;
            font-weight: 600;
            color: #2c3e50;
            margin-top: 40px;
            margin-bottom: 15px;
        }
        
        p {
            font-size: 1.05rem;
            line-height: 1.8;
            margin-bottom: 20px;
            color: #444;
        }
        
        .hashtags {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #f0f0f0;
        }
        
        .hashtag {
            display: inline-block;
            background: #e3f2fd;
            color: #1976d2;
            padding: 6px 12px;
            border-radius: 20px;
            margin-right: 8px;
            margin-bottom: 8px;
            font-size: 0.9rem;
            font-weight: 500;
        }
        
        footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            color: #999;
            font-size: 0.9rem;
        }
        
        @media (max-width: 768px) {
            h1 {
                font-size: 2rem;
            }
            
            h2 {
                font-size: 1.5rem;
            }
            
            article {
                padding: 25px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <article>
            <h1>${this.escapeHtml(article.title)}</h1>
            
            <div class="meta">
                Published on ${date}
            </div>
            
            <div class="summary">
                ${this.escapeHtml(article.summary)}
            </div>
            
            ${article.sections.map(section => `
                <h2>${this.escapeHtml(section.heading)}</h2>
                <p>${this.escapeHtml(section.content)}</p>
            `).join('\n')}
            
            <div class="hashtags">
                ${article.hashtags.map(tag => `<span class="hashtag">${this.escapeHtml(tag)}</span>`).join('\n                ')}
            </div>
        </article>
        
        <footer>
            Generated on ${new Date().toLocaleString()}
        </footer>
    </div>
</body>
</html>`;
  }

  /**
   * Escape HTML entities
   */
  private escapeHtml(text: string): string {
    const map: { [key: string]: string } = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }
}

export default ArticleGenerator;
