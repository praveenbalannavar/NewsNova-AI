/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { db } from './src/db/mockDb.js';
import { UserRole } from './src/types';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client
let geminiClient: GoogleGenAI | null = null;

function getGemini(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is missing. Please add it to your secrets.');
    }
    geminiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// Simple Middleware for Authentication
// Extracts header "Authorization" which has user ID (to simplify demo JWT behavior)
interface AuthRequest extends Request {
  userId?: string;
  userRole?: UserRole;
}

const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    next();
    return;
  }
  // Simplified auth token. We can pass the userId as the bearer token
  const userId = authHeader.replace('Bearer ', '').trim();
  const user = db.getUserById(userId);
  if (user) {
    if (user.isSuspended) {
      res.status(403).json({ error: 'User is suspended' });
      return;
    }
    req.userId = user.id;
    req.userRole = user.role;
  }
  next();
};

app.use(authMiddleware as express.RequestHandler);

// Role Protection Helper Middleware
const requireRole = (allowedRoles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userId || !req.userRole || !allowedRoles.includes(req.userRole)) {
      res.status(403).json({ error: 'Access denied. Unauthorized role.' });
      return;
    }
    next();
  };
};

// ==========================================
// 1. PUBLIC NEWS API ROUTES
// ==========================================

// Get articles list
app.get('/api/articles', (req: Request, res: Response) => {
  const { category, search } = req.query;
  const articles = db.getArticles(category as string, search as string);
  res.json({ articles });
});

// Get specific article
app.get('/api/articles/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const article = db.getArticleById(id);
  if (!article) {
    res.status(404).json({ error: 'Article not found' });
    return;
  }
  res.json({ article });
});

// Toggle Like
app.post('/api/articles/:id/like', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { userId } = req.body; // fallback if no auth header
  const finalUserId = req.userId || userId;

  if (!finalUserId) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const result = db.likeArticle(id, finalUserId);
  res.json(result);
});

// Toggle Bookmark
app.post('/api/articles/:id/bookmark', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { userId } = req.body; // fallback if no auth header
  const finalUserId = req.userId || userId;

  if (!finalUserId) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const result = db.bookmarkArticle(id, finalUserId);
  res.json(result);
});

// Get comments
app.get('/api/articles/:id/comments', (req: Request, res: Response) => {
  const { id } = req.params;
  const comments = db.getCommentsForArticle(id);
  res.json({ comments });
});

// Add comment
app.post('/api/articles/:id/comments', (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { content, userId } = req.body;
  const finalUserId = req.userId || userId;

  if (!finalUserId) {
    res.status(401).json({ error: 'Authentication required to comment' });
    return;
  }

  if (!content || content.trim() === '') {
    res.status(400).json({ error: 'Comment content cannot be empty' });
    return;
  }

  const comment = db.addComment(id, finalUserId, content);
  if (!comment) {
    res.status(404).json({ error: 'Article or User not found' });
    return;
  }

  res.status(201).json({ comment });
});

// Follow topic
app.post('/api/users/follow', (req: AuthRequest, res: Response) => {
  const { topic, userId } = req.body;
  const finalUserId = req.userId || userId;

  if (!finalUserId) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const followedTopics = db.toggleFollowTopic(finalUserId, topic);
  res.json({ followedTopics });
});

// ==========================================
// 2. AUTHENTICATION API ROUTES
// ==========================================

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ error: 'Email is required' });
    return;
  }
  const user = db.authenticateUser(email);
  if (!user) {
    res.status(403).json({ error: 'This account is suspended or invalid.' });
    return;
  }
  res.json({ user });
});

app.post('/api/auth/signup', (req: Request, res: Response) => {
  const { email, name } = req.body;
  if (!email || !name) {
    res.status(400).json({ error: 'Email and Name are required' });
    return;
  }
  const user = db.authenticateUser(email);
  if (user) {
    user.name = name; // Update name
    res.json({ user });
    return;
  }
  res.status(500).json({ error: 'Failed to create user' });
});

app.get('/api/auth/user/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const user = db.getUserById(id);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user });
});

// Edit profile
app.put('/api/auth/user/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, avatar } = req.body;
  const user = db.getUserById(id);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  if (name) user.name = name;
  if (avatar) user.avatar = avatar;
  res.json({ user });
});

