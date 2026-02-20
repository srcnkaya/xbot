import { BotScheduler } from './services/scheduler';
import logger from './utils/logger';

async function main() {
  // Check for test mode
  const isTestMode = process.argv.includes('--test') || process.argv.includes('-t');

  logger.info('==========================================');
  logger.info('🤖 Twitter AI/Robotics Bot Starting...');
  logger.info('Features:');
  logger.info('  ✅ AI & Robotics news focus (NO GitHub repos)');
  logger.info('  ✅ Trend engagement (like, reply, retweet)');
  logger.info('  ✅ Long-form article generation');
  logger.info('  ✅ Thread posting');
  logger.info('  ✅ Personal tone & style');
  logger.info('  ✅ Local timezone (America/Toronto)');
  logger.info('==========================================');

  const scheduler = new BotScheduler();

  try {
    if (isTestMode) {
      // Run single test cycle and exit
      logger.info('');
      logger.info('🧪 TEST MODE: Running single cycle...');
      await scheduler.test();
      logger.info('');
      logger.info('✅ Test complete. Exiting.');
      process.exit(0);
    }

    // Start the bot scheduler normally
    await scheduler.start();
    
    // Keep the process running
    logger.info('');
    logger.info('🚀 Bot is running!');
    logger.info('   - Standard tweets: Every 3 hours');
    logger.info('   - Trend engagement: 10:00 & 18:30 daily');
    logger.info('   - Articles: 09:15 daily');
    logger.info('');
    logger.info('Press Ctrl+C to stop.');
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      logger.info('');
      logger.info('Received SIGINT, shutting down gracefully...');
      scheduler.stop();
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      logger.info('');
      logger.info('Received SIGTERM, shutting down gracefully...');
      scheduler.stop();
      process.exit(0);
    });

  } catch (error) {
    logger.error('Bot startup error', error);
    process.exit(1);
  }
}

// Only run if directly executed
if (require.main === module) {
  main();
}

export { BotScheduler };
export default main;
