import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';

interface WatchlistItem {
  id: string;
  symbol: string;
  added_at: string;
}

const Watchlist = () => {
  const { user } = useAuth();
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSymbol, setNewSymbol] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchWatchlist = async () => {
      const { data } = await supabase
        .from('watchlist')
        .select('*')
        .eq('user_id', user.id)
        .order('added_at', { ascending: false });

      setWatchlist(data || []);
      setLoading(false);
    };

    fetchWatchlist();
  }, [user]);

  const addToWatchlist = async () => {
    if (!newSymbol.trim() || !user) return;

    setAdding(true);
    try {
      const { error } = await supabase.from('watchlist').insert({
        user_id: user.id,
        symbol: newSymbol.toUpperCase(),
      });

      if (error) {
        if (error.message.includes('duplicate')) {
          toast.error('Stock already in watchlist');
        } else {
          throw error;
        }
      } else {
        toast.success(`Added ${newSymbol.toUpperCase()} to watchlist`);
        setNewSymbol('');

        // Refresh watchlist
        const { data } = await supabase
          .from('watchlist')
          .select('*')
          .eq('user_id', user.id)
          .order('added_at', { ascending: false });

        setWatchlist(data || []);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to add to watchlist');
    } finally {
      setAdding(false);
    }
  };

  const removeFromWatchlist = async (id: string, symbol: string) => {
    try {
      await supabase.from('watchlist').delete().eq('id', id);
      toast.success(`Removed ${symbol} from watchlist`);
      setWatchlist(watchlist.filter((item) => item.id !== id));
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove from watchlist');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Watchlist</h1>
          <p className="text-muted-foreground">
            Keep track of stocks you're interested in
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Add Stock</CardTitle>
            <CardDescription>Enter a stock symbol to add to your watchlist</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="Enter stock symbol (e.g., AAPL)"
                value={newSymbol}
                onChange={(e) => setNewSymbol(e.target.value.toUpperCase())}
                onKeyPress={(e) => e.key === 'Enter' && addToWatchlist()}
              />
              <Button onClick={addToWatchlist} disabled={adding || !newSymbol.trim()}>
                <Plus className="h-4 w-4 mr-2" />
                {adding ? 'Adding...' : 'Add'}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Watchlist</CardTitle>
            <CardDescription>
              {watchlist.length === 0 ? 'No stocks in watchlist' : `${watchlist.length} stock${watchlist.length === 1 ? '' : 's'} tracked`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {watchlist.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>Your watchlist is empty.</p>
                <p className="mt-2">Add stocks above to start tracking them! 👀</p>
              </div>
            ) : (
              <div className="space-y-2">
                {watchlist.map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                    <div>
                      <p className="font-medium">{item.symbol}</p>
                      <p className="text-sm text-muted-foreground">
                        Added {new Date(item.added_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromWatchlist(item.id, item.symbol)}
                    >
                      <Trash2 className="h-4 w-4 text-danger" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Watchlist;