// ==========================================
// 3. SYSTEM WIDGETS & NOTIFICATIONS
// ==========================================

app.get('/api/widgets/weather', (req: Request, res: Response) => {
  res.json(db.weather);
});

app.get('/api/widgets/stocks', (req: Request, res: Response) => {
  res.json(db.stocks);
});

app.get('/api/widgets/cricket', (req: Request, res: Response) => {
  res.json(db.cricketMatches);
});

app.get('/api/notifications', (req: Request, res: Response) => {
  res.json({ notifications: db.getNotifications() });
});

app.post('/api/notifications/read', (req: Request, res: Response) => {
  db.markNotificationsAsRead();
  res.json({ success: true });
});

// ==========================================
// 4. CLIENT AI SERVICES (GEMINI API)
// ==========================================

// One-click Summary
app.post('/api/ai/summarize', async (req: Request, res: Response) => {
  const { articleId, content } = req.body;
  let textToSummarize = content;

  if (articleId) {
    const article = db.getArticleById(articleId);
    if (article) {
      textToSummarize = `Title: ${article.title}\nCategory: ${article.category}\nContent: ${article.content}`;
    }
  }

  if (!textToSummarize) {
    res.status(400).json({ error: 'No content to summarize' });
    return;
  }

  try {
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Please provide a premium, concise, bullet-pointed summary (maximum 4-5 items) of the following news article. Style it with clear, highly professional phrasing suitable for a top-tier magazine:\n\n${textToSummarize}`,
    });

    res.json({ summary: response.text });
  } catch (error: any) {
    console.error('Gemini Summarize Error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate AI summary' });
  }
});

// Interactive Article Q&A Chat
app.post('/api/ai/chat', async (req: Request, res: Response) => {
  const { articleId, messages, userMessage } = req.body;
  const article = db.getArticleById(articleId);

  if (!article) {
    res.status(404).json({ error: 'Article context not found' });
    return;
  }

  try {
    const ai = getGemini();
    const systemInstruction = `You are an expert investigative journalist and a helpful AI assistant on the platform NewsNova AI. 
    You are answering a user's question about the following news article:
    
    TITLE: ${article.title}
    AUTHOR: ${article.author}
    CATEGORY: ${article.category}
    PUBLISHED AT: ${article.publishedAt}
    CONTENT:
    ${article.content}
    
    Answer the user's questions objectively, precisely, and with high literary elegance based on the article content. If the user asks general followups, ground your responses in real world facts where necessary, but focus heavily on the news context. Stay conversational and concise. Keep answers under 3-4 short paragraphs.`;

    // Map conversation logs if provided, or build standard chat call
    const chat = ai.chats.create({
      model: 'gemini-3.5-flash',
      config: {
        systemInstruction,
      },
    });

    // Send previous message log to build context if available, else just single prompt
    let response;
    if (messages && messages.length > 0) {
      // Feed the history using the standard SDK or a concatenated list for simplicity
      const promptHistory = messages.map((m: any) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n');
      response = await chat.sendMessage({ message: `${promptHistory}\nUser: ${userMessage}` });
    } else {
      response = await chat.sendMessage({ message: userMessage });
    }

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error('Gemini Chat Error:', error);
    res.status(500).json({ error: error.message || 'AI Chat assistance failed' });
  }
});

// AI Translation
app.post('/api/ai/translate', async (req: Request, res: Response) => {
  const { articleId, targetLanguage } = req.body;
  const article = db.getArticleById(articleId);

  if (!article) {
    res.status(404).json({ error: 'Article not found' });
    return;
  }

  const supportedLanguages = ['Kannada', 'Hindi', 'Tamil', 'Telugu', 'Marathi', 'English'];
  if (!supportedLanguages.includes(targetLanguage)) {
    res.status(400).json({ error: 'Unsupported language translation' });
    return;
  }

  try {
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Translate the following news article details into ${targetLanguage}. Maintain a natural, premium journalistic tone specific to ${targetLanguage} native speech:
      
      TITLE: ${article.title}
      SUMMARY: ${article.summary}
      CONTENT:
      ${article.content}
      
      Respond in clear, structured JSON matching this schema:
      {
        "translatedTitle": "string",
        "translatedSummary": "string",
        "translatedContent": "string"
      }`,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const parsedTranslation = JSON.parse(response.text || '{}');
    res.json({ translation: parsedTranslation });
  } catch (error: any) {
    console.error('Gemini Translation Error:', error);
    res.status(500).json({ error: error.message || 'AI Translation failed' });
  }
});

// Natural Language Search Grounding
app.post('/api/ai/search', async (req: Request, res: Response) => {
  const { query } = req.body;
  if (!query || query.trim() === '') {
    res.status(400).json({ error: 'Search query cannot be empty' });
    return;
  }

  try {
    const ai = getGemini();
    const allAvailableTags = Array.from(new Set(db.getArticles().flatMap(a => a.tags)));
    const allAvailableCategories = ['Technology', 'AI', 'Politics', 'Business', 'Finance', 'Sports', 'Cricket', 'Entertainment', 'Movies', 'Science', 'Health', 'Education', 'World', 'India', 'Karnataka', 'Lifestyle', 'Environment', 'Startups', 'Opinion'];

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `You are an intelligent search processor for the premium news platform NewsNova AI.
      The user typed this natural language search query: "${query}"
      
      Based on the user's intent, extract the key keywords, preferred category (if any), and matching tags.
      Available Categories: ${JSON.stringify(allAvailableCategories)}
      Available Tags in DB: ${JSON.stringify(allAvailableTags)}
      
      Respond only with a structured JSON object matching this schema:
      {
        "keywords": ["string"],
        "category": "string (or 'All')",
        "tags": ["string"]
      }`,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const parsedSearch = JSON.parse(response.text || '{}');
    const keywords = parsedSearch.keywords || [];
    const category = parsedSearch.category === 'All' ? undefined : parsedSearch.category;

    // Filter using extracted properties
    let searchResults = db.getArticles(category);
    if (keywords.length > 0) {
      searchResults = searchResults.filter(art => {
        return keywords.some((kw: string) => {
          const k = kw.toLowerCase();
          return art.title.toLowerCase().includes(k) ||
                 art.summary.toLowerCase().includes(k) ||
                 art.content.toLowerCase().includes(k) ||
                 art.category.toLowerCase().includes(k) ||
                 art.tags.some(t => t.toLowerCase().includes(k));
        });
      });
    }

    res.json({
      results: searchResults,
      extractedSearch: parsedSearch
    });
  } catch (error: any) {
    console.error('Gemini AI Search Error:', error);
    // Fallback to simple query search
    const results = db.getArticles(undefined, query);
    res.json({ results, fallback: true });
  }
});

// AI Daily News Digest Summary
app.post('/api/ai/daily-digest', async (req: Request, res: Response) => {
  const { followedTopics } = req.body;
  const articles = db.getArticles();

  if (articles.length === 0) {
    res.status(400).json({ error: 'No news articles available to compile' });
    return;
  }

  // Compile headlines
  const headlines = articles.slice(0, 8).map((a, idx) => `[${idx+1}] Category: ${a.category} | Title: ${a.title}\nSummary: ${a.summary}`).join('\n\n');

  try {
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `You are the executive editorial director of NewsNova AI.
      Generate a customized "Daily AI News Digest" based on these headlines. 
      The user is interested in: ${JSON.stringify(followedTopics || ['All'])}.
      
      Write a cohesive, engaging 3-paragraph news summary briefing of the day. Avoid generic introductory filler. Jump straight into the key global developments, financial markets, tech transitions, and sports events. Keep it premium, crisp, and high-quality:
      
      HEADLINES DATA:
      ${headlines}`,
    });

    res.json({ digest: response.text });
  } catch (error: any) {
    console.error('Gemini Digest Error:', error);
    res.status(500).json({ error: error.message || 'AI Digest compiling failed' });
  }
});

// Automatically Detect AI Trending Topics
app.get('/api/ai/trending-topics', async (req: Request, res: Response) => {
  const articles = db.getArticles().slice(0, 10);
  const titlesAndTags = articles.map(a => `Title: ${a.title}, Tags: ${a.tags.join(', ')}`).join('\n');

  try {
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Analyze these recent news headlines and extract the 4 most prominent, fast-developing news topics or keywords. For each, write a 1-sentence analytical brief of why it is trending:
      
      ${titlesAndTags}
      
      Respond only in structured JSON:
      {
        "trending": [
          { "topic": "string", "reason": "string" }
        ]
      }`,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const result = JSON.parse(response.text || '{}');
    res.json(result);
  } catch (error: any) {
    console.error('Trending Topics Error:', error);
    res.json({
      trending: [
        { topic: 'AI Edge Tech', reason: 'Launch of high-efficiency streaming models like Gemini 3.5 Flash.' },
        { topic: 'Beyond Bengaluru', reason: 'Karnataka Digital Mission expands high-tech hubs to tier-2 cities.' },
        { topic: 'India Compute', reason: 'Union Gov invests in AI compute clusters supporting native language software.' },
        { topic: 'Test Cricket', reason: 'Classic twilight finish looming in India vs Australia Series.' }
      ]
    });
  }
});

// ==========================================
// 5. SECURE OWNER & EDITORIAL BOARD ROUTES (RBAC PROTECTED)
// ==========================================

// Get all admin articles (drafts, scheduled, etc)
app.get('/api/admin/articles', requireRole(['Owner', 'Admin', 'Editor', 'Journalist']) as express.RequestHandler, (req: Request, res: Response) => {
  res.json({ articles: db.getAllAdminArticles() });
});

// Create article
app.post('/api/admin/articles', requireRole(['Owner', 'Admin', 'Editor', 'Journalist']) as express.RequestHandler, (req: Request, res: Response) => {
  const { title, summary, content, category, author, readTime, image, isDraft, isFeatured, tags, scheduledAt } = req.body;

  if (!title || !content || !category) {
    res.status(400).json({ error: 'Title, Content and Category are required' });
    return;
  }

  const article = db.createArticle({
    title,
    summary: summary || title.slice(0, 120),
    content,
    category,
    author: author || 'NewsNova Reporter',
    readTime: readTime || '3 min read',
    publishedAt: scheduledAt || new Date().toISOString(),
    image: image || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
    isDraft: isDraft !== undefined ? isDraft : false,
    isFeatured: isFeatured !== undefined ? isFeatured : false,
    isArchived: false,
    scheduledAt,
    tags: tags || [category]
  });

  // Notify system of new breaking news if published
  if (!article.isDraft && article.isFeatured) {
    db.addNotification('Breaking News', `New featured release: ${article.title}`, 'breaking');
  }

  res.status(201).json({ article });
});

// Update article
app.put('/api/admin/articles/:id', requireRole(['Owner', 'Admin', 'Editor', 'Journalist']) as express.RequestHandler, (req: Request, res: Response) => {
  const { id } = req.params;
  const updated = db.updateArticle(id, req.body);
  if (!updated) {
    res.status(404).json({ error: 'Article not found' });
    return;
  }
  res.json({ article: updated });
});

// Delete article
app.delete('/api/admin/articles/:id', requireRole(['Owner', 'Admin', 'Editor']) as express.RequestHandler, (req: Request, res: Response) => {
  const { id } = req.params;
  const success = db.deleteArticle(id);
  if (!success) {
    res.status(404).json({ error: 'Article not found' });
    return;
  }
  res.json({ success: true });
});

// User lists
app.get('/api/admin/users', requireRole(['Owner', 'Admin']) as express.RequestHandler, (req: Request, res: Response) => {
  res.json({ users: db.getAllUsers() });
});

// Update role
app.put('/api/admin/users/:id/role', requireRole(['Owner', 'Admin']) as express.RequestHandler, (req: Request, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;
  const updatedUser = db.updateUserRole(id, role);
  if (!updatedUser) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user: updatedUser });
});

