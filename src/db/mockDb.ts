/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Article, User, Comment, AppNotification, WeatherInfo, StockTicker, CricketMatch, SiteStats, UserRole, Advertisement } from '../types';

// Standard mock data to populate the platform initially
export const initialArticles: Article[] = [
  {
    id: 'art-1',
    title: 'Karnataka Digital Economy Mission Targets $10B Tech Hub Expansion outside Bengaluru',
    summary: 'The Karnataka Digital Economy Mission (KDEM) has rolled out a major package of incentives to establish Mysuru, Hubballi-Dharwad, and Mangaluru as massive IT/AI cluster powerhouses.',
    content: `Karnataka's ambitious drive to decentralize its technology landscape is gaining massive momentum. Under the "Beyond Bengaluru" initiative, the Karnataka Digital Economy Mission (KDEM) has officially approved a ₹1,200 crore investment package aimed at transforming Mysuru, Mangaluru, and the Hubballi-Dharwad-Belagavi cluster into premier technology hubs.

The program aims to create over 100,000 high-skilled jobs in these tier-2 cities over the next three years. Mysuru is slated to become a cybersecurity and semiconductor chip-design cluster, Mangaluru will focus on FinTech and marine-tech enterprises, while Hubballi-Dharwad will emphasize Artificial Intelligence, hardware manufacturing, and Agritech.

"Our goal is to ensure that the economic engine of Karnataka is not restricted to Bengaluru alone," said the State's IT-BT Minister. "With superb connectivity, rising educational institutions, and lower operating costs, these cities represent the future of India's digital economy."

Key elements of the initiative include:
- A 50% rental subsidy for startups setting up offices in KDEM-approved incubators.
- Specialized patent registration grants of up to ₹2 lakh per patent.
- Dynamic upskilling programs in partnership with local universities targeting AI/ML, cloud computing, and advanced VLSI design.

Several major IT majors have already signed Expressions of Interest (EoIs) to lease space in Mysuru's upcoming tech-park, representing a major win for the state’s regional economic development plans.`,
    category: 'Karnataka',
    author: 'Ananya Rao',
    readTime: '4 min read',
    publishedAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    likes: 342,
    bookmarks: 120,
    views: 4500,
    commentsCount: 18,
    isDraft: false,
    isFeatured: true,
    isArchived: false,
    tags: ['Karnataka', 'Beyond Bengaluru', 'KDEM', 'Tech Ecosystem', 'India Dev']
  },
  {
    id: 'art-2',
    title: 'Gemini 3.5 Flash Model Redefines Edge AI with Near-Zero Latency Realtime Streaming',
    summary: 'Google’s latest iteration of its flagship model, Gemini 3.5 Flash, sets a new industry standard with rapid multi-modal synthesis, lightning-fast text-to-speech, and native tool-use capability.',
    content: `Google has officially released its next-generation generative AI model, Gemini 3.5 Flash. Built on an advanced transformer architecture optimized for lightning-fast speeds and high-volume tasks, Gemini 3.5 Flash achieves a 60% reduction in latency compared to prior models while maintaining state-of-the-art accuracy in complex code generation, logical reasoning, and multimodal understanding.

One of the most remarkable features of Gemini 3.5 Flash is its native integration with high-fidelity Text-to-Speech (TTS) and live audio capabilities. It allows developers to feed streams of audio directly to the model and receive high-fidelity spoken responses with human-like vocal inflection in less than 150 milliseconds.

"We designed Gemini 3.5 Flash to power the next generation of highly conversational and interactive applications," said Google's VP of AI Research. "It handles real-time speech translation, complex tool execution, and visual reasoning simultaneously, making it incredibly versatile."

With support for a 1-million-token context window, Gemini 3.5 Flash can analyze whole code repositories or thousands of pages of financial reports instantly. It also supports search grounding out of the box, allowing the model to dynamically retrieve real-time facts from the web to verify assertions and eliminate hallucinations.`,
    category: 'AI',
    author: 'Dr. Kabir Mehta',
    readTime: '6 min read',
    publishedAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
    image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80',
    likes: 852,
    bookmarks: 410,
    views: 9200,
    commentsCount: 35,
    isDraft: false,
    isFeatured: true,
    isArchived: false,
    tags: ['AI', 'Gemini API', 'LLM', 'Edge Computing', 'Google Tech']
  },
  {
    id: 'art-3',
    title: 'India Plans Comprehensive Sovereign AI Cloud Infrastructure to Support Tech Startups',
    summary: 'In a bid to achieve digital sovereignty, India’s Union Ministry of Electronics and Information Technology (MeitY) has announced plans for a decentralized public AI compute grid.',
    content: `The Government of India has unveiled the blueprint for "Airavata," a national sovereign AI compute grid designed to offer ultra-affordable high-performance computing resources to domestic artificial intelligence startups, researchers, and educational institutions.

The initiative, supported by a ₹10,000 crore government grant, will establish massive GPU computing clusters across five locations in India, including Chennai, Pune, and Bengaluru. Startups will be able to rent high-performance compute instances at a fraction of standard commercial cloud prices, solving one of the biggest bottlenecks facing emerging AI companies.

"Sovereign AI is critical for India's digital independence," stated the MeitY Secretary during a press briefing. "By creating our own sovereign AI cloud, we ensure that Indian data remains within national boundaries and that our brilliant young startups are not held back by the high cost of cloud credits."

The cloud infrastructure will also offer pre-trained foundation models in 22 official Indian languages, including Kannada, Hindi, and Tamil. This localized grounding will enable developers to build highly customized voice interfaces for rural healthcare, agricultural advisors, and regional e-governance systems.`,
    category: 'India',
    author: 'Rajesh Varma',
    readTime: '5 min read',
    publishedAt: new Date(Date.now() - 3600000 * 12).toISOString(), // 12 hours ago
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80',
    likes: 521,
    bookmarks: 189,
    views: 6100,
    commentsCount: 22,
    isDraft: false,
    isFeatured: false,
    isArchived: false,
    tags: ['India', 'Sovereign AI', 'MeitY', 'Startups', 'Cloud Compute']
  },
  {
    id: 'art-4',
    title: 'India vs Australia Border-Gavaskar Trophy: Dramatic Day 3 Sets Up Classic Finish',
    summary: 'A superb century by India’s middle order followed by a lethal opening spell under lights has turned the Test match on its head, setting up a thrilling finale.',
    content: `The Test match at the Adelaide Oval has descended into a classic cricketing nail-biter. On Day 3, India staged an incredible comeback, recovering from an early batting collapse to post a competitive lead before their pace battery tore through the Australian top-order.

India’s star batsman, playing an incredibly disciplined innings, compiled a magnificent 114 runs off 220 balls. Partnering with the lower order, he added 78 crucial runs to steer the team out of danger and secure a 230-run lead.

When Australia commenced their run chase under the twilight sky, India's opening bowler delivered a masterclass in swing bowling. Pitching the ball on an immaculate length, he extracted sharp bounce and seam movement, dismissing Australia's top three batsmen within the first 10 overs.

At stumps, Australia stands at 82/4, still needing 149 runs with only 6 wickets in hand. Cricketing pundits are predicting a dramatic Day 4, with India holding a distinct upper hand on a pitch starting to show signs of variable bounce.`,
    category: 'Sports',
    author: 'Vikram Sen',
    readTime: '3 min read',
    publishedAt: new Date(Date.now() - 3600000 * 18).toISOString(), // 18 hours ago
    image: 'https://images.unsplash.com/photo-1531415080290-bc985479bcfe?auto=format&fit=crop&w=800&q=80',
    likes: 620,
    bookmarks: 54,
    views: 7900,
    commentsCount: 42,
    isDraft: false,
    isFeatured: false,
    isArchived: false,
    tags: ['Cricket', 'India vs Australia', 'Test Cricket', 'Sports News']
  },
  {
    id: 'art-5',
    title: 'Global Markets Brace for Clean Energy Policy Shifts Amid Massive Inflation Indexes',
    summary: 'Stock indices fluctuate as central banks weigh interest rates against rising green transition costs. Renewable energy equities face structural volatility.',
    content: `Global stock exchanges entered high-volatility territory as international trade bodies published the latest inflation figures. With core consumer price indices ticking upward by 0.3% month-on-month, expectations are mounting that central banks will extend their current high-interest rate policies.

This monetary stance is posing major challenges for highly leveraged clean-energy infrastructure projects. Wind and solar developers, who rely heavily on debt financing, have seen their projected margins squeeze, triggering a sell-off in renewable energy stocks.

In contrast, traditional energy giants reported record quarterly earnings, buoyed by robust demand and sticky petroleum pricing. Market analysts advise a diversified approach:

"The transition to clean energy is secular and inevitable, but the current financial climate requires cautious asset selection," remarked a chief market strategist. "Investors should focus on firms with robust balance sheets and low debt ratios."`,
    category: 'Finance',
    author: 'Sarah Jenkins',
    readTime: '5 min read',
    publishedAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
    image: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=800&q=80',
    likes: 215,
    bookmarks: 88,
    views: 3100,
    commentsCount: 12,
    isDraft: false,
    isFeatured: false,
    isArchived: false,
    tags: ['Finance', 'Global Markets', 'Inflation', 'Renewable Energy', 'Investment']
  },
  {
    id: 'art-6',
    title: 'Independent Cinema Dominates International Film Festivals with Emotional Neo-Noir Thriller',
    summary: 'A low-budget, character-driven mystery shot on 16mm in rural Karnataka wins the coveted Jury Award, highlighting the rising power of regional Indian cinema.',
    content: `In an extraordinary triumph for regional filmmaking, the independent neo-noir thriller "Kanasu" (The Dream), filmed entirely in the picturesque landscapes of rural Western Ghats in Karnataka, has clinched the prestigious Grand Jury Prize at the international cinema showpiece.

Directed by an emerging filmmaker on a shoestring budget of just ₹85 lakhs, the film tells the story of an aging postman who accidentally intercepts a coded letter indicating a deep conspiracy in a remote coffee estate. 

Praising the film, jurors highlighted its evocative cinematography, haunting background score, and powerful, restrained performances:
"The film is a masterclass in building tension. It uses the misty silence of the rain forests as a central character, illustrating the profound isolation of rural life."

The director dedicated the award to the local communities who supported the film crew. "This proves that authentic, localized stories have universal resonance," they remarked in a moving acceptance speech. "You do not need massive budgets to touch the hearts of global audiences; you just need truth, passion, and a camera."`,
    category: 'Entertainment',
    author: 'Meera Hegde',
    readTime: '4 min read',
    publishedAt: new Date(Date.now() - 3600000 * 36).toISOString(), // 1.5 days ago
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80',
    likes: 412,
    bookmarks: 104,
    views: 4800,
    commentsCount: 15,
    isDraft: false,
    isFeatured: false,
    isArchived: false,
    tags: ['Kannada Cinema', 'Independent Film', 'Arts', 'Entertainment', 'Award Winner']
  },
  {
    id: 'art-7',
    title: 'Scientists Accomplish Breakthrough Fusion Energy Containment Duration at 500M Degrees',
    summary: 'A collaborative physics consortium sustained a magnetic fusion reaction for over 12 minutes, marking a critical milestone toward unlimited carbon-free power.',
    content: `Nuclear fusion research has crossed an historic threshold. Physicists operating the advanced magnetic containment tokamak reactor have announced a record-breaking fusion power run, sustaining a highly pressurized plasma fuel core at over 500 million degrees Celsius for a continuous 12.5 minutes.

This duration is more than double any previous containment run, proving that modern high-temperature superconducting magnets can successfully withstand the colossal thermal and magnetic forces required for sustained commercial energy generation.

Sustaining a stable fusion reaction has been termed the 'holy grail' of clean energy. Unlike traditional nuclear fission, fusion generates zero long-lived radioactive waste, carries no risk of meltdowns, and runs on abundant isotopes of hydrogen sourced from seawater.

The consortium is already drafting blueprints for a pilot fusion power plant slated for grid connection in the mid-2030s. "This is no longer a question of physics feasibility; it is now an engineering scaling challenge," stated the project director.`,
    category: 'Science',
    author: 'Dr. Helen Carter',
    readTime: '5 min read',
    publishedAt: new Date(Date.now() - 3600000 * 48).toISOString(), // 2 days ago
    image: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80',
    likes: 678,
    bookmarks: 312,
    views: 8900,
    commentsCount: 55,
    isDraft: false,
    isFeatured: false,
    isArchived: false,
    tags: ['Science', 'Nuclear Fusion', 'Clean Energy', 'Physics Breakthrough', 'Climate Tech']
  }
];

