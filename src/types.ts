/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Owner' | 'Admin' | 'Editor' | 'Journalist' | 'Subscriber';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isSuspended: boolean;
  avatar: string;
  joinedAt: string;
  followedTopics: string[];
  savedArticles: string[];
  likedArticles: string[];
  readingHistory: { articleId: string; viewedAt: string }[];
}

export interface Article {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  author: string;
  readTime: string; // e.g. "5 min read"
  publishedAt: string;
  image: string;
  likes: number;
  bookmarks: number;
  views: number;
  commentsCount: number;
  isDraft: boolean;
  isFeatured: boolean;
  isArchived: boolean;
  scheduledAt?: string;
  tags: string[];
}

export interface Comment {
  id: string;
  articleId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  createdAt: string;
  likes: number;
}

export interface AppNotification {
  id: string;
  title: string;
  content: string;
  type: 'breaking' | 'recommendation' | 'topic' | 'live';
  isRead: boolean;
  createdAt: string;
}

export interface WeatherInfo {
  temp: number;
  condition: string;
  city: string;
  humidity: number;
  windSpeed: number;
}

export interface StockTicker {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface CricketMatch {
  id: string;
  team1: string;
  team2: string;
  score1: string;
  score2: string;
  status: string;
  matchType: string;
}

export interface SiteStats {
  visitors: number;
  liveUsers: number;
  articleViews: number;
  trendingNewsCount: number;
  avgReadingTime: string;
  subscriberGrowth: number;
  revenue: number;
  topCategories: { category: string; count: number }[];
  trafficSources: { source: string; value: number }[];
  deviceAnalytics: { device: string; value: number }[];
  countryVisitors: { country: string; count: number }[];
}

export interface Advertisement {
  id: string;
  title: string;
  companyName: string;
  imageUrl: string;
  linkUrl: string;
  duration: number; // in seconds, e.g., 2, 3, 5
  impressions: number;
  clicks: number;
  revenueGenerated: number;
  status: 'active' | 'paused' | 'pending';
  targetCategory: string;
  createdAt: string;
}