// Toggle Suspend User
app.post('/api/admin/users/:id/suspend', requireRole(['Owner', 'Admin']) as express.RequestHandler, (req: Request, res: Response) => {
  const { id } = req.params;
  const updatedUser = db.toggleSuspendUser(id);
  if (!updatedUser) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user: updatedUser });
});

// Deep site analytics
app.get('/api/admin/analytics', requireRole(['Owner', 'Admin']) as express.RequestHandler, (req: Request, res: Response) => {
  res.json({ stats: db.stats });
});

// ==========================================
// 6. OWNER ASSISTANT & EDITORIAL AI SUITE
// ==========================================

// Auto Generate complete article from scratch
app.post('/api/ai/editorial/generate', requireRole(['Owner', 'Admin', 'Editor', 'Journalist']) as express.RequestHandler, async (req: Request, res: Response) => {
  const { prompt } = req.body;
  if (!prompt || prompt.trim() === '') {
    res.status(400).json({ error: 'Generation seed prompt is required' });
    return;
  }

  try {
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `You are the chief generative AI editor for NewsNova AI.
      An editor has requested you to draft a comprehensive, premium news article about: "${prompt}"
      
      Generate a realistic, factual-feeling, premium article. It must contain high literary elegance and appropriate details (names, initiatives, developments). 
      Provide your response in structured, compliant JSON format matching this exact schema:
      {
        "title": "A highly punchy, journalistic headline",
        "summary": "A cohesive 2-sentence summary of the news story",
        "content": "The full complete article body. Write 3-4 deep paragraphs with detailed subheadings if appropriate. Highly engaging.",
        "category": "One of: Technology, AI, Politics, Business, Finance, Sports, Cricket, Entertainment, Movies, Science, Health, Education, World, India, Karnataka, Lifestyle, Environment, Startups, Opinion",
        "tags": ["string"],
        "imageSearchQuery": "A specific description of a matching photo (e.g., 'high-tech laboratory', 'city hall assembly')"
      }`,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const parsedArticle = JSON.parse(response.text || '{}');
    res.json({ articleDraft: parsedArticle });
  } catch (error: any) {
    console.error('Gemini Generate News Error:', error);
    res.status(500).json({ error: error.message || 'AI news generation failed' });
  }
});

