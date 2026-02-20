import { DELAYS } from '../config/constants';

/**
 * Sleep for specified milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Get random integer between min and max (inclusive)
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Random delay between actions (human-like behavior)
 */
export async function randomDelay(
  min: number = DELAYS.betweenActions.min,
  max: number = DELAYS.betweenActions.max
): Promise<void> {
  const delay = randomInt(min, max);
  await sleep(delay);
}

/**
 * Type text with human-like delays between keystrokes
 */
export async function typeWithDelay(
  element: any, // Playwright Locator
  text: string,
  minDelay: number = DELAYS.typing.min,
  maxDelay: number = DELAYS.typing.max
): Promise<void> {
  for (const char of text) {
    await element.type(char, { delay: 0 });
    await sleep(randomInt(minDelay, maxDelay));
  }
}

/**
 * Random mouse movement simulation (optional anti-detection)
 */
export function getRandomMousePosition(viewportWidth: number = 1920, viewportHeight: number = 1080) {
  return {
    x: randomInt(100, viewportWidth - 100),
    y: randomInt(100, viewportHeight - 100),
  };
}

export default {
  sleep,
  randomInt,
  randomDelay,
  typeWithDelay,
  getRandomMousePosition,
};
