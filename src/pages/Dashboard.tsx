import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DollarSign, TrendingUp, TrendingDown, Wallet, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import AchievementBadges from '@/components/AchievementBadges';

interface Portfolio {
  cash_balance: number;
}

interface Holding {
  symbol: string;
  quantity: number;
  average_price: number;
}

interface HoldingWithPrice extends Holding {
  current_price?: number;
  market_value?: number;
  unrealized_pnl?: number;
  unrealized_pnl_percent?: number;
  price_change?: number;
  company_name?: string;
  data_source?: string;
  last_updated?: string;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [holdings, setHoldings] = useState<HoldingWithPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [useMockPrices, setUseMockPrices] = useState(true); // Default to mock data for tutorial
  const [autoRefresh, setAutoRefresh] = useState(false); // Auto-refresh toggle
  const [portfolioHistory, setPortfolioHistory] = useState<Array<{time: string, value: number}>>([]);
  const [totalTrades, setTotalTrades] = useState(0);
  const [completedTutorials, setCompletedTutorials] = useState(0);
  const [updateInterval, setUpdateInterval] = useState<NodeJS.Timeout | null>(null);

  // Set up auto-refresh interval
  useEffect(() => {
    if (autoRefresh && !updateInterval) {
      const interval = setInterval(() => {
        refreshPrices();
      }, 60000); // Update every minute
      setUpdateInterval(interval);
    }
    return () => {
      if (updateInterval) {
        clearInterval(updateInterval);
        setUpdateInterval(null);
      }
    };
  }, [autoRefresh]);

  // Enhanced mock price generator with real stock names and realistic movements
  const getMockPrice = (symbol: string, averagePrice: number) => {
    // Real stock names mapping
    const stockNames = {
      'AAPL': 'Apple Inc.',
      'MSFT': 'Microsoft Corporation',
      'GOOGL': 'Alphabet Inc.',
      'TSLA': 'Tesla Inc.',
      'AMZN': 'Amazon.com Inc.',
      'META': 'Meta Platforms Inc.',
      'NVDA': 'NVIDIA Corporation',
      'NFLX': 'Netflix Inc.',
      'AMD': 'Advanced Micro Devices',
      'INTC': 'Intel Corporation'
    };

    // Generate more realistic price movements (-5% to +5% for tutorial)
    const variation = (Math.random() - 0.5) * 0.1; // -5% to +5%
    const newPrice = averagePrice * (1 + variation);
    
    // Generate realistic price change percentage
    const priceChange = variation * 100;
    
    return {
      price: newPrice,
      change: priceChange,
      name: stockNames[symbol] || symbol,
      source: 'Tutorial Mode'
    };
  };

  const fetchHoldingsWithMockPrices = async (holdingsData: Holding[]) => {
    if (holdingsData && holdingsData.length > 0) {
      console.log('📚 Using TUTORIAL mock prices for holdings:', holdingsData);
      
      const holdingsWithPrices = holdingsData.map((holding) => {
        const mockData = getMockPrice(holding.symbol, parseFloat(holding.average_price.toString()));
        const marketValue = holding.quantity * mockData.price;
        const costBasis = holding.quantity * parseFloat(holding.average_price.toString());
        const unrealizedPnl = marketValue - costBasis;
        const unrealizedPnlPercent = (unrealizedPnl / costBasis) * 100;
        
        console.log(`📚 Tutorial calculations for ${holding.symbol}:`, {
          symbol: holding.symbol,
          companyName: mockData.name,
          mockPrice: mockData.price,
          priceChange: mockData.change,
          marketValue,
          costBasis,
          unrealizedPnl,
          unrealizedPnlPercent,
          source: mockData.source
        });
        
        return {
          ...holding,
          current_price: mockData.price,
          market_value: marketValue,
          unrealized_pnl: unrealizedPnl,
          unrealized_pnl_percent: unrealizedPnlPercent,
          price_change: mockData.change,
          company_name: mockData.name,
          data_source: mockData.source,
          last_updated: new Date().toISOString()
        };
      });
      
      console.log('📚 Final tutorial holdings with mock prices:', holdingsWithPrices);
      return holdingsWithPrices;
    } else {
      return [];
    }
  };

