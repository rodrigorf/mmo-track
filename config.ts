export const levelThresholds = [
  100, 250, 500, 850, 1300, 1850, 2500, 3250, 
  4100, 5050, 6100, 7250, 8500, 9850, 11300,
  13000, 14800, 16700, 18700, 20800, 23000, 25300, 27700, 30200, 32800
];

export const NEWS_FEED_URL = 'https://mmorpg.blog/feed';
export const RSS_TO_JSON_API = 'https://api.rss2json.com/v1/api.json?rss_url=';
export const BLOG_URL = 'https://mmorpg.blog';

export const NEWS_CATEGORY_COLORS: Record<string, string> = {
  GUIDE: '#10b981',
  REVIEW: '#3b82f6',
  NEWS: '#f59e0b',
  TIPS: '#8b5cf6',
  DEFAULT: '#8b5cf6',
};

export const statusOptions = [
  'Currently Playing',
  'Already Played',
  'Want to Play'
];

export const statusMap = {
  'Currently Playing': 'Playing',
  'Already Played': 'AlreadyPlayed',
  'Want to Play': 'WantToPlay',
};
