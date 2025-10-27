import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { TrendingUp, LineChart, Shield, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { BrandLoader } from '@/components/BrandLoader';

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  if (loading) {
    return <BrandLoader onAnimationComplete={() => setLoading(false)} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-background via-background to-muted">
      <header className="container flex h-16 items-center justify-between px-4 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-tr from-primary via-accent-1 to-accent-2 animate-fade-rotate-in">
            <TrendingUp className="h-6 w-6 text-primary-foreground" />
          </div>
          <div className="flex items-center gap-2 animate-slide-in-left">
            <span className="text-xl font-bold bg-gradient-to-r from-primary via-accent-1 to-accent-2 text-transparent bg-clip-text">
              TradienT
            </span>
          </div>
        </div>
        <div className="animate-slide-in-right">
          <Button onClick={() => navigate('/auth')} variant="outline">
            Sign In
          </Button>
        </div>
      </header>

      <main className="flex-1">
        <section className="container px-4 py-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mb-6 text-5xl font-bold tracking-tight lg:text-6xl animate-fade-in-up">
              Welcome to{' '}
              <span className="bg-gradient-to-r from-primary via-accent-1 to-accent-2 text-transparent bg-clip-text">
                TradienT
              </span>
            </h1>
            <p className="mb-8 text-xl text-muted-foreground animate-fade-in-up-delay">
              Master the markets with $100,000 virtual cash. Experience next-gen trading simulation
              designed to transform beginners into confident traders.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" onClick={() => navigate('/auth')} className="text-lg">
                Start Trading Free
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate('/auth')}>
                Learn More
              </Button>
            </div>
          </div>
        </section>

        <section className="container px-4 py-20 lg:px-8">
          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <LineChart className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Real Market Data</h3>
              <p className="text-muted-foreground">
                Trade with live stock prices from real markets. Get authentic trading experience.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
                <Shield className="h-8 w-8 text-success" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Zero Risk</h3>
              <p className="text-muted-foreground">
                Practice with virtual money. Learn from mistakes without financial consequences.
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/10">
                <Zap className="h-8 w-8 text-accent" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">Instant Start</h3>
              <p className="text-muted-foreground">
                Sign up in seconds and start trading immediately with your virtual portfolio.
              </p>
            </div>
          </div>
        </section>

        <section className="container px-4 py-20 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 p-8 text-center lg:p-12">
            <h2 className="mb-4 text-3xl font-bold">Ready to Start Your Trading Journey?</h2>
            <p className="mb-6 text-lg text-muted-foreground">
              Join thousands of traders practicing and improving their skills. Your $100,000 virtual portfolio awaits! 🚀
            </p>
            <Button size="lg" onClick={() => navigate('/auth')}>
              Get Started Now
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t py-6">
        <div className="container px-4 text-center text-sm text-muted-foreground lg:px-8">
          <p>© 2025 Trade Simulator. Educational purposes only.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