  // Enhanced real-time data fetcher with better error handling
  const fetchLiveStockPrice = async (symbol: string) => {
    console.log(`🔄 Fetching LIVE price for ${symbol} at ${new Date().toLocaleTimeString()}`);
    
    try {
      // Method 1: Try Supabase function (Twelve Data API)
      const { data: priceData, error } = await supabase.functions.invoke('get-stock-price', {
        body: { symbol: symbol.toUpperCase() },
      });
      
      if (!error && priceData && priceData.price) {
        const price = typeof priceData.price === 'string' ? parseFloat(priceData.price) : priceData.price;
        console.log(`✅ LIVE Twelve Data price for ${symbol}: $${price} at ${new Date().toLocaleTimeString()}`);
        return {
          price: price,
          change: priceData.change || 0,
          name: priceData.name || symbol,
          source: 'Twelve Data API',
          timestamp: new Date().toISOString()
        };
      }
      
      throw new Error('Twelve Data API failed or no data');
    } catch (twelveDataError) {
      console.log(`⚠️ Twelve Data failed for ${symbol}, trying Yahoo Finance...`);
      
      try {
        // Method 2: Yahoo Finance as fallback
        const response = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1m&range=1d`);
        
        if (!response.ok) {
          throw new Error(`Yahoo API HTTP error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.chart && data.chart.result && data.chart.result[0]) {
          const result = data.chart.result[0];
          const meta = result.meta;
          const price = meta.regularMarketPrice || meta.previousClose;
          
          if (price && price > 0) {
            console.log(`✅ LIVE Yahoo Finance price for ${symbol}: $${price} at ${new Date().toLocaleTimeString()}`);
            return {
              price: price,
              change: meta.regularMarketChangePercent ? meta.regularMarketChangePercent * 100 : 0,
              name: meta.longName || symbol,
              source: 'Yahoo Finance',
              timestamp: new Date().toISOString()
            };
          }
        }
        
        throw new Error('No valid price in Yahoo response');
      } catch (yahooError) {
        console.error(`❌ Both APIs failed for ${symbol}:`, { twelveDataError, yahooError });
        throw new Error(`All APIs failed for ${symbol}`);
      }
    }
  };

  const fetchHoldingsWithPrices = async (holdingsData: Holding[]) => {
    if (holdingsData && holdingsData.length > 0) {
      console.log('📊 Fetching LIVE prices for portfolio holdings:', holdingsData);
      
      // Fetch current prices for all holdings with enhanced error handling
      const holdingsWithPrices = await Promise.all(
        holdingsData.map(async (holding) => {
          try {
            // Use the enhanced live data fetcher
            const priceData = await fetchLiveStockPrice(holding.symbol);
            
            const currentPrice = priceData.price;
            const marketValue = holding.quantity * currentPrice;
            const costBasis = holding.quantity * parseFloat(holding.average_price.toString());
            const unrealizedPnl = marketValue - costBasis;
            const unrealizedPnlPercent = costBasis > 0 ? (unrealizedPnl / costBasis) * 100 : 0;
            
            console.log(`✅ LIVE Portfolio calculations for ${holding.symbol}:`, {
              symbol: holding.symbol,
              quantity: holding.quantity,
              averagePrice: parseFloat(holding.average_price.toString()),
              currentPrice,
              marketValue,
              costBasis,
              unrealizedPnl,
              unrealizedPnlPercent,
              source: priceData.source,
              timestamp: priceData.timestamp
            });
            
            return {
              ...holding,
              current_price: currentPrice,
              market_value: marketValue,
              unrealized_pnl: unrealizedPnl,
              unrealized_pnl_percent: unrealizedPnlPercent,
              price_change: priceData.change,
              company_name: priceData.name,
              data_source: priceData.source,
              last_updated: priceData.timestamp
            };
          } catch (error) {
            console.error(`❌ LIVE price fetch failed for ${holding.symbol}:`, error);
            
            // Return holding without price data if API fails
            return {
              ...holding,
              current_price: undefined,
              market_value: undefined,
              unrealized_pnl: undefined,
              unrealized_pnl_percent: undefined,
              price_change: undefined,
              company_name: undefined,
              data_source: 'Failed',
              last_updated: undefined
            };
          }
        })
      );
      
      console.log('📊 Final LIVE portfolio with prices:', holdingsWithPrices);
      return holdingsWithPrices;
    } else {
      return [];
    }
  };

    const fetchData = async () => {
      // Load historical data if available
      const storedHistory = localStorage.getItem('portfolioHistory');
      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory);
        setPortfolioHistory(parsedHistory.slice(-20));
      }
      
      // Enable auto-refresh by default
      setAutoRefresh(true);

      // Fetch portfolio
      const { data: portfolioData } = await supabase
        .from('portfolios')
        .select('cash_balance')
        .eq('user_id', user.id)
        .single();

      // Fetch holdings
      const { data: holdingsData } = await supabase
        .from('holdings')
        .select('*')
        .eq('user_id', user.id);

      // Fetch total trades count
      const { count: tradesCount } = await supabase
        .from('transactions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      setPortfolio(portfolioData);
      setTotalTrades(tradesCount || 0);
    
    // Use mock prices by default for testing
    const holdingsWithPrices = useMockPrices 
      ? await fetchHoldingsWithMockPrices(holdingsData || [])
      : await fetchHoldingsWithPrices(holdingsData || []);
    
    setHoldings(holdingsWithPrices);
    
    // Add initial portfolio value to history
    const totalCash = portfolioData?.cash_balance || 0;
    const totalMarketValue = holdingsWithPrices.reduce((sum, h) => sum + (h.market_value || 0), 0);
    const totalValue = totalCash + totalMarketValue;
    updatePortfolioHistory(totalValue);
    
      setLoading(false);
    };

  const updatePortfolioHistory = (totalValue: number) => {
    const now = new Date();
    const timeString = now.toLocaleTimeString();
    
    // Load existing history from localStorage
    const storedHistory = localStorage.getItem('portfolioHistory');
    const existingHistory = storedHistory ? JSON.parse(storedHistory) : [];
    
    // Add new data point
    const newHistory = [...existingHistory, { time: timeString, value: totalValue }];
    
    // Keep last 24 hours of data points (assuming 1-minute intervals)
    const last24Hours = newHistory.slice(-1440);
    
    // Save to localStorage
    localStorage.setItem('portfolioHistory', JSON.stringify(last24Hours));
    
    // Update state with last 20 points for display
    setPortfolioHistory(last24Hours.slice(-20));
  };

  const refreshPrices = async () => {
    setRefreshing(true);
    try {
      const { data: holdingsData } = await supabase
        .from('holdings')
        .select('*')
        .eq('user_id', user.id);
      
      const holdingsWithPrices = useMockPrices 
        ? await fetchHoldingsWithMockPrices(holdingsData || [])
        : await fetchHoldingsWithPrices(holdingsData || []);
      
      setHoldings(holdingsWithPrices);
      
      // Update portfolio history
      const totalCash = portfolio?.cash_balance || 0;
      const totalMarketValue = holdingsWithPrices.reduce((sum, h) => sum + (h.market_value || 0), 0);
      const totalValue = totalCash + totalMarketValue;
      updatePortfolioHistory(totalValue);
    } catch (error) {
      console.error('Failed to refresh prices:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const createDemoHoldings = async () => {
    if (!user) return;
    
    try {
      // Create tutorial demo holdings with realistic prices
      const demoHoldings = [
        { symbol: 'AAPL', quantity: 10, average_price: 190.00 }, // Apple ~$190
        { symbol: 'MSFT', quantity: 5, average_price: 420.00 },  // Microsoft ~$420
        { symbol: 'GOOGL', quantity: 3, average_price: 2800.00 }, // Google ~$2800
        { symbol: 'TSLA', quantity: 2, average_price: 250.00 },   // Tesla ~$250
        { symbol: 'NVDA', quantity: 4, average_price: 800.00 },   // NVIDIA ~$800
      ];
      
      console.log('Creating demo holdings:', demoHoldings);
      
      for (const holding of demoHoldings) {
        const { error } = await supabase.from('holdings').insert({
          user_id: user.id,
          symbol: holding.symbol,
          quantity: holding.quantity,
          average_price: holding.average_price,
        });
        
        if (error) {
          console.error(`Error creating demo holding for ${holding.symbol}:`, error);
        } else {
          console.log(`✅ Demo holding created for ${holding.symbol}`);
        }
      }
      
      console.log('Demo holdings created successfully');
      // Refresh the data
      await fetchData();
    } catch (err) {
      console.error('Failed to create demo holdings:', err);
    }
  };

  const testApiCall = async () => {
    try {
      console.log('🧪 Testing LIVE API integration...');
      
      // Test live price fetching
      const priceData = await fetchLiveStockPrice('AAPL');
      console.log('✅ LIVE API test success:', priceData);
      
      // Test multiple symbols
      const symbols = ['AAPL', 'MSFT', 'GOOGL'];
      for (const symbol of symbols) {
        try {
          const data = await fetchLiveStockPrice(symbol);
          console.log(`✅ LIVE test for ${symbol}:`, data);
        } catch (error) {
          console.error(`❌ LIVE test failed for ${symbol}:`, error);
        }
      }
    } catch (err) {
      console.error('❌ LIVE API test error:', err);
    }
  };

  // Load tutorial completion from localStorage
  useEffect(() => {
    const savedProgress = localStorage.getItem('tutorialProgress');
    if (savedProgress) {
      const progress = JSON.parse(savedProgress);
      setCompletedTutorials(progress.completedTutorials?.length || 0);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    fetchData();
    // Test API call on load
    testApiCall();
  }, [user]);

  // Auto-refresh effect - every 5 seconds for real-time data
  useEffect(() => {
    if (!autoRefresh || holdings.length === 0) return;

    const interval = setInterval(() => {
      console.log('🔄 Auto-refreshing portfolio prices every 5 seconds...');
      refreshPrices();
    }, 5000); // Refresh every 5 seconds for real-time data

    return () => clearInterval(interval);
  }, [autoRefresh, holdings.length]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  const totalCash = portfolio?.cash_balance || 0;
  const totalCostBasis = holdings.reduce((sum, h) => sum + (h.quantity * parseFloat(h.average_price.toString())), 0);
  const totalMarketValue = holdings.reduce((sum, h) => sum + (h.market_value || 0), 0);
  const totalValue = totalCash + totalMarketValue;
  
  // FIXED: Proper cumulative P&L calculation
  const totalUnrealizedPnl = holdings.reduce((sum, h) => sum + (h.unrealized_pnl || 0), 0);
  const totalRealizedPnl = 0; // This would come from completed trades
  const cumulativePnl = totalUnrealizedPnl + totalRealizedPnl;
  
  // Calculate total P&L percentage
  const totalPnlPercent = totalCostBasis > 0 ? (totalUnrealizedPnl / totalCostBasis) * 100 : 0;

  console.log('📊 FIXED Portfolio calculations:', {
    totalCash,
    totalCostBasis,
    totalMarketValue,
    totalValue,
    totalUnrealizedPnl,
    cumulativePnl,
    totalPnlPercent,
    holdings: holdings.map(h => ({
      symbol: h.symbol,
      unrealizedPnl: h.unrealized_pnl,
      marketValue: h.market_value
    }))
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Trading Tutorial Dashboard</h1>
          <p className="text-muted-foreground">
              Learn trading with realistic mock data and real stock names
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={testApiCall} 
              variant="outline"
              size="sm"
            >
              Test API
            </Button>
            <Button 
              onClick={createDemoHoldings} 
              variant="outline"
              size="sm"
            >
              Start Tutorial Portfolio
            </Button>
            <Button 
              onClick={() => setAutoRefresh(!autoRefresh)}
              variant={autoRefresh ? "default" : "outline"}
              size="sm"
            >
              {autoRefresh ? '🔄 Auto-Refresh ON' : '⏸️ Auto-Refresh OFF'}
            </Button>
            <Button 
              onClick={() => setUseMockPrices(!useMockPrices)}
              variant={useMockPrices ? "default" : "outline"}
              size="sm"
            >
              {useMockPrices ? 'Using Mock Prices' : 'Using Real Prices'}
            </Button>
            <Button 
              onClick={refreshPrices} 
              disabled={refreshing || holdings.length === 0}
              variant="outline"
              size="sm"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Updating...' : 'Refresh Prices'}
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <p className="text-xs text-muted-foreground">
                Portfolio value
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cash Balance</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalCash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <p className="text-xs text-muted-foreground">
                Available to trade
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Market Value</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalMarketValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <p className="text-xs text-muted-foreground">
                Current value
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cumulative P&L</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${cumulativePnl >= 0 ? 'text-success' : 'text-danger'}`}>
                {cumulativePnl >= 0 ? '+' : ''}${cumulativePnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className={`text-xs ${cumulativePnl >= 0 ? 'text-success' : 'text-danger'}`}>
                {totalPnlPercent >= 0 ? '+' : ''}{totalPnlPercent.toFixed(2)}% total return
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Portfolio Value Chart */}
        {portfolioHistory.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Portfolio Value Over Time</CardTitle>
                  <CardDescription>
                    Track your portfolio performance with real-time updates
                  </CardDescription>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={autoRefresh}
                      onCheckedChange={setAutoRefresh}
                      id="auto-refresh"
                    />
                    <Label htmlFor="auto-refresh">Auto-refresh</Label>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={refreshPrices}
                    disabled={refreshing}
                  >
                    <RefreshCw className={cn("h-4 w-4 mr-2", refreshing && "animate-spin")} />
                    Refresh
                  </Button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {portfolioHistory.length > 0
                  ? `Last updated: ${portfolioHistory[portfolioHistory.length - 1].time}`
                  : 'No data yet'}
              </p>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={portfolioHistory}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis 
                      dataKey="time" 
                      tick={{ fontSize: 12 }}
                      interval="preserveStartEnd"
                      stroke="rgba(255,255,255,0.5)"
                    />
                    <YAxis 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `$${value.toLocaleString()}`}
                      stroke="rgba(255,255,255,0.5)"
                      domain={['auto', 'auto']}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'rgba(0,0,0,0.8)',
                        border: 'none',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }}
                      formatter={(value: number) => [`$${value.toLocaleString()}`, 'Portfolio Value']}
                      labelFormatter={(label) => `Time: ${label}`}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 6, stroke: '#2563eb', strokeWidth: 2, fill: '#fff' }}
                      fill="url(#colorValue)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Achievement Badges */}
        <AchievementBadges
          totalTrades={totalTrades}
          totalValue={totalValue}
          totalPnl={cumulativePnl}
          completedTutorials={completedTutorials}
        />

        <Card>
          <CardHeader>
            <CardTitle>Portfolio Holdings</CardTitle>
            <CardDescription>
              {holdings.length === 0 ? 'No holdings yet. Start trading!' : `Live portfolio with ${holdings.length} stock${holdings.length === 1 ? '' : 's'} - Last updated: ${holdings[0]?.last_updated ? new Date(holdings[0].last_updated).toLocaleTimeString() : 'Never'}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {holdings.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>You haven't made any trades yet.</p>
                <p className="mt-2">Head to the Trade page to get started! 🚀</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Symbol</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead className="text-right">Avg Price</TableHead>
                      <TableHead className="text-right">Current Price</TableHead>
                      <TableHead className="text-right">Market Value</TableHead>
                      <TableHead className="text-right">P/L</TableHead>
                      <TableHead className="text-right">P/L %</TableHead>
                      <TableHead className="text-center">Source</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                {holdings.map((holding) => (
                      <TableRow key={holding.symbol}>
                        <TableCell className="font-medium">{holding.symbol}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {holding.company_name || 'N/A'}
                        </TableCell>
                        <TableCell className="text-right">{holding.quantity}</TableCell>
                        <TableCell className="text-right">
                          ${parseFloat(holding.average_price.toString()).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          {holding.current_price ? (
                            <div className="flex items-center justify-end gap-1">
                              <span>${holding.current_price.toFixed(2)}</span>
                              {holding.price_change !== undefined && (
                                <span className={`text-xs ${
                                  holding.price_change >= 0 ? 'text-success' : 'text-danger'
                                }`}>
                                  ({holding.price_change >= 0 ? '+' : ''}{holding.price_change.toFixed(2)}%)
                                </span>
                              )}
                    </div>
                          ) : (
                            <span className="text-muted-foreground">Loading...</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {holding.market_value ? (
                            `$${holding.market_value.toFixed(2)}`
                          ) : (
                            <span className="text-muted-foreground">N/A</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {holding.unrealized_pnl !== undefined ? (
                            <span className={`font-medium ${
                              holding.unrealized_pnl >= 0 ? 'text-success' : 'text-danger'
                            }`}>
                              {holding.unrealized_pnl >= 0 ? '+' : ''}${holding.unrealized_pnl.toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">N/A</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {holding.unrealized_pnl_percent !== undefined ? (
                            <span className={`font-medium ${
                              holding.unrealized_pnl_percent >= 0 ? 'text-success' : 'text-danger'
                            }`}>
                              {holding.unrealized_pnl_percent >= 0 ? '+' : ''}{holding.unrealized_pnl_percent.toFixed(2)}%
                            </span>
                          ) : (
                            <span className="text-muted-foreground">N/A</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            holding.data_source === 'Twelve Data API' ? 'bg-blue-100 text-blue-800' :
                            holding.data_source === 'Yahoo Finance' ? 'bg-green-100 text-green-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {holding.data_source || 'Failed'}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;