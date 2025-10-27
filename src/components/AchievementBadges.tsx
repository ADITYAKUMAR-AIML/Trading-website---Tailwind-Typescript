import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Target, DollarSign, TrendingUp, Star, Award } from 'lucide-react';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  unlocked: boolean;
  unlockedAt?: Date;
  category: 'trading' | 'portfolio' | 'learning' | 'milestone';
}

interface AchievementBadgesProps {
  totalTrades: number;
  totalValue: number;
  totalPnl: number;
  completedTutorials: number;
}

const AchievementBadges = ({ totalTrades, totalValue, totalPnl, completedTutorials }: AchievementBadgesProps) => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  // Define all possible achievements
  const allAchievements: Achievement[] = [
    {
      id: 'first-trade',
      title: 'First Trade',
      description: 'Complete your first stock trade',
      icon: <Target className="h-6 w-6" />,
      unlocked: false,
      category: 'trading'
    },
    {
      id: 'ten-trades',
      title: 'Active Trader',
      description: 'Complete 10 trades',
      icon: <TrendingUp className="h-6 w-6" />,
      unlocked: false,
      category: 'trading'
    },
    {
      id: 'fifty-trades',
      title: 'Trading Veteran',
      description: 'Complete 50 trades',
      icon: <Trophy className="h-6 w-6" />,
      unlocked: false,
      category: 'trading'
    },
    {
      id: 'first-profit',
      title: 'First Profit',
      description: 'Make your first profit',
      icon: <DollarSign className="h-6 w-6" />,
      unlocked: false,
      category: 'portfolio'
    },
    {
      id: 'ten-k-profit',
      title: '$10k Profit',
      description: 'Achieve $10,000 in total profit',
      icon: <Star className="h-6 w-6" />,
      unlocked: false,
      category: 'portfolio'
    },
    {
      id: 'hundred-k-value',
      title: '$100k Portfolio',
      description: 'Build a $100,000 portfolio',
      icon: <Award className="h-6 w-6" />,
      unlocked: false,
      category: 'portfolio'
    },
    {
      id: 'first-tutorial',
      title: 'First Lesson',
      description: 'Complete your first tutorial',
      icon: <Target className="h-6 w-6" />,
      unlocked: false,
      category: 'learning'
    },
    {
      id: 'all-tutorials',
      title: 'Tutorial Master',
      description: 'Complete all tutorials',
      icon: <Trophy className="h-6 w-6" />,
      unlocked: false,
      category: 'learning'
    }
  ];

  // Check and unlock achievements based on current stats
  useEffect(() => {
    const checkAchievements = () => {
      setAchievements(prevAchievements => {
        return allAchievements.map(achievement => {
          let shouldUnlock = false;
          
          switch (achievement.id) {
            case 'first-trade':
              shouldUnlock = totalTrades >= 1;
              break;
            case 'ten-trades':
              shouldUnlock = totalTrades >= 10;
              break;
            case 'fifty-trades':
              shouldUnlock = totalTrades >= 50;
              break;
            case 'first-profit':
              shouldUnlock = totalPnl > 0;
              break;
            case 'ten-k-profit':
              shouldUnlock = totalPnl >= 10000;
              break;
            case 'hundred-k-value':
              shouldUnlock = totalValue >= 100000;
              break;
            case 'first-tutorial':
              shouldUnlock = completedTutorials >= 1;
              break;
            case 'all-tutorials':
              shouldUnlock = completedTutorials >= 4; // 4 tutorials total
              break;
            default:
              shouldUnlock = false;
          }

          // Check if this is a new unlock
          const existingAchievement = prevAchievements.find(a => a.id === achievement.id);
          const wasUnlocked = existingAchievement?.unlocked || false;
          const isNewUnlock = shouldUnlock && !wasUnlocked;

          return {
            ...achievement,
            unlocked: shouldUnlock,
            unlockedAt: isNewUnlock ? new Date() : existingAchievement?.unlockedAt
          };
        });
      });
    };

    checkAchievements();
  }, [totalTrades, totalValue, totalPnl, completedTutorials]);

  const unlockedAchievements = achievements.filter(a => a.unlocked);
  const lockedAchievements = achievements.filter(a => !a.unlocked);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'trading': return 'bg-blue-100 text-blue-800';
      case 'portfolio': return 'bg-green-100 text-green-800';
      case 'learning': return 'bg-purple-100 text-purple-800';
      case 'milestone': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-5 w-5" />
          Achievements
        </CardTitle>
        <CardDescription>
          {unlockedAchievements.length} of {achievements.length} achievements unlocked
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Unlocked Achievements */}
          {unlockedAchievements.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2 text-green-600">Unlocked ({unlockedAchievements.length})</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {unlockedAchievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-green-50 border border-green-200"
                  >
                    <div className="text-green-600">
                      {achievement.icon}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-sm text-green-800">
                        {achievement.title}
                      </div>
                      <div className="text-xs text-green-600">
                        {achievement.description}
                      </div>
                      {achievement.unlockedAt && (
                        <div className="text-xs text-green-500 mt-1">
                          Unlocked {achievement.unlockedAt.toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    <Badge className={getCategoryColor(achievement.category)}>
                      {achievement.category}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Locked Achievements */}
          {lockedAchievements.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2 text-gray-500">Locked ({lockedAchievements.length})</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {lockedAchievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200 opacity-60"
                  >
                    <div className="text-gray-400">
                      {achievement.icon}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-sm text-gray-500">
                        {achievement.title}
                      </div>
                      <div className="text-xs text-gray-400">
                        {achievement.description}
                      </div>
                    </div>
                    <Badge variant="secondary" className="opacity-60">
                      {achievement.category}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Progress Summary */}
          <div className="pt-4 border-t">
            <div className="text-sm text-muted-foreground">
              <div className="flex justify-between mb-1">
                <span>Progress</span>
                <span>{Math.round((unlockedAchievements.length / achievements.length) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(unlockedAchievements.length / achievements.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AchievementBadges;
