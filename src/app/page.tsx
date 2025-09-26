"use client";

import { useChallenge } from '@/hooks/use-challenge';
import { ChallengeSetup } from '@/components/challenge-setup';
import { ChallengeDashboard } from '@/components/challenge-dashboard';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const { 
    challenge, 
    isLoaded, 
    startChallenge, 
    resetChallenge, 
    logDay, 
    updateSavings,
    todayIndex,
    daysCompleted,
    fallenOffDays 
  } = useChallenge();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <main>
      {challenge ? (
        <ChallengeDashboard 
          challenge={challenge}
          onLogDay={logDay}
          onUpdateSavings={updateSavings}
          onResetChallenge={resetChallenge}
          todayIndex={todayIndex}
          daysCompleted={daysCompleted}
          fallenOffDays={fallenOffDays}
        />
      ) : (
        <ChallengeSetup onStartChallenge={startChallenge} />
      )}
    </main>
  );
}
