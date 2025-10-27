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
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    const q = (body.q || '') as string; // search query
    const category = (body.category || 'business') as string;
    const pageSize = Math.min(parseInt(String(body.pageSize || '20'), 10) || 20, 100);

    const apiKey = Deno.env.get('NEWSAPI_KEY');
    if (!apiKey) {
      console.error('NEWSAPI_KEY not found');
      return new Response(
        JSON.stringify({ error: 'API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let url = '';
    const params = new URLSearchParams();
    params.set('pageSize', String(pageSize));
    params.set('apiKey', apiKey);

    if (q && q.trim().length > 0) {
      // Use the /everything endpoint for search queries
      url = `https://newsapi.org/v2/everything?${params.toString()}&q=${encodeURIComponent(q)}&language=en&sortBy=publishedAt`;
    } else {
      // Top headlines for a category
      params.set('category', category);
      params.set('language', 'en');
      // country optional — leaving out to get broader coverage
      url = `https://newsapi.org/v2/top-headlines?${params.toString()}`;
    }

    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) {
      console.error('NewsAPI response error', res.status);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch news' }),
        { status: res.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await res.json();

    // Normalize shape to match frontend's expectations
    const articles = Array.isArray(data.articles)
      ? data.articles.map((a: any) => ({
          title: a.title,
          description: a.description,
          content: a.content,
          author: a.author,
          publishedAt: a.publishedAt,
          source: { name: a.source?.name || 'Unknown' },
          url: a.url,
          urlToImage: a.urlToImage,
        }))
      : [];

    // sort by publishedAt desc
    articles.sort((a: any, b: any) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    return new Response(JSON.stringify({ articles }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    console.error('Error in get-news function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