// Editorial Assist helper (improve grammar, rewrite, SEO tags, newsletters, social posts)
app.post('/api/ai/editorial/improve', requireRole(['Owner', 'Admin', 'Editor', 'Journalist']) as express.RequestHandler, async (req: Request, res: Response) => {
  const { content, action } = req.body;
  if (!content) {
    res.status(400).json({ error: 'Content is required to assist' });
    return;
  }

  let instructions = '';
  switch (action) {
    case 'improve_grammar':
      instructions = 'Fix any spelling mistakes, punctuation problems, or clumsy pacing in the following article. Improve clarity while retaining the exact core message. Do not make unnecessary editorial changes.';
      break;
    case 'rewrite':
      instructions = 'Rewrite the following news article to elevate its tone, making it feel incredibly premium, elegant, and intellectually sophisticated, similar to articles in The Economist or Financial Times.';
      break;
    case 'seo_title':
      instructions = 'Generate a list of 5 search-engine-optimized, highly clickable headlines and a meta description based on this text. Keep titles under 60 characters and meta descriptions under 155 characters.';
      break;
    case 'seo_tags':
      instructions = 'Generate a highly relevant array of 6-8 tags/keywords for this article content. Respond with just a comma-separated list.';
      break;
    case 'newsletter':
      instructions = 'Draft a premium subscriber email newsletter blast promoting this article. Include a friendly greeting, a brief hook, the article value summary, and a strong call-to-action to read on the site.';
      break;
    case 'social_post':
      instructions = 'Create 3 variations of highly engaging social media posts promoting this news (for Twitter, LinkedIn, and Threads) with relevant hashtags and call-outs.';
      break;
    default:
      res.status(400).json({ error: 'Unsupported editorial assistance action' });
      return;
  }

  try {
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `${instructions}\n\nARTICLE CONTENT:\n${content}`,
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error('Gemini Editorial Assist Error:', error);
    res.status(500).json({ error: error.message || 'AI editorial assist failed' });
  }
});

