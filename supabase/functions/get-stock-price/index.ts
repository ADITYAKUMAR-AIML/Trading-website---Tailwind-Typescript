import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { symbol } = await req.json();
    
    if (!symbol) {
      return new Response(
        JSON.stringify({ error: 'Symbol is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get('TWELVE_DATA_API_KEY');
    if (!apiKey) {
      console.error('TWELVE_DATA_API_KEY not found');
      return new Response(
        JSON.stringify({ error: 'API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Fetching price for symbol: ${symbol}`);

    // Fetch quote from Twelve Data API
    const response = await fetch(
      `https://api.twelvedata.com/quote?symbol=${symbol}&apikey=${apiKey}`
    );

    if (!response.ok) {
      console.error('Twelve Data API error:', response.status);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch stock data' }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    console.log('API Response:', data);

    // Check if we got valid data
    if (data.code === 400 || data.code === 404 || !data.close) {
      return new Response(
        JSON.stringify({ error: 'Stock not found or invalid symbol' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Calculate percentage change
    const price = parseFloat(data.close);
    const previousClose = parseFloat(data.previous_close || data.close);
    const change = previousClose !== 0 ? ((price - previousClose) / previousClose) * 100 : 0;

    return new Response(
      JSON.stringify({
        symbol: data.symbol,
        name: data.name,
        price: price,
        change: change.toFixed(2),
        open: parseFloat(data.open || 0),
        high: parseFloat(data.high || 0),
        low: parseFloat(data.low || 0),
        volume: parseInt(data.volume || 0),
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in get-stock-price function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});