export const initialComments: Comment[] = [
  {
    id: 'com-1',
    articleId: 'art-1',
    userId: 'user-sub1',
    userName: 'Siddharth M.',
    userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
    content: 'This is brilliant! Mysuru and Hubli have so much untapped potential. Moving IT out of Bengaluru will decongest the traffic and develop the entire state.',
    createdAt: new Date(Date.now() - 3600000 * 1).toISOString(),
    likes: 24
  },
  {
    id: 'com-2',
    articleId: 'art-2',
    userId: 'user-sub2',
    userName: 'Preeti Deshmukh',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
    content: 'The 150ms voice latency is insane. That is faster than the human conversational pause! Can\'t wait to build real-time voice bots with this.',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    likes: 42
  }
];

export const initialUsers: User[] = [
  {
    id: 'user-owner',
    email: 'owner@newsnova.ai',
    name: 'Chief Editor (Owner)',
    role: 'Owner',
    isSuspended: false,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80',
    joinedAt: '2026-01-01T00:00:00.000Z',
    followedTopics: ['AI', 'Karnataka', 'India', 'Technology'],
    savedArticles: ['art-1', 'art-2'],
    likedArticles: ['art-1', 'art-2'],
    readingHistory: []
  },
  {
    id: 'user-sub1',
    email: 'subscriber@newsnova.ai',
    name: 'Aravind Swamy',
    role: 'Subscriber',
    isSuspended: false,
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
    joinedAt: '2026-03-15T10:30:00.000Z',
    followedTopics: ['Sports', 'India'],
    savedArticles: [],
    likedArticles: [],
    readingHistory: []
  }
];