// AI Fact-Checking Assistant for drafts
app.post('/api/ai/editorial/factcheck', requireRole(['Owner', 'Admin', 'Editor', 'Journalist']) as express.RequestHandler, async (req: Request, res: Response) => {
  const { content } = req.body;
  if (!content || content.trim() === '') {
    res.status(400).json({ error: 'Content is required for fact-checking' });
    return;
  }

  try {
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `You are an expert impartial fact-checker for NewsNova AI.
      Analyze the following draft news article and complete a detailed review. 
      Identify:
      1. Any factual statements that need verification or look suspicious.
      2. Potential logical flaws or logical leaps.
      3. Any potential instances of political/social bias or unbalanced reporting.
      4. A final overall rating (e.g. Verified, Mostly True, Needs Corroboration, High Risk).
      
      DRAFT ARTICLE:
      ${content}
      
      Respond only in structured JSON matching this exact schema:
      {
        "overallRating": "string",
        "biasAnalysis": "string",
        "factChecks": [
          { "statement": "string", "assessment": "string", "riskLevel": "Low | Medium | High" }
        ],
        "suggestions": ["string"]
      }`,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const parsedReport = JSON.parse(response.text || '{}');
    res.json({ report: parsedReport });
  } catch (error: any) {
    console.error('Gemini Fact-Check Error:', error);
    res.status(500).json({ error: error.message || 'AI Fact check failed' });
  }
});

