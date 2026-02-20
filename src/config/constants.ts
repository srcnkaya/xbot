// X.com Selectors (updated for x.com)
export const TWITTER_SELECTORS = {
  // Login page
  login: {
    usernameInput: 'input[name="text"], input[autocomplete="username"]',
    nextButton: 'button:has-text("Next"), button[role="button"]:not([disabled])',
    passwordInput: 'input[name="password"], input[type="password"]',
    loginButton: 'button:has-text("Log in"), button[data-testid="LoginForm_Login_Button"]',
    confirmButton: 'button:has-text("Confirm")',
  },
  // Tweet composition
  compose: {
    tweetInput: '[data-testid="tweetTextarea_0"], div[contenteditable="true"][role="textbox"], textarea[name="text"]',
    tweetButton: '[data-testid="tweetButtonInline"], button[data-testid="tweetButton"], button:has-text("Post")',
    charCount: '[data-testid="tweetButtonInline"] span',
  },
  // Navigation
  nav: {
    homeLink: 'a[href="/home"], a[data-testid="AppTabBar_Home_Link"]',
    profileLink: 'a[href*="/profile"], a[data-testid="AppTabBar_Profile_Link"]',
  },
  // Misc
  verification: {
    phoneInput: 'input[data-testid="ocfEnterTextTextInput"]',
    verifyButton: 'button[data-testid="ocfEnterTextNextButton"]',
  },
};

// Delays (in milliseconds) - Human-like behavior
export const DELAYS = {
  typing: {
    min: 50,
    max: 150,
  },
  betweenActions: {
    min: 1000,
    max: 3000,
  },
  pageLoad: {
    min: 2000,
    max: 5000,
  },
  beforeTweet: {
    min: 2000,
    max: 5000,
  },
};

// URLs (updated for x.com)
export const URLS = {
  twitter: {
    base: 'https://x.com',
    login: 'https://x.com/i/flow/login',
    home: 'https://x.com/home',
    compose: 'https://x.com/compose/tweet',
  },
};

// Retry settings
export const RETRY = {
  maxAttempts: 3,
  delayMs: 5000,
};