// Memory-backed database engine on server
export class MockDatabase {
  private articles: Article[] = [...initialArticles];
  public advertisements: Advertisement[] = [
    {
      id: 'ad-1',
      title: 'Accelerate Native AI Apps with Gemini 3.5 Flash',
      companyName: 'Google Cloud Platform',
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      linkUrl: 'https://cloud.google.com',
      duration: 5,
      impressions: 4235,
      clicks: 184,
      revenueGenerated: 911.25,
      status: 'active',
      targetCategory: 'AI',
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
    },
    {
      id: 'ad-2',
      title: 'Decongestion Solutions Beyond Bengaluru IT Clusters',
      companyName: 'Karnataka Digital Economy Mission',
      imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
      linkUrl: 'https://karnatakedem.com',
      duration: 3,
      impressions: 3102,
      clicks: 98,
      revenueGenerated: 612.30,
      status: 'active',
      targetCategory: 'Karnataka',
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
    },
    {
      id: 'ad-3',
      title: 'Premium Coffee Sourced from Western Ghats Estates',
      companyName: 'Kanasu Coffee Co.',
      imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80',
      linkUrl: 'https://kanasucoffee.in',
      duration: 2,
      impressions: 1890,
      clicks: 45,
      revenueGenerated: 351.00,
      status: 'active',
      targetCategory: 'Entertainment',
      createdAt: new Date().toISOString()
    }
  ];
  private comments: Comment[] = [...initialComments];
  private users: User[] = [...initialUsers];
  private notifications: AppNotification[] = [
    {
      id: 'not-1',
      title: 'Breaking News',
      content: 'Karnataka government approves ₹1,200 Cr Beyond Bengaluru development hub.',
      type: 'breaking',
      isRead: false,
      createdAt: new Date().toISOString()
    }
  ];

