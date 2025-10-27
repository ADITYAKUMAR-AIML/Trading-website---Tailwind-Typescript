import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

interface Transaction {
  id: string;
  symbol: string;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  total_amount: number;
  created_at: string;
}

const Transactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchTransactions = async () => {
      const { data } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setTransactions(data || []);
      setLoading(false);
    };

    fetchTransactions();
  }, [user]);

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
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transaction History</h1>
          <p className="text-muted-foreground">
            View all your trading activity
          </p>
        </div>

        <Card className="bg-background/50 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl">All Transactions</CardTitle>
            <CardDescription className="text-base">
              {transactions.length === 0 ? 'No transactions yet' : `${transactions.length} total transaction${transactions.length === 1 ? '' : 's'}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {transactions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-lg">You haven't made any trades yet.</p>
                <p className="mt-2 text-sm">Head to the Trade page to get started! 📈</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {transactions.map((tx) => (
                  <div 
                    key={tx.id} 
                    className="flex items-center justify-between p-4 transition-all duration-200 hover:bg-white/5 hover:shadow-sm hover:border-l-4 border-l-transparent hover:border-l-primary cursor-pointer group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-full transition-all duration-200 group-hover:scale-110 ${
                        tx.type === 'buy' 
                          ? 'bg-success/20 group-hover:bg-success/30' 
                          : 'bg-danger/20 group-hover:bg-danger/30'
                      }`}>
                        {tx.type === 'buy' ? (
                          <ArrowDownRight className="h-6 w-6 text-success" />
                        ) : (
                          <ArrowUpRight className="h-6 w-6 text-danger" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <p className="font-semibold text-lg">{tx.symbol}</p>
                          <Badge 
                            variant={tx.type === 'buy' ? 'default' : 'destructive'} 
                            className={`
                              transition-all duration-200 group-hover:scale-105
                              ${tx.type === 'buy' 
                                ? 'bg-success text-white hover:bg-success/90' 
                                : 'bg-danger text-white hover:bg-danger/90'
                              }
                            `}
                          >
                            {tx.type.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {tx.quantity} shares @ ${parseFloat(tx.price.toString()).toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground/70">
                          {new Date(tx.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-semibold transition-all duration-200 group-hover:scale-105 ${
                        tx.type === 'buy' ? 'text-danger' : 'text-success'
                      }`}>
                        {tx.type === 'buy' ? '-' : '+'}${parseFloat(tx.total_amount.toString()).toFixed(2)}
                      </p>
                    </div>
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

export default Transactions;