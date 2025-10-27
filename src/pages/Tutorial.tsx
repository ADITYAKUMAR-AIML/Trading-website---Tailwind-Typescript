import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, BookOpen, TrendingUp, DollarSign, Target, Award, CheckCircle } from 'lucide-react';

interface TutorialStep {
  id: number;
  title: string;
  description: string;
  videoId: string;
  thumbnail: string;
  duration: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  category: 'Basics' | 'Analysis' | 'Strategy' | 'Risk Management';
}

interface TutorialProgress {
  completedTutorials: number[];
  totalWatchTime: number; // in minutes
  lastWatched: number | null;
}

const Tutorial = () => {
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [progress, setProgress] = useState<TutorialProgress>({
    completedTutorials: [],
    totalWatchTime: 0,
    lastWatched: null
  });

  // Load progress from localStorage on component mount
  useEffect(() => {
    const savedProgress = localStorage.getItem('tutorialProgress');
    if (savedProgress) {
      try {
        const parsedProgress = JSON.parse(savedProgress);
        console.log('📚 Loading tutorial progress from localStorage:', parsedProgress);
        setProgress(parsedProgress);
      } catch (error) {
        console.error('❌ Error parsing tutorial progress from localStorage:', error);
        // Reset to default if parsing fails
        setProgress({
          completedTutorials: [],
          totalWatchTime: 0,
          lastWatched: null
        });
      }
    } else {
      console.log('📚 No tutorial progress found in localStorage, starting fresh');
    }
  }, []);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('tutorialProgress', JSON.stringify(progress));
  }, [progress]);

  // Function to mark tutorial as completed
  const markTutorialCompleted = (tutorialId: number) => {
    console.log('📚 Marking tutorial as completed:', tutorialId);
    console.log('📚 Current completed tutorials:', progress.completedTutorials);
    
    if (!progress.completedTutorials.includes(tutorialId)) {
      const tutorial = tutorialSteps.find(t => t.id === tutorialId);
      if (tutorial) {
        // Parse duration to get minutes
        const durationParts = tutorial.duration.split(':');
        const minutes = parseInt(durationParts[0]) + (parseInt(durationParts[1]) / 60);
        
        console.log('📚 Adding tutorial to completed list:', {
          tutorialId,
          tutorialTitle: tutorial.title,
          duration: tutorial.duration,
          minutes
        });
        
        setProgress(prev => {
          const newProgress = {
            ...prev,
            completedTutorials: [...prev.completedTutorials, tutorialId],
            totalWatchTime: prev.totalWatchTime + minutes,
            lastWatched: tutorialId
          };
          console.log('📚 New progress state:', newProgress);
          return newProgress;
        });
      }
    } else {
      console.log('📚 Tutorial already completed:', tutorialId);
    }
  };

  // Function to reset tutorial progress
  const resetTutorialProgress = () => {
    console.log('📚 Resetting tutorial progress');
    setProgress({
      completedTutorials: [],
      totalWatchTime: 0,
      lastWatched: null
    });
    localStorage.removeItem('tutorialProgress');
    console.log('📚 Tutorial progress reset complete');
  };

  // Function to debug current localStorage state
  const debugLocalStorage = () => {
    const savedProgress = localStorage.getItem('tutorialProgress');
    console.log('📚 Current localStorage tutorialProgress:', savedProgress);
    if (savedProgress) {
      try {
        const parsed = JSON.parse(savedProgress);
        console.log('📚 Parsed progress:', parsed);
      } catch (error) {
        console.error('📚 Error parsing localStorage:', error);
      }
    }
  };

  // Function to handle video completion (simulated for demo)
  const handleVideoComplete = () => {
    if (selectedStep) {
      console.log('📚 Video completion button clicked for tutorial:', selectedStep);
      markTutorialCompleted(selectedStep);
      // Close the video modal after completion
      setTimeout(() => {
        setSelectedStep(null);
      }, 2000);
    }
  };

  // Calculate current level based on completed tutorials
  const getCurrentLevel = () => {
    const completed = progress.completedTutorials.length;
    if (completed === 0) return 'Beginner';
    if (completed <= 2) return 'Beginner';
    if (completed <= 3) return 'Intermediate';
    return 'Advanced';
  };

  // Get next tutorial to watch
  const getNextTutorial = () => {
    const completed = progress.completedTutorials;
    for (let i = 1; i <= tutorialSteps.length; i++) {
      if (!completed.includes(i)) {
        return i;
      }
    }
    return null; // All tutorials completed
  };

  const tutorialSteps: TutorialStep[] = [
    {
      id: 1,
      title: "How To Start Trading Stocks As A Complete Beginner - part 1",
      description: "Learn the fundamentals of stock trading, including what stocks are, how markets work, and basic terminology every trader should know.",
      videoId: "i5OZQQWj5-I",
      thumbnail: "https://img.youtube.com/vi/i5OZQQWj5-I/maxresdefault.jpg",
      duration: "5:19",
      difficulty: "Beginner",
      category: "Basics"
    },
    {
      id: 2,
      title: "How To Start Trading Stocks As A Complete Beginner - part 2",
      description: "Dive deeper into market mechanics, order types, and how to read stock charts effectively.",
      videoId: "I9unIJnobQU",
      thumbnail: "https://img.youtube.com/vi/I9unIJnobQU/maxresdefault.jpg",
      duration: "8:38",
      difficulty: "Beginner",
      category: "Basics"
    },
    {
      id: 3,
      title: "How To Start Trading Stocks As A Complete Beginner - part 3",
      description: "Learn how to analyze price charts, identify trends, and use technical indicators to make informed trading decisions.",
      videoId: "I9unIJnobQU",
      thumbnail: "https://img.youtube.com/vi/I9unIJnobQU/maxresdefault.jpg",
      duration: "7:51",
      difficulty: "Intermediate",
      category: "Analysis"
    },
    {
      id: 4,
      title: "How To Start Trading Stocks As A Complete Beginner - part 4",
      description: "Master the art of protecting your capital with proper position sizing, stop losses, and portfolio diversification.",
      videoId: "LALSCcgJCPc",
      thumbnail: "https://img.youtube.com/vi/LALSCcgJCPc/maxresdefault.jpg",
      duration: "9:38",
      difficulty: "Intermediate",
      category: "Risk Management"
    },
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'Advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Basics': return <BookOpen className="h-4 w-4" />;
      case 'Analysis': return <TrendingUp className="h-4 w-4" />;
      case 'Strategy': return <Target className="h-4 w-4" />;
      case 'Risk Management': return <DollarSign className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Trading Tutorial Center</h1>
            <p className="text-muted-foreground">
              Master stock trading with our comprehensive video tutorials and hands-on practice
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={debugLocalStorage}
              variant="outline"
              size="sm"
              className="text-blue-600 hover:text-blue-700"
            >
              Debug
            </Button>
            <Button 
              onClick={resetTutorialProgress}
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700"
            >
              Reset Progress
            </Button>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tutorials Completed</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress.completedTutorials.length}/4</div>
              <p className="text-xs text-muted-foreground">
                {progress.completedTutorials.length === 0 ? 'Start your learning journey' : 
                 progress.completedTutorials.length === 4 ? 'All tutorials completed! 🎉' :
                 `${4 - progress.completedTutorials.length} more to go`}
              </p>
              {process.env.NODE_ENV === 'development' && (
                <p className="text-xs text-gray-400 mt-1">
                  Debug: {JSON.stringify(progress.completedTutorials)}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Watch Time</CardTitle>
              <Play className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {progress.totalWatchTime >= 60 ? (
                  <>
                    {Math.floor(progress.totalWatchTime / 60)}h {Math.floor(progress.totalWatchTime % 60)}m {Math.round(((progress.totalWatchTime % 60) % 1) * 60)}s
                  </>
                ) : (
                  <>
                    {Math.floor(progress.totalWatchTime)}m {Math.round((progress.totalWatchTime % 1) * 60)}s
                  </>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {progress.totalWatchTime === 0 ? 'Keep learning!' : 'Great progress!'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Level</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{getCurrentLevel()}</div>
              <p className="text-xs text-muted-foreground">
                {progress.completedTutorials.length === 0 ? 'Ready to start' : 
                 progress.completedTutorials.length === 4 ? 'Master level!' : 'Keep progressing'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Next Tutorial</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {getNextTutorial() ? `#${getNextTutorial()}` : 'All Done!'}
              </div>
              <p className="text-xs text-muted-foreground">
                {getNextTutorial() ? 
                  tutorialSteps.find(t => t.id === getNextTutorial())?.title.split(' - ')[0] || 'Next tutorial' :
                  'Congratulations! 🎉'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tutorial Content */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="basics">Basics</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="strategy">Strategy</TabsTrigger>
            <TabsTrigger value="risk">Risk</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {tutorialSteps.map((step) => (
                <Card key={step.id} className={`cursor-pointer hover:shadow-lg transition-shadow ${progress.completedTutorials.includes(step.id) ? 'ring-2 ring-green-500' : ''}`}>
                  <CardHeader>
                    <div className="relative">
                      <img
                        src={step.thumbnail}
                        alt={step.title}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
                        {step.duration}
                      </div>
                      <div className="absolute top-2 left-2">
                        <Badge className={getDifficultyColor(step.difficulty)}>
                          {step.difficulty}
                        </Badge>
                      </div>
                      {progress.completedTutorials.includes(step.id) && (
                        <div className="absolute top-2 right-2">
                          <CheckCircle className="h-6 w-6 text-green-500 bg-white rounded-full" />
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-lg">{step.title}</CardTitle>
                    <CardDescription>{step.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {getCategoryIcon(step.category)}
                        {step.category}
                      </div>
                      <Button 
                        onClick={() => setSelectedStep(step.id)}
                        size="sm"
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Watch
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="basics" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {tutorialSteps.filter(step => step.category === 'Basics').map((step) => (
                <Card key={step.id} className={`cursor-pointer hover:shadow-lg transition-shadow ${progress.completedTutorials.includes(step.id) ? 'ring-2 ring-green-500' : ''}`}>
                  <CardHeader>
                    <div className="relative">
                      <img
                        src={step.thumbnail}
                        alt={step.title}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
                        {step.duration}
                      </div>
                      {progress.completedTutorials.includes(step.id) && (
                        <div className="absolute top-2 right-2">
                          <CheckCircle className="h-6 w-6 text-green-500 bg-white rounded-full" />
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-lg">{step.title}</CardTitle>
                    <CardDescription>{step.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      onClick={() => setSelectedStep(step.id)}
                      size="sm"
                      className="w-full"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Watch Tutorial
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Similar content for other tabs */}
          <TabsContent value="analysis" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {tutorialSteps.filter(step => step.category === 'Analysis').map((step) => (
                <Card key={step.id} className={`cursor-pointer hover:shadow-lg transition-shadow ${progress.completedTutorials.includes(step.id) ? 'ring-2 ring-green-500' : ''}`}>
                  <CardHeader>
                    <div className="relative">
                      <img
                        src={step.thumbnail}
                        alt={step.title}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
                        {step.duration}
                      </div>
                      {progress.completedTutorials.includes(step.id) && (
                        <div className="absolute top-2 right-2">
                          <CheckCircle className="h-6 w-6 text-green-500 bg-white rounded-full" />
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-lg">{step.title}</CardTitle>
                    <CardDescription>{step.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      onClick={() => setSelectedStep(step.id)}
                      size="sm"
                      className="w-full"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Watch Tutorial
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="strategy" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {tutorialSteps.filter(step => step.category === 'Strategy').map((step) => (
                <Card key={step.id} className={`cursor-pointer hover:shadow-lg transition-shadow ${progress.completedTutorials.includes(step.id) ? 'ring-2 ring-green-500' : ''}`}>
                  <CardHeader>
                    <div className="relative">
                      <img
                        src={step.thumbnail}
                        alt={step.title}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
                        {step.duration}
                      </div>
                      {progress.completedTutorials.includes(step.id) && (
                        <div className="absolute top-2 right-2">
                          <CheckCircle className="h-6 w-6 text-green-500 bg-white rounded-full" />
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-lg">{step.title}</CardTitle>
                    <CardDescription>{step.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      onClick={() => setSelectedStep(step.id)}
                      size="sm"
                      className="w-full"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Watch Tutorial
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="risk" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {tutorialSteps.filter(step => step.category === 'Risk Management').map((step) => (
                <Card key={step.id} className={`cursor-pointer hover:shadow-lg transition-shadow ${progress.completedTutorials.includes(step.id) ? 'ring-2 ring-green-500' : ''}`}>
                  <CardHeader>
                    <div className="relative">
                      <img
                        src={step.thumbnail}
                        alt={step.title}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
                        {step.duration}
                      </div>
                      {progress.completedTutorials.includes(step.id) && (
                        <div className="absolute top-2 right-2">
                          <CheckCircle className="h-6 w-6 text-green-500 bg-white rounded-full" />
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-lg">{step.title}</CardTitle>
                    <CardDescription>{step.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      onClick={() => setSelectedStep(step.id)}
                      size="sm"
                      className="w-full"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Watch Tutorial
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Video Player Modal */}
        {selectedStep && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">
                  {tutorialSteps.find(s => s.id === selectedStep)?.title}
                </h3>
                <Button 
                  variant="outline" 
                  onClick={() => setSelectedStep(null)}
                >
                  Close
                </Button>
              </div>
              <div className="aspect-video">
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${tutorialSteps.find(s => s.id === selectedStep)?.videoId}?autoplay=1`}
                  title={tutorialSteps.find(s => s.id === selectedStep)?.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="rounded-lg"
                ></iframe>
              </div>
              <div className="mt-4">
                <p className="text-muted-foreground mb-4">
                  {tutorialSteps.find(s => s.id === selectedStep)?.description}
                </p>
                {!progress.completedTutorials.includes(selectedStep) && (
                  <Button 
                    onClick={handleVideoComplete}
                    className="w-full"
                    variant="default"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Mark as Completed
                  </Button>
                )}
                {progress.completedTutorials.includes(selectedStep) && (
                  <div className="flex items-center justify-center text-green-600 font-medium">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Tutorial Completed!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Tutorial;