  // System status widgets
  public weather: WeatherInfo = {
    temp: 24,
    condition: 'Partly Cloudy',
    city: 'Bengaluru, KA',
    humidity: 62,
    windSpeed: 12
  };

  public stocks: StockTicker[] = [
    { symbol: '^NSEI', name: 'Nifty 50', price: 22450.40, change: 112.50, changePercent: 0.50 },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 184.20, change: 3.40, changePercent: 1.88 },
    { symbol: 'RELIANCE', name: 'Reliance Ind.', price: 2950.15, change: -15.40, changePercent: -0.52 },
    { symbol: 'INFY', name: 'Infosys Ltd.', price: 1540.80, change: 24.10, changePercent: 1.59 }
  ];

  public cricketMatches: CricketMatch[] = [
    {
      id: 'cricket-1',
      team1: 'IND',
      team2: 'AUS',
      score1: '325 & 254/6',
      score2: '280 & 82/4',
      status: 'Day 3: Stumps - IND leads by 299 runs',
      matchType: 'Test Match (Adelaide Oval)'
    },
    {
      id: 'cricket-2',
      team1: 'RCB',
      team2: 'CSK',
      score1: '188/4 (20)',
      score2: '182/7 (20)',
      status: 'Match Completed - RCB won by 6 runs',
      matchType: 'T20 League'
    }
  ];

  public stats: SiteStats = {
    visitors: 48920,
    liveUsers: 342,
    articleViews: 124500,
    trendingNewsCount: 8,
    avgReadingTime: '4.8 min',
    subscriberGrowth: 18.5,
    revenue: 4230.50,
    topCategories: [
      { category: 'AI', count: 42 },
      { category: 'Karnataka', count: 32 },
      { category: 'India', count: 28 },
      { category: 'Sports', count: 18 }
    ],
    trafficSources: [
      { source: 'Direct', value: 40 },
      { source: 'Google Search', value: 35 },
      { source: 'Social Media', value: 15 },
      { source: 'Newsletter', value: 10 }
    ],
    deviceAnalytics: [
      { device: 'Mobile', value: 65 },
      { device: 'Desktop', value: 30 },
      { device: 'Tablet', value: 5 }
    ],
    countryVisitors: [
      { country: 'India', count: 32000 },
      { country: 'United States', count: 8500 },
      { country: 'United Kingdom', count: 3400 },
      { country: 'Australia', count: 1800 }
    ]
  };

  // Article Queries
  getArticles(category?: string, search?: string): Article[] {
    let result = this.articles.filter(a => !a.isDraft && !a.isArchived);
    if (category && category !== 'All' && category !== 'Trending' && category !== 'Latest' && category !== 'Editor\'s Picks') {
      result = result.filter(a => a.category.toLowerCase() === category.toLowerCase() || a.tags.some(t => t.toLowerCase() === category.toLowerCase()));
    }
    if (category === 'Trending') {
      result = [...result].sort((a, b) => b.views - a.views);
    } else if (category === 'Editor\'s Picks') {
      result = result.filter(a => a.isFeatured);
    } else {
      // Default latest order
      result = [...result].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(a => 
        a.title.toLowerCase().includes(q) || 
        a.summary.toLowerCase().includes(q) || 
        a.content.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return result;
  }

  getAllAdminArticles(): Article[] {
    return [...this.articles].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }

  getArticleById(id: string): Article | null {
    const article = this.articles.find(a => a.id === id);
    if (article) {
      article.views += 1; // Increment view count
    }
    return article || null;
  }

  createArticle(articleData: Omit<Article, 'id' | 'likes' | 'bookmarks' | 'views' | 'commentsCount'>): Article {
    const newArticle: Article = {
      ...articleData,
      id: `art-${Date.now()}`,
      likes: 0,
      bookmarks: 0,
      views: 0,
      commentsCount: 0
    };
    this.articles.push(newArticle);
    return newArticle;
  }

  updateArticle(id: string, updates: Partial<Article>): Article | null {
    const index = this.articles.findIndex(a => a.id === id);
    if (index === -1) return null;
    this.articles[index] = { ...this.articles[index], ...updates };
    return this.articles[index];
  }

  deleteArticle(id: string): boolean {
    const index = this.articles.findIndex(a => a.id === id);
    if (index === -1) return false;
    this.articles.splice(index, 1);
    return true;
  }

  likeArticle(id: string, userId: string): { likes: number; liked: boolean } {
    const article = this.articles.find(a => a.id === id);
    const user = this.users.find(u => u.id === userId);
    if (!article || !user) return { likes: 0, liked: false };

    const likedIndex = user.likedArticles.indexOf(id);
    let liked = false;
    if (likedIndex > -1) {
      user.likedArticles.splice(likedIndex, 1);
      article.likes = Math.max(0, article.likes - 1);
    } else {
      user.likedArticles.push(id);
      article.likes += 1;
      liked = true;
    }
    return { likes: article.likes, liked };
  }

  bookmarkArticle(id: string, userId: string): { bookmarks: number; bookmarked: boolean } {
    const article = this.articles.find(a => a.id === id);
    const user = this.users.find(u => u.id === userId);
    if (!article || !user) return { bookmarks: 0, bookmarked: false };

    const bookIndex = user.savedArticles.indexOf(id);
    let bookmarked = false;
    if (bookIndex > -1) {
      user.savedArticles.splice(bookIndex, 1);
      article.bookmarks = Math.max(0, article.bookmarks - 1);
    } else {
      user.savedArticles.push(id);
      article.bookmarks += 1;
      bookmarked = true;
    }
    return { bookmarks: article.bookmarks, bookmarked };
  }

  // Comment Queries
  getCommentsForArticle(articleId: string): Comment[] {
    return this.comments
      .filter(c => c.articleId === articleId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  addComment(articleId: string, userId: string, content: string): Comment | null {
    const user = this.users.find(u => u.id === userId);
    const article = this.articles.find(a => a.id === articleId);
    if (!user || !article) return null;

    const newComment: Comment = {
      id: `com-${Date.now()}`,
      articleId,
      userId,
      userName: user.name,
      userAvatar: user.avatar,
      content,
      createdAt: new Date().toISOString(),
      likes: 0
    };
    this.comments.push(newComment);
    article.commentsCount += 1;
    return newComment;
  }

  // Auth & Profile
  authenticateUser(email: string): User | null {
    // Quick login for seed users or dynamically register Subscriber role
    const existing = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      if (existing.isSuspended) return null;
      return existing;
    }

    // Default auto register if subscriber logs in
    const isOwner = email.toLowerCase().includes('owner');
    const role = isOwner ? 'Owner' : 'Subscriber';
    const newUser: User = {
      id: `user-${Date.now()}`,
      email,
      name: email.split('@')[0].toUpperCase(),
      role: role,
      isSuspended: false,
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80`,
      joinedAt: new Date().toISOString(),
      followedTopics: ['AI', 'India'],
      savedArticles: [],
      likedArticles: [],
      readingHistory: []
    };
    this.users.push(newUser);
    return newUser;
  }

  getUserById(id: string): User | null {
    return this.users.find(u => u.id === id) || null;
  }

  getAllUsers(): User[] {
    return [...this.users];
  }

  updateUserRole(id: string, role: UserRole): User | null {
    const user = this.users.find(u => u.id === id);
    if (!user) return null;
    user.role = role;
    return user;
  }

  toggleSuspendUser(id: string): User | null {
    const user = this.users.find(u => u.id === id);
    if (!user) return null;
    user.isSuspended = !user.isSuspended;
    return user;
  }

  // Follow Topic
  toggleFollowTopic(userId: string, topic: string): string[] {
    const user = this.users.find(u => u.id === userId);
    if (!user) return [];
    const index = user.followedTopics.indexOf(topic);
    if (index > -1) {
      user.followedTopics.splice(index, 1);
    } else {
      user.followedTopics.push(topic);
    }
    return user.followedTopics;
  }

  // Notifications
  getNotifications(): AppNotification[] {
    return this.notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  addNotification(title: string, content: string, type: 'breaking' | 'recommendation' | 'topic' | 'live'): AppNotification {
    const newNotif: AppNotification = {
      id: `not-${Date.now()}`,
      title,
      content,
      type,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    this.notifications.push(newNotif);
    return newNotif;
  }

  markNotificationsAsRead(): void {
    this.notifications.forEach(n => n.isRead = true);
  }

  // Advertising Queries
  getAdvertisements(): Advertisement[] {
    return [...this.advertisements];
  }

  createAdvertisement(adData: Omit<Advertisement, 'id' | 'impressions' | 'clicks' | 'revenueGenerated' | 'createdAt'>): Advertisement {
    const newAd: Advertisement = {
      ...adData,
      id: `ad-${Date.now()}`,
      impressions: 0,
      clicks: 0,
      revenueGenerated: 0.00,
      createdAt: new Date().toISOString()
    };
    this.advertisements.push(newAd);
    
    // Update site stats total revenue base
    this.updateStatsRevenue();
    return newAd;
  }

  updateAdvertisementStatus(id: string, status: 'active' | 'paused' | 'pending'): Advertisement | null {
    const ad = this.advertisements.find(a => a.id === id);
    if (!ad) return null;
    ad.status = status;
    return ad;
  }

  deleteAdvertisement(id: string): boolean {
    const index = this.advertisements.findIndex(a => a.id === id);
    if (index === -1) return false;
    this.advertisements.splice(index, 1);
    this.updateStatsRevenue();
    return true;
  }

  recordAdImpression(id: string): Advertisement | null {
    const ad = this.advertisements.find(a => a.id === id);
    if (!ad) return null;
    ad.impressions += 1;
    // CPM base: $15.00 per 1000 views ($0.015 per impression)
    ad.revenueGenerated = parseFloat((ad.revenueGenerated + 0.015).toFixed(2));
    this.updateStatsRevenue();
    return ad;
  }

  recordAdClick(id: string): Advertisement | null {
    const ad = this.advertisements.find(a => a.id === id);
    if (!ad) return null;
    ad.clicks += 1;
    // PPC base: $0.75 per click
    ad.revenueGenerated = parseFloat((ad.revenueGenerated + 0.75).toFixed(2));
    this.updateStatsRevenue();
    return ad;
  }

  updateStatsRevenue(): void {
    const totalAdRevenue = this.advertisements.reduce((sum, ad) => sum + ad.revenueGenerated, 0);
    // Base platform subscription revenue + active ad revenue
    this.stats.revenue = parseFloat((4230.50 + totalAdRevenue).toFixed(2));
  }
}

// Single database state
export const db = new MockDatabase();