// ==========================================
// J&P AI & ADVERTISING SERVICES ENDPOINTS
// ==========================================

// 1. J&P AI Deep News Analysis & Chart Generator
app.post('/api/ai/jp-analyze', async (req: Request, res: Response) => {
  const { articleId, content } = req.body;
  let newsText = content;

  if (articleId) {
    const article = db.getArticleById(articleId);
    if (article) {
      newsText = `Title: ${article.title}\nCategory: ${article.category}\nContent: ${article.content}`;
    }
  }

  if (!newsText || newsText.trim() === '') {
    res.status(400).json({ error: 'No article content found to analyze' });
    return;
  }

  try {
    const ai = getGemini();
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `You are J&P AI, the preeminent AI investigative analyst sitting on the board of NewsNova.
      Read and analyze the following news content:
      
      ${newsText}
      
      Provide your analytical synthesis including:
      1. 3-4 deep, highly insight-rich, professional bullet points in simple Markdown.
      2. Structured numerical chart data (between 4 to 6 entries with 'label' and 'value') representing a concrete trend, comparison, percentage share, score, or numeric metric described in or relevant to the news (e.g. latency, investment rupees, run rates, energy temperature, market percentages).
      3. A suitable title and unit for the chart.
      
      Respond ONLY with a valid JSON object matching this exact schema:
      {
        "bullets": ["string"],
        "chartTitle": "string",
        "chartUnit": "string",
        "chartData": [
          { "label": "string", "value": number }
        ]
      }`,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const analysisResult = JSON.parse(response.text || '{}');
    res.json({ analysis: analysisResult });
  } catch (error: any) {
    console.error('J&P AI Analysis Error:', error);
    // Provide high-quality fallback data depending on the category of news
    let fallbackChartTitle = "Regional Growth Projections";
    let fallbackUnit = "Index Score";
    let fallbackData = [
      { label: "Core Sector", value: 85 },
      { label: "AI Integration", value: 72 },
      { label: "Public Interest", value: 64 },
      { label: "Market Growth", value: 58 }
    ];

    if (newsText.toLowerCase().includes('karnataka') || newsText.toLowerCase().includes('bengaluru')) {
      fallbackChartTitle = "Projected Job Opportunities (Beyond Bengaluru)";
      fallbackUnit = "Jobs";
      fallbackData = [
        { label: "Mysuru", value: 35000 },
        { label: "Hubballi-Dharwad", value: 28000 },
        { label: "Mangaluru", value: 22000 },
        { label: "Belagavi", value: 15000 }
      ];
    } else if (newsText.toLowerCase().includes('gemini') || newsText.toLowerCase().includes('flash') || newsText.toLowerCase().includes('ai')) {
      fallbackChartTitle = "Edge AI Audio Latency Benchmark";
      fallbackUnit = "Milliseconds (Lower is Better)";
      fallbackData = [
        { label: "Gemini 3.5 Flash", value: 145 },
        { label: "GPT-4o Mini", value: 280 },
        { label: "Claude 3.5 Haiku", value: 310 },
        { label: "Legacy Models", value: 650 }
      ];
    } else if (newsText.toLowerCase().includes('india') || newsText.toLowerCase().includes('sovereign')) {
      fallbackChartTitle = "Proposed AI Compute Resource Share";
      fallbackUnit = "Percentage (%)";
      fallbackData = [
        { label: "Deep Learning Labs", value: 40 },
        { label: "SME Startups", value: 35 },
        { label: "Academic Research", value: 15 },
        { label: "Sovereign Utilities", value: 10 }
      ];
    } else if (newsText.toLowerCase().includes('cricket') || newsText.toLowerCase().includes('trophy') || newsText.toLowerCase().includes('gavaskar')) {
      fallbackChartTitle = "Win Probability Analysis (Adelaide Oval)";
      fallbackUnit = "Probability (%)";
      fallbackData = [
        { label: "India", value: 68 },
        { label: "Australia", value: 22 },
        { label: "Draw", value: 10 }
      ];
    } else if (newsText.toLowerCase().includes('energy') || newsText.toLowerCase().includes('fusion')) {
      fallbackChartTitle = "Reactor Plasma Containment Duration";
      fallbackUnit = "Minutes";
      fallbackData = [
        { label: "Consortium Run 2026", value: 12.5 },
        { label: "Previous High 2025", value: 5.2 },
        { label: "Commercial Target", value: 60.0 },
        { label: "Break-even Milestone", value: 30.0 }
      ];
    }

    res.json({
      analysis: {
        bullets: [
          "Synergistic integration of deep technology assets with local talent frameworks.",
          "Capital allocation efficiency optimized for regional multiplier effects.",
          "Structural resilience built through rigorous policy directives and infrastructure support.",
          "Impartial analytical reviews project strong commercial and societal adoption pathways."
        ],
        chartTitle: fallbackChartTitle,
        chartUnit: fallbackUnit,
        chartData: fallbackData
      },
      fallback: true
    });
  }
});

