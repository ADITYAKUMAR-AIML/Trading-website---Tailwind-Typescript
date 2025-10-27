import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Search, TrendingUp, TrendingDown, Play, Pause, DollarSign, Package, Activity } from 'lucide-react';

const Trade = () => {
  const { user } = useAuth();
  const [symbol, setSymbol] = useState('AAPL'); // Default stock
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);
  const [stockPrice, setStockPrice] = useState<number | null>(null);
  const [stockData, setStockData] = useState<any>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showStockList, setShowStockList] = useState(false);
  const [priceSimulation, setPriceSimulation] = useState(false);
  const [simulationInterval, setSimulationInterval] = useState<NodeJS.Timeout | null>(null);
  const [currentHoldings, setCurrentHoldings] = useState<any[]>([]);

  // Popular stocks for quick selection
  const popularStocks = [
    { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology' },
    { symbol: 'MSFT', name: 'Microsoft Corporation', sector: 'Technology' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology' },
    { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Automotive' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Discretionary' },
    { symbol: 'META', name: 'Meta Platforms Inc.', sector: 'Technology' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation', sector: 'Technology' },
    { symbol: 'NFLX', name: 'Netflix Inc.', sector: 'Communication Services' },
    { symbol: 'AMD', name: 'Advanced Micro Devices', sector: 'Technology' },
    { symbol: 'INTC', name: 'Intel Corporation', sector: 'Technology' },
    { symbol: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Financial Services' },
    { symbol: 'JNJ', name: 'Johnson & Johnson', sector: 'Healthcare' },
    { symbol: 'V', name: 'Visa Inc.', sector: 'Financial Services' },
    { symbol: 'PG', name: 'Procter & Gamble Co.', sector: 'Consumer Staples' },
    { symbol: 'UNH', name: 'UnitedHealth Group Inc.', sector: 'Healthcare' }
  ];

  // Filter stocks based on search query
  const filteredStocks = popularStocks.filter(stock => 
    stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    stock.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    stock.sector.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectStock = (stockSymbol: string) => {
    setSymbol(stockSymbol);
    setShowStockList(false);
    setSearchQuery('');
    // Automatically search for the selected stock
    searchStock();
  };

  // Load default stock on component mount
  useEffect(() => {
    searchStock(); // Load AAPL by default
    fetchCurrentHoldings();
  }, []);

  // Price simulation functions
  const startPriceSimulation = () => {
    if (!stockPrice) return;
    
    setPriceSimulation(true);
    const interval = setInterval(() => {
      // Generate random price change between -5% and +5%
      const changePercent = (Math.random() - 0.5) * 0.1; // -5% to +5%
      const newPrice = stockPrice * (1 + changePercent);
      
      setStockPrice(newPrice);
      
      // Update stock data with new change
      if (stockData) {
        setStockData({
          ...stockData,
          change: changePercent * 100
        });
      }
    }, 3000); // Update every 3 seconds
    
    setSimulationInterval(interval);
    toast.success('Price simulation started! Prices will update every 3 seconds.');
  };

  const stopPriceSimulation = () => {
    if (simulationInterval) {
      clearInterval(simulationInterval);
      setSimulationInterval(null);
    }
    setPriceSimulation(false);
    toast.info('Price simulation stopped.');
  };

  // Fetch current holdings
  const fetchCurrentHoldings = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('holdings')
        .select('*')
        .eq('user_id', user.id);
      
      if (error) {
        console.error('❌ Error fetching holdings:', error);
        return;
      }
      
      setCurrentHoldings(data || []);
    } catch (error) {
      console.error('❌ Error fetching holdings:', error);
    }
  };

  // Cleanup simulation on unmount
  useEffect(() => {
    return () => {
      if (simulationInterval) {
        clearInterval(simulationInterval);
      }
    };
  }, [simulationInterval]);

  const searchStock = async () => {
    if (!symbol.trim()) {
      toast.error('Please enter a stock symbol');
      return;
    }

    console.log('🔍 Searching for stock:', symbol.toUpperCase());
    setSearchLoading(true);
    
    try {
      // For now, use mock data directly to avoid API issues
      // This ensures the app works immediately
      console.log('🔄 Using mock data for immediate functionality');
      const mockPrice = getMockPrice(symbol.toUpperCase(), 100);
      setStockPrice(mockPrice);
      setStockData({
        symbol: symbol.toUpperCase(),
        price: mockPrice,
        change: (Math.random() - 0.5) * 10,
        name: `${symbol.toUpperCase()} Inc.`
      });
      toast.success(`Found ${symbol.toUpperCase()} at $${mockPrice} (Mock Data)`);
    } catch (error: any) {
      console.error('❌ Mock data generation failed:', error);
      toast.error('Failed to generate stock data');
      setHasError(true);
    } finally {
      setSearchLoading(false);
    }
  };

  // Mock price generator for fallback
  const getMockPrice = (symbol: string, basePrice: number) => {
    // Generate a realistic price based on symbol
    const seed = symbol.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const variation = (seed % 100) / 100; // 0-1 variation
    return Math.round((basePrice + (variation * 200)) * 100) / 100;
  };

  const handleBuy = async () => {
    if (!stockPrice || !quantity || !user) {
      toast.error('Please search for a stock and enter quantity');
      return;
    }

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    const totalCost = stockPrice * qty;
    console.log('🛒 Starting buy transaction:', { symbol, qty, stockPrice, totalCost });

    setLoading(true);
    try {
      // Check cash balance
      const { data: portfolio, error: portfolioError } = await supabase
        .from('portfolios')
        .select('cash_balance')
        .eq('user_id', user.id)
        .single();

      if (portfolioError) {
        console.error('❌ Portfolio fetch error:', portfolioError);
        toast.error('Failed to fetch portfolio data');
        return;
      }

      if (!portfolio) {
        toast.error('Portfolio not found. Please contact support.');
        return;
      }

      console.log('💰 Current cash balance:', portfolio.cash_balance);

      if (portfolio.cash_balance < totalCost) {
        toast.error(`Insufficient funds. You have $${portfolio.cash_balance.toFixed(2)}, need $${totalCost.toFixed(2)}`);
        return;
      }

      // Update or insert holding
      const { data: existingHolding, error: holdingError } = await supabase
        .from('holdings')
        .select('*')
        .eq('user_id', user.id)
        .eq('symbol', symbol.toUpperCase())
        .single();

      if (holdingError && holdingError.code !== 'PGRST116') {
        console.error('❌ Holdings fetch error:', holdingError);
        toast.error('Failed to check existing holdings');
        return;
      }

      if (existingHolding) {
        console.log('📈 Updating existing holding:', existingHolding);
        const newQuantity = existingHolding.quantity + qty;
        const newAvgPrice = ((existingHolding.quantity * parseFloat(existingHolding.average_price.toString())) + totalCost) / newQuantity;

        const { error: updateError } = await supabase
          .from('holdings')
          .update({ quantity: newQuantity, average_price: newAvgPrice })
          .eq('id', existingHolding.id);

        if (updateError) {
          console.error('❌ Update holding error:', updateError);
          toast.error('Failed to update holding');
          return;
        }
      } else {
        console.log('📈 Creating new holding');
        const { error: insertError } = await supabase.from('holdings').insert({
          user_id: user.id,
          symbol: symbol.toUpperCase(),
          quantity: qty,
          average_price: stockPrice,
        });

        if (insertError) {
          console.error('❌ Insert holding error:', insertError);
          toast.error('Failed to create holding');
          return;
        }
      }

      // Update cash balance
      const { error: updateCashError } = await supabase
        .from('portfolios')
        .update({ cash_balance: portfolio.cash_balance - totalCost })
        .eq('user_id', user.id);

      if (updateCashError) {
        console.error('❌ Update cash error:', updateCashError);
        toast.error('Failed to update cash balance');
        return;
      }

      // Record transaction
      const { error: transactionError } = await supabase.from('transactions').insert({
        user_id: user.id,
        symbol: symbol.toUpperCase(),
        type: 'buy',
        quantity: qty,
        price: stockPrice,
        total_amount: totalCost,
      });

      if (transactionError) {
        console.error('❌ Transaction error:', transactionError);
        toast.error('Failed to record transaction');
        return;
      }

      console.log('✅ Buy transaction completed successfully');
      toast.success(`Bought ${qty} shares of ${symbol.toUpperCase()} for $${totalCost.toFixed(2)}`);
      setQuantity('');
      
      // Refresh holdings
      fetchCurrentHoldings();
    } catch (error: any) {
      console.error('❌ Buy transaction error:', error);
      toast.error(error.message || 'Failed to buy stock');
      setHasError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSell = async () => {
    if (!stockPrice || !quantity || !user) {
      toast.error('Please search for a stock and enter quantity');
      return;
    }

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    const totalProceeds = stockPrice * qty;
    console.log('💸 Starting sell transaction:', { symbol, qty, stockPrice, totalProceeds });

    setLoading(true);
    try {
      // Check holdings
      const { data: holding, error: holdingError } = await supabase
        .from('holdings')
        .select('*')
        .eq('user_id', user.id)
        .eq('symbol', symbol.toUpperCase())
        .single();

      if (holdingError) {
        console.error('❌ Holdings fetch error:', holdingError);
        toast.error('Failed to check holdings');
        return;
      }

      if (!holding) {
        toast.error(`You don't own any shares of ${symbol.toUpperCase()}`);
        return;
      }

      console.log('📉 Current holding:', holding);

      if (holding.quantity < qty) {
        toast.error(`Insufficient shares. You own ${holding.quantity} shares, trying to sell ${qty}`);
        return;
      }

      // Update or delete holding
      if (holding.quantity === qty) {
        console.log('📉 Deleting holding completely');
        const { error: deleteError } = await supabase.from('holdings').delete().eq('id', holding.id);
        
        if (deleteError) {
          console.error('❌ Delete holding error:', deleteError);
          toast.error('Failed to delete holding');
          return;
        }
      } else {
        console.log('📉 Updating holding quantity');
        const { error: updateError } = await supabase
          .from('holdings')
          .update({ quantity: holding.quantity - qty })
          .eq('id', holding.id);

        if (updateError) {
          console.error('❌ Update holding error:', updateError);
          toast.error('Failed to update holding');
          return;
        }
      }

      // Update cash balance
      const { data: portfolio, error: portfolioError } = await supabase
        .from('portfolios')
        .select('cash_balance')
        .eq('user_id', user.id)
        .single();

      if (portfolioError) {
        console.error('❌ Portfolio fetch error:', portfolioError);
        toast.error('Failed to fetch portfolio data');
        return;
      }

      if (!portfolio) {
        toast.error('Portfolio not found. Please contact support.');
        return;
      }

      console.log('💰 Current cash balance:', portfolio.cash_balance);

      const { error: updateCashError } = await supabase
        .from('portfolios')
        .update({ cash_balance: portfolio.cash_balance + totalProceeds })
        .eq('user_id', user.id);

      if (updateCashError) {
        console.error('❌ Update cash error:', updateCashError);
        toast.error('Failed to update cash balance');
        return;
      }

      // Record transaction
      const { error: transactionError } = await supabase.from('transactions').insert({
        user_id: user.id,
        symbol: symbol.toUpperCase(),
        type: 'sell',
        quantity: qty,
        price: stockPrice,
        total_amount: totalProceeds,
      });

      if (transactionError) {
        console.error('❌ Transaction error:', transactionError);
        toast.error('Failed to record transaction');
        return;
      }

      console.log('✅ Sell transaction completed successfully');
      toast.success(`Sold ${qty} shares of ${symbol.toUpperCase()} for $${totalProceeds.toFixed(2)}`);
      setQuantity('');
      
      // Refresh holdings
      fetchCurrentHoldings();
    } catch (error: any) {
      console.error('❌ Sell transaction error:', error);
      toast.error(error.message || 'Failed to sell stock');
      setHasError(true);
    } finally {
      setLoading(false);
    }
  };

  // Error boundary state
  const [hasError, setHasError] = useState(false);

  // Reset error state
  const resetError = () => {
    setHasError(false);
  };

  if (hasError) {
    return (
      <DashboardLayout>
        <div className="space-y-6 max-w-4xl">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h1>
            <p className="text-muted-foreground mb-6">
              There was an error loading the trading page. Please try again.
            </p>
            <Button onClick={resetError} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Trade Stocks</h1>
            <p className="text-muted-foreground">
              Search for stocks and execute trades with real-time simulation
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Activity className="h-4 w-4" />
            <span>Live Trading Simulator</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Search and Holdings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stock Search Card */}
            <Card className="group transition-all duration-300 hover:shadow-[0_0_25px_rgba(255,255,255,0.2)] hover:border-white/40 hover:scale-[1.01]">
              <CardHeader className="transition-colors duration-300 group-hover:bg-gradient-to-r group-hover:from-white/10 group-hover:to-transparent">
                <CardTitle className="flex items-center gap-2 transition-colors duration-300 group-hover:text-white">
                  <Search className="h-5 w-5" />
                  Stock Search & Selection
                </CardTitle>
                <CardDescription className="transition-colors duration-300 group-hover:text-white/80">
                  Search for stocks or select from popular options
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search Input */}
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      placeholder="Enter stock symbol (e.g., AAPL, MSFT)"
                      value={symbol}
                      onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                      onKeyPress={(e) => e.key === 'Enter' && searchStock()}
                      className="transition-all duration-300 hover:border-white/50 hover:bg-white/5 focus:border-white focus:ring-white/30"
                    />
                  </div>
                  <Button 
                    onClick={searchStock} 
                    disabled={searchLoading}
                    className="transition-all duration-300 hover:bg-white hover:text-primary hover:shadow-[0_0_15px_rgba(255,255,255,0.3)] hover:scale-105"
                  >
                    <Search className="h-4 w-4 mr-2" />
                    {searchLoading ? 'Searching...' : 'Search'}
                  </Button>
                </div>

                {/* Stock Filter Search */}
                <div className="space-y-2">
                  <Label className="transition-colors duration-300 group-hover:text-white/90">
                    Quick search from popular stocks:
                  </Label>
                  <div className="relative">
                    <Input
                      placeholder="Search by symbol, name, or sector..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setShowStockList(e.target.value.length > 0);
                      }}
                      onFocus={() => setShowStockList(searchQuery.length > 0)}
                      className="transition-all duration-300 hover:border-white/50 hover:bg-white/5 focus:border-white focus:ring-white/30"
                    />
                    
                    {/* Stock List Dropdown */}
                    {showStockList && (
                      <div className="absolute z-10 w-full mt-1 bg-background/95 backdrop-blur-sm border border-white/20 rounded-md shadow-xl max-h-60 overflow-y-auto">
                        {filteredStocks.length > 0 ? (
                          filteredStocks.map((stock) => (
                            <div
                              key={stock.symbol}
                              className="px-4 py-3 hover:bg-white/20 cursor-pointer border-b border-white/10 last:border-b-0 transition-all duration-200 hover:pl-6 group"
                              onClick={() => selectStock(stock.symbol)}
                            >
                              <div className="flex justify-between items-center">
                                <div>
                                  <div className="font-medium text-sm group-hover:text-white transition-colors">{stock.symbol}</div>
                                  <div className="text-xs text-muted-foreground group-hover:text-white/80 transition-colors">{stock.name}</div>
                                </div>
                                <Badge variant="outline" className="text-xs bg-white/10 group-hover:bg-white/20 transition-colors">
                                  {stock.sector}
                                </Badge>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-sm text-muted-foreground">No stocks found</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Stock Grid */}
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {popularStocks.slice(0, 5).map((stock) => (
                    <Button
                      key={stock.symbol}
                      variant="outline"
                      size="sm"
                      onClick={() => selectStock(stock.symbol)}
                      className="transition-all duration-300 hover:bg-white hover:text-primary hover:shadow-[0_0_10px_rgba(255,255,255,0.2)] hover:scale-105 hover:border-white/60"
                    >
                      {stock.symbol}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Current Holdings */}
            {currentHoldings.length > 0 && (
              <Card className="group transition-all duration-300 hover:shadow-[0_0_25px_rgba(255,255,255,0.2)] hover:border-white/40 hover:scale-[1.01]">
                <CardHeader className="transition-colors duration-300 group-hover:bg-gradient-to-r group-hover:from-white/10 group-hover:to-transparent">
                  <CardTitle className="flex items-center gap-2 transition-colors duration-300 group-hover:text-white">
                    <Package className="h-5 w-5" />
                    Your Current Holdings
                  </CardTitle>
                  <CardDescription className="transition-colors duration-300 group-hover:text-white/80">
                    Stocks you currently own
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {currentHoldings.map((holding) => (
                      <div 
                        key={holding.symbol} 
                        className="flex items-center justify-between p-4 border border-white/10 rounded-lg transition-all duration-300 hover:bg-white/10 hover:border-white/30 hover:shadow-lg hover:scale-[1.02] group"
                      >
                        <div>
                          <div className="font-medium text-lg group-hover:text-white transition-colors">
                            {holding.symbol}
                          </div>
                          <div className="text-sm text-muted-foreground group-hover:text-white/80 transition-colors">
                            {holding.quantity} shares @ ${parseFloat(holding.average_price.toString()).toFixed(2)}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-lg group-hover:text-white transition-colors">
                            ${(holding.quantity * parseFloat(holding.average_price.toString())).toFixed(2)}
                          </div>
                          <div className="text-sm text-muted-foreground group-hover:text-white/80 transition-colors">
                            Total Value
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Stock Info and Trading */}
          <div className="space-y-6">
            {/* Stock Info Card */}
            {stockData && stockPrice && (
              <Card className="group transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:border-white/50 hover:scale-[1.02]">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-2xl font-bold transition-colors duration-300 group-hover:text-white">
                          {symbol.toUpperCase()}
                        </h3>
                        <p className="text-sm text-muted-foreground transition-colors duration-300 group-hover:text-white/80">
                          {stockData.name || 'Company Name'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-3xl font-bold transition-colors duration-300 group-hover:text-white">
                          ${stockPrice.toFixed(2)}
                        </p>
                        {stockData.change && (
                          <p className={`text-sm flex items-center justify-end gap-1 transition-colors duration-300 ${
                            stockData.change >= 0 ? 'text-green-400' : 'text-red-400'
                          } group-hover:text-white`}>
                            {stockData.change >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                            {stockData.change >= 0 ? '+' : ''}{stockData.change.toFixed(2)}%
                          </p>
                        )}
                      </div>
                    </div>
                    
                    {/* Price Simulation Controls */}
                    <div className="flex items-center justify-between pt-3 border-t border-white/20">
                      <div className="text-sm text-muted-foreground transition-colors duration-300 group-hover:text-white/80">
                        {priceSimulation ? 'Live simulation running...' : 'Static price data'}
                      </div>
                      <div className="flex gap-2">
                        {!priceSimulation ? (
                          <Button
                            onClick={startPriceSimulation}
                            size="sm"
                            variant="outline"
                            className="transition-all duration-300 hover:bg-green-500 hover:text-white hover:shadow-[0_0_10px_rgba(34,197,94,0.3)] hover:scale-105 border-green-400 text-green-400"
                          >
                            <Play className="h-3 w-3 mr-1" />
                            Start
                          </Button>
                        ) : (
                          <Button
                            onClick={stopPriceSimulation}
                            size="sm"
                            variant="outline"
                            className="transition-all duration-300 hover:bg-red-500 hover:text-white hover:shadow-[0_0_10px_rgba(239,68,68,0.3)] hover:scale-105 border-red-400 text-red-400"
                          >
                            <Pause className="h-3 w-3 mr-1" />
                            Stop
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Trading Card */}
            {stockPrice && (
              <Card className="group transition-all duration-300 hover:shadow-[0_0_25px_rgba(255,255,255,0.2)] hover:border-white/40 hover:scale-[1.01]">
                <CardHeader className="transition-colors duration-300 group-hover:bg-gradient-to-r group-hover:from-white/10 group-hover:to-transparent">
                  <CardTitle className="flex items-center gap-2 transition-colors duration-300 group-hover:text-white">
                    <DollarSign className="h-5 w-5" />
                    Execute Trade
                  </CardTitle>
                  <CardDescription className="transition-colors duration-300 group-hover:text-white/80">
                    Buy or sell {symbol.toUpperCase()} shares
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="buy" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 transition-all duration-300">
                      <TabsTrigger 
                        value="buy" 
                        className="transition-all duration-300 hover:bg-green-500/20 hover:text-white data-[state=active]:bg-green-500 data-[state=active]:text-white data-[state=active]:shadow-lg"
                      >
                        Buy
                      </TabsTrigger>
                      <TabsTrigger 
                        value="sell" 
                        className="transition-all duration-300 hover:bg-red-500/20 hover:text-white data-[state=active]:bg-red-500 data-[state=active]:text-white data-[state=active]:shadow-lg"
                      >
                        Sell
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="buy" className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label htmlFor="buy-quantity" className="transition-colors duration-300 group-hover:text-white/90">Quantity</Label>
                        <Input
                          id="buy-quantity"
                          type="number"
                          min="1"
                          placeholder="Enter number of shares"
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
                          className="transition-all duration-300 hover:border-white/50 hover:bg-white/5 focus:border-white focus:ring-white/30"
                        />
                      </div>
                      {quantity && parseInt(quantity) > 0 && (
                        <div className="rounded-lg bg-white/5 p-4 border border-white/10 transition-all duration-300 hover:bg-white/10 hover:border-white/30">
                          <p className="text-sm text-muted-foreground transition-colors duration-300 group-hover:text-white/80">Total Cost</p>
                          <p className="text-2xl font-bold transition-colors duration-300 group-hover:text-white">
                            ${(stockPrice * parseInt(quantity)).toFixed(2)}
                          </p>
                        </div>
                      )}
                      <Button
                        onClick={handleBuy}
                        disabled={loading || !quantity || parseInt(quantity) <= 0}
                        className="w-full transition-all duration-300 hover:shadow-[0_0_20px_rgba(34,197,94,0.4)] hover:scale-105 bg-green-600 hover:bg-green-500"
                      >
                        {loading ? (
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Processing...
                          </div>
                        ) : (
                          `Buy ${symbol.toUpperCase()}`
                        )}
                      </Button>
                    </TabsContent>

                    <TabsContent value="sell" className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label htmlFor="sell-quantity" className="transition-colors duration-300 group-hover:text-white/90">Quantity</Label>
                        <Input
                          id="sell-quantity"
                          type="number"
                          min="1"
                          placeholder="Enter number of shares"
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
                          className="transition-all duration-300 hover:border-white/50 hover:bg-white/5 focus:border-white focus:ring-white/30"
                        />
                      </div>
                      {quantity && parseInt(quantity) > 0 && (
                        <div className="rounded-lg bg-white/5 p-4 border border-white/10 transition-all duration-300 hover:bg-white/10 hover:border-white/30">
                          <p className="text-sm text-muted-foreground transition-colors duration-300 group-hover:text-white/80">Total Proceeds</p>
                          <p className="text-2xl font-bold transition-colors duration-300 group-hover:text-white">
                            ${(stockPrice * parseInt(quantity)).toFixed(2)}
                          </p>
                        </div>
                      )}
                      <Button
                        onClick={handleSell}
                        disabled={loading || !quantity || parseInt(quantity) <= 0}
                        className="w-full transition-all duration-300 hover:shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:scale-105 bg-red-600 hover:bg-red-500"
                      >
                        {loading ? (
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Processing...
                          </div>
                        ) : (
                          `Sell ${symbol.toUpperCase()}`
                        )}
                      </Button>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Trade;