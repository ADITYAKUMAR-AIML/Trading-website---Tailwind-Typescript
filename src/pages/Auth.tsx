import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { TrendingUp } from 'lucide-react';
import { z } from 'zod';

const signUpSchema = z.object({
  fullName: z.string().trim().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  email: z.string().trim().email('Invalid email address').max(255, 'Email must be less than 255 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const signInSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const Auth = () => {
  const navigate = useNavigate();
  const { signUp, signIn, user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  if (user) {
    navigate('/dashboard');
    return null;
  }

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      fullName: formData.get('fullName') as string,
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      confirmPassword: formData.get('confirmPassword') as string,
    };

    try {
      const validatedData = signUpSchema.parse(data);
      const { error } = await signUp(validatedData.email, validatedData.password, validatedData.fullName);

      if (error) {
        if (error.message.includes('already registered')) {
          toast.error('This email is already registered. Please sign in instead.');
        } else {
          toast.error(error.message || 'Failed to sign up');
        }
      } else {
        toast.success('Welcome! Your account has been created with $100,000 virtual cash 🎉');
        navigate('/dashboard');
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error('An error occurred during sign up');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
    };

    try {
      const validatedData = signInSchema.parse(data);
      const { error } = await signIn(validatedData.email, validatedData.password);

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          toast.error('Invalid email or password');
        } else {
          toast.error(error.message || 'Failed to sign in');
        }
      } else {
        toast.success('Welcome back! 📈');
        navigate('/dashboard');
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      } else {
        toast.error('An error occurred during sign in');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md group transition-all duration-300 hover:shadow-[0_0_25px_rgba(255,255,255,0.3)] hover:border-white/50 hover:scale-[1.02]">
        <CardHeader className="space-y-1 text-center transition-colors duration-300 group-hover:bg-gradient-to-b group-hover:from-white/10 group-hover:to-transparent">
          <div className="flex items-center justify-center mb-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary transition-all duration-300 group-hover:shadow-[0_0_15px_rgba(255,255,255,0.5)] group-hover:scale-110">
              <TrendingUp className="h-6 w-6 text-primary-foreground transition-colors duration-300 group-hover:text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold transition-colors duration-300 group-hover:text-white">
            Trade Simulator
          </CardTitle>
          <CardDescription className="transition-colors duration-300 group-hover:text-white/80">
            Practice trading with virtual money. Start your journey here! 🚀
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 transition-all duration-300">
              <TabsTrigger 
                value="signin" 
                className="transition-all duration-300 hover:bg-white/20 hover:text-white data-[state=active]:bg-white/30 data-[state=active]:text-white"
              >
                Sign In
              </TabsTrigger>
              <TabsTrigger 
                value="signup" 
                className="transition-all duration-300 hover:bg-white/20 hover:text-white data-[state=active]:bg-white/30 data-[state=active]:text-white"
              >
                Sign Up
              </TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signin-email" className="transition-colors duration-300 group-hover:text-white/90">
                    Email
                  </Label>
                  <Input
                    id="signin-email"
                    name="email"
                    type="email"
                    placeholder="your@email.com"
                    required
                    autoComplete="email"
                    className="transition-all duration-300 hover:border-white/50 hover:bg-white/5 focus:border-white focus:ring-white/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signin-password" className="transition-colors duration-300 group-hover:text-white/90">
                    Password
                  </Label>
                  <Input
                    id="signin-password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    autoComplete="current-password"
                    className="transition-all duration-300 hover:border-white/50 hover:bg-white/5 focus:border-white focus:ring-white/30"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full transition-all duration-300 hover:bg-white hover:text-primary hover:shadow-[0_0_15px_rgba(255,255,255,0.4)] hover:scale-105"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name" className="transition-colors duration-300 group-hover:text-white/90">
                    Full Name
                  </Label>
                  <Input
                    id="signup-name"
                    name="fullName"
                    type="text"
                    placeholder="John Doe"
                    required
                    autoComplete="name"
                    className="transition-all duration-300 hover:border-white/50 hover:bg-white/5 focus:border-white focus:ring-white/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email" className="transition-colors duration-300 group-hover:text-white/90">
                    Email
                  </Label>
                  <Input
                    id="signup-email"
                    name="email"
                    type="email"
                    placeholder="your@email.com"
                    required
                    autoComplete="email"
                    className="transition-all duration-300 hover:border-white/50 hover:bg-white/5 focus:border-white focus:ring-white/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password" className="transition-colors duration-300 group-hover:text-white/90">
                    Password
                  </Label>
                  <Input
                    id="signup-password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    autoComplete="new-password"
                    className="transition-all duration-300 hover:border-white/50 hover:bg-white/5 focus:border-white focus:ring-white/30"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-confirm" className="transition-colors duration-300 group-hover:text-white/90">
                    Confirm Password
                  </Label>
                  <Input
                    id="signup-confirm"
                    name="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    required
                    autoComplete="new-password"
                    className="transition-all duration-300 hover:border-white/50 hover:bg-white/5 focus:border-white focus:ring-white/30"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full transition-all duration-300 hover:bg-white hover:text-primary hover:shadow-[0_0_15px_rgba(255,255,255,0.4)] hover:scale-105"
                  disabled={loading}
                >
                  {loading ? 'Creating account...' : 'Create Account ($100,000 Free!)'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;