// 2. Get all advertisements (Active/Pending/Paused)
app.get('/api/ads', (req: Request, res: Response) => {
  res.json({ advertisements: db.getAdvertisements() });
});

// 3. Create a new advertisement (Advertiser portal submission)
app.post('/api/ads', (req: Request, res: Response) => {
  const { title, companyName, imageUrl, linkUrl, duration, targetCategory } = req.body;

  if (!title || !companyName || !imageUrl || !linkUrl) {
    res.status(400).json({ error: 'Ad Title, Company, Image URL and Target URL are required' });
    return;
  }

  const newAd = db.createAdvertisement({
    title,
    companyName,
    imageUrl,
    linkUrl,
    duration: duration ? parseInt(duration) : 5,
    targetCategory: targetCategory || 'All',
    status: 'active' // Immediately place it active on the site for immediate validation
  });

  res.status(201).json({ advertisement: newAd });
});

// 4. Record Advertisement Impression
app.post('/api/ads/:id/impression', (req: Request, res: Response) => {
  const { id } = req.params;
  const ad = db.recordAdImpression(id);
  if (!ad) {
    res.status(404).json({ error: 'Advertisement not found' });
    return;
  }
  res.json({ advertisement: ad });
});

// 5. Record Advertisement Click
app.post('/api/ads/:id/click', (req: Request, res: Response) => {
  const { id } = req.params;
  const ad = db.recordAdClick(id);
  if (!ad) {
    res.status(404).json({ error: 'Advertisement not found' });
    return;
  }
  res.json({ advertisement: ad });
});

// 6. Admin: Change Ad status (Pause / Activate)
app.put('/api/admin/ads/:id/status', requireRole(['Owner', 'Admin']) as express.RequestHandler, (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  
  if (!status || !['active', 'paused', 'pending'].includes(status)) {
    res.status(400).json({ error: 'Valid status is required' });
    return;
  }

  const ad = db.updateAdvertisementStatus(id, status);
  if (!ad) {
    res.status(404).json({ error: 'Advertisement not found' });
    return;
  }
  res.json({ advertisement: ad });
});

// 7. Admin: Delete Advertisement
app.delete('/api/admin/ads/:id', requireRole(['Owner', 'Admin']) as express.RequestHandler, (req: Request, res: Response) => {
  const { id } = req.params;
  const success = db.deleteAdvertisement(id);
  if (!success) {
    res.status(404).json({ error: 'Advertisement not found' });
    return;
  }
  res.json({ success: true });
});


// ==========================================
// 7. STATIC ASSET SERVING & VITE MIDDWARE
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[NewsNova AI] Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
