import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RefreshCw, Search, TrendingUp, TrendingDown, Calendar, ExternalLink } from 'lucide-react';

interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  author: string;
  publishedAt: string;
  source: string;
  url: string;
  category: 'Market' | 'Earnings' | 'IPO' | 'M&A' | 'Regulation' | 'Technology';
  sentiment: 'Positive' | 'Negative' | 'Neutral';
  relatedStocks: string[];
  imageUrl?: string;
}

const StockNews = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Local fallback/mock news (used if no API key is provided or fetch fails)
  const mockNews: NewsArticle[] = [
  {
    id: '1',
    title: 'Apple Smashes Q4 Expectations as iPhone Sales Climb',
    summary: 'Strong iPhone 15 demand boosts Apple’s quarterly earnings beyond analyst forecasts.',
    content: 'Apple Inc. (AAPL) reported record-breaking fourth-quarter earnings, with revenue reaching $94.8 billion, up 6% year-over-year...',
    author: 'Sarah Johnson',
    publishedAt: '2024-01-15T10:30:00Z',
    source: 'Financial Times',
    url: 'https://example.com/apple-earnings',
    category: 'Earnings',
    sentiment: 'Neutral',
    relatedStocks: ['AAPL'],
    imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8HTByPYeUhP9A_pb1I9liTYEFa6HI4M2UJQ&s'
  },
  {
    id: '2',
    title: 'Microsoft Expands Cloud Presence with $5B AI Investment',
    summary: 'Microsoft announces a major expansion in AI and cloud infrastructure to strengthen Azure’s dominance.',
    content: 'Apple Inc. (AAPL) reported record-breaking fourth-quarter earnings...',
    author: 'David Clarke',
    publishedAt: '2024-01-15T10:30:00Z',
    source: 'Reuters',
    url: 'https://example.com/apple-earnings',
    category: 'Market',
    sentiment: 'Positive',
    relatedStocks: ['AAPL'],
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500'
  },
  {
    id: '3',
    title: 'Tesla Faces Setback as New Model Launch Delayed',
    summary: 'Production issues push back Tesla’s next-gen EV rollout, sparking investor concern.',
    content: 'Apple Inc. (AAPL) reported record-breaking...',
    author: 'Emily Chen',
    publishedAt: '2024-01-15T10:30:00Z',
    source: 'Bloomberg',
    url: 'https://example.com/apple-earnings',
    category: 'Technology',
    sentiment: 'Negative',
    relatedStocks: ['AAPL'],
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500'
  },

  {
    id: '111',
    title: 'Tesla Announces Breakthrough in Solid-State Battery Technology',
    summary: 'New battery design promises higher efficiency and faster charging times.',
    content: 'Tesla (TSLA) unveiled its latest solid-state battery prototype, expected to double energy density while reducing charging time by 70%. The company aims for mass production by 2026.',
    author: 'Alicia Gomez',
    publishedAt: '2025-10-25T09:45:00Z',
    source: 'Reuters',
    url: 'https://example.com/tesla-solid-state',
    category: 'Technology',
    sentiment: 'Positive',
    relatedStocks: ['TSLA'],
    imageUrl: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=500'
  },
  {
    id: '222',
    title: 'Oil Prices Dip Amid Global Economic Slowdown',
    summary: 'Crude prices fell 3% as investors brace for weaker demand forecasts.',
    content: 'Brent crude futures dropped to $78 per barrel as concerns over slowing global growth weighed on oil markets. Analysts expect a modest recovery in Q1 2026.',
    author: 'Liam Chen',
    publishedAt: '2025-10-23T12:15:00Z',
    source: 'Bloomberg',
    url: 'https://example.com/oil-prices',
    category: 'M&A',
    sentiment: 'Negative',
    relatedStocks: ['XOM', 'CVX'],
    imageUrl: 'https://images.unsplash.com/photo-1509395176047-4a66953fd231?w=500'
  },
  {
    id: '3333',
    title: 'Microsoft Invests $5 Billion in AI Infrastructure',
    summary: 'The move reinforces Microsoft’s commitment to expanding AI and cloud capabilities.',
    content: 'Microsoft (MSFT) plans to build new data centers across Europe to support AI workloads. The investment marks one of the largest infrastructure expansions in the company’s history.',
    author: 'Rachel Stein',
    publishedAt: '2025-10-26T08:00:00Z',
    source: 'TechCrunch',
    url: 'https://example.com/microsoft-ai-infra',
    category: 'M&A',
    sentiment: 'Positive',
    relatedStocks: ['MSFT'],
    imageUrl: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?w=500'
  },
  {
    id: '434',
    title: 'JP Morgan Faces Regulatory Scrutiny Over Lending Practices',
    summary: 'Federal regulators are reviewing JP Morgan’s small business loan approvals.',
    content: 'JP Morgan Chase (JPM) is under investigation for potential bias in its lending processes. The bank stated it will fully cooperate with authorities and review its internal compliance mechanisms.',
    author: 'David O’Connor',
    publishedAt: '2025-10-21T14:10:00Z',
    source: 'Wall Street Journal',
    url: 'https://example.com/jpm-investigation',
    category: 'Regulation',
    sentiment: 'Neutral',
    relatedStocks: ['JPM'],
    imageUrl: 'https://images.unsplash.com/photo-1581090700227-1e37b190418e?w=500'
  },
  {
    id: '542',
    title: 'Amazon Acquires Robotics Firm to Streamline Warehouse Automation',
    summary: 'The e-commerce leader strengthens its logistics efficiency through automation.',
    content: 'Amazon (AMZN) completed the acquisition of RoboMotion Inc., a robotics startup specializing in warehouse automation. This deal aligns with Amazon’s strategy to reduce delivery times and operational costs.',
    author: 'Sophia Reynolds',
    publishedAt: '2025-10-24T16:00:00Z',
    source: 'CNBC',
    url: 'https://example.com/amazon-robomotion',
    category: 'M&A',
    sentiment: 'Positive',
    relatedStocks: ['AMZN'],
    imageUrl: 'https://images.unsplash.com/photo-1581091870622-7e0cdfbb6794?w=500'
  }

  ,
  {
    id: '42',
    title: 'Google Acquires Start-Up to Boost Cloud Security Offerings',
    summary: 'The tech giant strengthens its cybersecurity portfolio through strategic acquisition.',
    content: 'Apple Inc. (AAPL) reported record-breaking...',
    author: 'James Patel',
    publishedAt: '2024-01-15T10:30:00Z',
    source: 'CNBC',
    url: 'https://example.com/apple-earnings',
    category: 'M&A',
    sentiment: 'Positive',
    relatedStocks: ['AAPL'],
    imageUrl: 'https://www.shutterstock.com/image-illustration/pune-india-february-19-2024-600nw-2427127541.jpg'
  },
  {
    id: '5',
    title: 'EU Investigates Amazon Over Data Usage Practices',
    summary: 'Regulators question Amazon’s handling of customer data amid antitrust scrutiny.',
    content: 'Apple Inc. (AAPL) reported record-breaking...',
    author: 'Laura Mitchell',
    publishedAt: '2024-01-15T10:30:00Z',
    source: 'The Guardian',
    url: 'https://example.com/apple-earnings',
    category: 'Regulation',
    sentiment: 'Neutral',
    relatedStocks: ['AAPL'],
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500'
  },
  {
    id: '6',
    title: 'Stripe Eyes IPO in 2025 After Strong Revenue Growth',
    summary: 'Fintech leader Stripe reportedly prepares for one of the biggest tech IPOs in years.',
    content: 'Apple Inc. (AAPL) reported record-breaking...',
    author: 'Michael Grant',
    publishedAt: '2024-01-15T10:30:00Z',
    source: 'Wall Street Journal',
    url: 'https://example.com/apple-earnings',
    category: 'IPO',
    sentiment: 'Positive',
    relatedStocks: ['AAPL'],
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500'
  },
  {
    id: '7',
    title: 'Nvidia Stock Falls as Chip Demand Softens in China',
    summary: 'Weakening demand from Chinese markets drags down Nvidia’s quarterly outlook.',
    content: 'Apple Inc. (AAPL) reported record-breaking...',
    author: 'Sophia Reyes',
    publishedAt: '2024-01-15T10:30:00Z',
    source: 'MarketWatch',
    url: 'https://example.com/apple-earnings',
    category: 'Market',
    sentiment: 'Negative',
    relatedStocks: ['AAPL'],
    imageUrl: 'data:image/jpeg;base64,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'
  },
  {
    id: '8',
    title: 'Meta Unveils New AI Tool for Advertisers',
    summary: 'Meta’s latest AI innovation promises smarter ad targeting and cost optimization.',
    content: 'Apple Inc. (AAPL) reported record-breaking...',
    author: 'Daniel Park',
    publishedAt: '2024-01-15T10:30:00Z',
    source: 'TechCrunch',
    url: 'https://example.com/apple-earnings',
    category: 'Technology',
    sentiment: 'Neutral',
    relatedStocks: ['AAPL'],
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500'
  },
  {
    id: '9',
    title: 'US SEC Proposes Stricter Rules for Crypto Exchanges',
    summary: 'The SEC aims to enhance transparency and investor protection in crypto trading.',
    content: 'Apple Inc. (AAPL) reported record-breaking...',
    author: 'Olivia Wright',
    publishedAt: '2024-01-15T10:30:00Z',
    source: 'CoinDesk',
    url: 'https://example.com/apple-earnings',
    category: 'Regulation',
    sentiment: 'Positive',
    relatedStocks: ['AAPL'],
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500'
  },
  {
    id: '10',
    title: 'Netflix Beats Subscriber Forecasts, Shares Jump 12%',
    summary: 'Strong global subscriber growth and ad-tier success drive Netflix stock rally.',
    content: 'Apple Inc. (AAPL) reported record-breaking...',
    author: 'Ryan Kim',
    publishedAt: '2024-01-15T10:30:00Z',
    source: 'Forbes',
    url: 'https://example.com/apple-earnings',
    category: 'Earnings',
    sentiment: 'Negative',
    relatedStocks: ['AAPL'],
    imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500'
  }
];


  const NEWS_API_KEY = (import.meta.env as any).VITE_NEWS_API_KEY || '';
  const NEWS_PROXY_URL = (import.meta.env as any).VITE_NEWS_PROXY_URL || ''; // e.g. https://<project>.functions.supabase.co/get-news

  const mapExternalArticle = (a: any): NewsArticle => ({
    id: a.url || Math.random().toString(36).slice(2),
    title: a.title || 'No title',
    summary: a.description || a.content || '',
    content: a.content || a.description || '',
    author: a.author || a.source?.name || 'Unknown',
    publishedAt: a.publishedAt || new Date().toISOString(),
    source: a.source?.name || 'Unknown',
    url: a.url || '#',
    category: 'Market',
    sentiment: 'Neutral',
    relatedStocks: [],
    imageUrl: a.urlToImage || a.image || undefined,
  });

  const fetchNews = async () => {
    setLoading(true);
    try {
      if (NEWS_PROXY_URL) {
        // Prefer calling a server-side proxy (keeps API key secret). Expect { articles: [...] }
        const res = await fetch(NEWS_PROXY_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category: 'business', pageSize: 30 }),
          cache: 'no-store',
        });
        if (!res.ok) throw new Error('News proxy request failed');
        const data = await res.json();
        const items = Array.isArray(data.articles) ? data.articles.map(mapExternalArticle) : [];
        items.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
        setArticles(items);
      } else if (NEWS_API_KEY) {
        // Use NewsAPI.org top headlines as a fallback. Set cache: 'no-store' so Vite/Browser doesn't cache responses.
        const q = new URLSearchParams({
          category: 'business',
          language: 'en',
          pageSize: '30',
          apiKey: NEWS_API_KEY,
        });
        const res = await fetch(`https://newsapi.org/v2/top-headlines?${q.toString()}`, { cache: 'no-store' });
        if (!res.ok) throw new Error('News API request failed');
        const data = await res.json();
        const items = Array.isArray(data.articles) ? data.articles.map(mapExternalArticle) : [];
        // sort by publishedAt desc
        items.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
        setArticles(items);
      } else {
        // No proxy or API key provided, fallback to local mock data
        setArticles(mockNews);
      }
    } catch (err) {
      // On error, fallback to mock data but keep user informed in console
      // eslint-disable-next-line no-console
      console.error('Failed to fetch news, falling back to mock data:', err);
      setArticles(mockNews);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Fetch latest news when component mounts
    fetchNews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'Positive': return 'bg-green-100 text-green-800';
      case 'Negative': return 'bg-red-100 text-red-800';
      case 'Neutral': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'Positive': return <TrendingUp className="h-4 w-4" />;
      case 'Negative': return <TrendingDown className="h-4 w-4" />;
      case 'Neutral': return <div className="h-4 w-4 bg-gray-400 rounded-full" />;
      default: return <div className="h-4 w-4 bg-gray-400 rounded-full" />;
    }
  };

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.relatedStocks.some(stock => stock.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const refreshNews = () => {
    fetchNews();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Stock News</h1>
            <p className="text-muted-foreground">
              Stay updated with the latest market news and company developments
            </p>
          </div>
          <Button 
            onClick={refreshNews} 
            disabled={loading}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing...' : 'Refresh News'}
          </Button>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search news, stocks, or companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="Market">Market</TabsTrigger>
            <TabsTrigger value="Earnings">Earnings</TabsTrigger>
            <TabsTrigger value="Technology">Tech</TabsTrigger>
            <TabsTrigger value="M&A">M&A</TabsTrigger>
            <TabsTrigger value="IPO">IPO</TabsTrigger>
            <TabsTrigger value="Regulation">Regulation</TabsTrigger>
          </TabsList>

          <TabsContent value={selectedCategory} className="space-y-4">
            {loading ? (
              <div className="flex items-center justify-center h-96">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : (
              <div className="space-y-4">
                {filteredArticles.map((article) => (
                  <Card key={article.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        {article.imageUrl && (
                          <div className="flex-shrink-0">
                            <img
                              src={article.imageUrl}
                              alt={article.title}
                              className="w-32 h-24 object-cover rounded-lg"
                            />
                          </div>
                        )}
                        <div className="flex-1 space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold hover:text-primary cursor-pointer">
                                {article.title}
                              </h3>
                              <p className="text-muted-foreground mt-1">
                                {article.summary}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              <Badge className={getSentimentColor(article.sentiment)}>
                                {getSentimentIcon(article.sentiment)}
                                <span className="ml-1">{article.sentiment}</span>
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {new Date(article.publishedAt).toLocaleDateString()}
                              </div>
                              <span>{article.source}</span>
                              <span>by {article.author}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{article.category}</Badge>
                              <Button size="sm" variant="outline" asChild>
                                <a href={article.url} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="h-4 w-4 mr-1" />
                                  Read More
                                </a>
                              </Button>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Related stocks:</span>
                            <div className="flex gap-1">
                              {article.relatedStocks.map((stock) => (
                                <Badge key={stock} variant="secondary" className="text-xs">
                                  {stock}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {filteredArticles.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No articles found matching your criteria.</p>
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
              }}
              className="mt-4"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StockNews;


