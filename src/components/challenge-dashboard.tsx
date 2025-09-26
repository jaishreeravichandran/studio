"use client";

import { useState } from 'react';
import type { Challenge } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ProgressGrid } from './progress-grid';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { PiggyBank, CalendarDays, ScrollText, Bot, Sparkles, Loader2, X } from 'lucide-react';
import { getMotivationalMessage } from '@/app/actions';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';

interface ChallengeDashboardProps {
  challenge: Challenge;
  onLogDay: (dayNumber: number, status: 'successful' | 'fallenOff') => void;
  onUpdateSavings: (amount: number) => void;
  onResetChallenge: () => void;
  todayIndex: number;
  daysCompleted: number;
  fallenOffDays: number;
}

export function ChallengeDashboard({
  challenge,
  onLogDay,
  onUpdateSavings,
  onResetChallenge,
  todayIndex,
  daysCompleted,
  fallenOffDays,
}: ChallengeDashboardProps) {
  const [motivation, setMotivation] = useState<{ message: string; isGenerating: boolean; error?: string }>({
    message: 'Click "Get Motivation" for a personalized boost!',
    isGenerating: false,
  });

  const progressPercentage = challenge.duration > 0 ? (daysCompleted / challenge.duration) * 100 : 0;
  const daysLeft = challenge.duration - (todayIndex >= 0 ? todayIndex + 1 : 0);

  const handleGetMotivation = async () => {
    setMotivation({ message: '', isGenerating: true });
    const result = await getMotivationalMessage({
      challengeDuration: challenge.duration,
      daysCompleted,
      savings: challenge.savings,
      fallenOffDays,
      noSpendRules: challenge.rules,
    });

    if ('error' in result) {
      setMotivation({ message: '', isGenerating: false, error: result.error });
    } else {
      setMotivation({ message: result.message, isGenerating: false });
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold font-headline text-primary">No-Spend Challenge</h1>
          <p className="text-muted-foreground">Your journey to financial mindfulness.</p>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">End Challenge</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will delete all your challenge progress. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={onResetChallenge}>End Challenge</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Daily Progress</CardTitle>
              <CardDescription>Log your success or slip-ups for each day. Today is highlighted with a glowing ring.</CardDescription>
            </CardHeader>
            <CardContent>
              <ProgressGrid days={challenge.days} todayIndex={todayIndex} onLogDay={onLogDay} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Your Stats</CardTitle>
                <Badge variant="outline">{daysLeft > 0 ? `${daysLeft} days left` : 'Completed!'}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className='space-y-2'>
                 <div className="flex justify-between items-baseline">
                  <p className="text-sm font-medium">Overall Progress</p>
                  <p className="text-sm font-bold">{Math.round(progressPercentage)}%</p>
                </div>
                <Progress value={progressPercentage} aria-label={`${Math.round(progressPercentage)}% complete`} />
              </div>
              <div className="flex items-center justify-between p-3 bg-card rounded-lg border">
                <div className="flex items-center gap-3">
                  <CalendarDays className="h-6 w-6 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Successful Days</p>
                    <p className="text-2xl font-bold">{daysCompleted}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-right">
                  <div>
                    <p className="text-sm text-muted-foreground">Slip-up Days</p>
                    <p className="text-2xl font-bold">{fallenOffDays}</p>
                  </div>
                  <X className="h-6 w-6 text-destructive" />
                </div>
              </div>
               <div className="space-y-2">
                <Label htmlFor="savings" className="flex items-center gap-2"><PiggyBank className="h-5 w-5" /> Total Savings</Label>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-muted-foreground">$</span>
                  <Input 
                    id="savings" 
                    type="number" 
                    className="text-xl font-bold h-12"
                    value={challenge.savings} 
                    onChange={(e) => onUpdateSavings(Number(e.target.value))}
                    placeholder="0.00"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary/5">
             <CardHeader>
              <CardTitle className="flex items-center gap-2"><Bot className="h-6 w-6"/> AI Motivation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-center">
              {motivation.isGenerating ? (
                <div className="flex items-center justify-center h-24">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <p className="italic text-foreground/80 min-h-24">"{motivation.error || motivation.message}"</p>
              )}
               <Button onClick={handleGetMotivation} disabled={motivation.isGenerating} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                {motivation.isGenerating ? 'Generating...' : 'Get Motivation'}
                <Sparkles className="ml-2 h-4 w-4"/>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><ScrollText className="h-6 w-6" /> Your Rules</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{challenge.rules}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
