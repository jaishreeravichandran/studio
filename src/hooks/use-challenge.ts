"use client";

import { useState, useEffect, useCallback } from 'react';
import type { Challenge, Day, DayStatus } from '@/lib/types';
import { differenceInDays } from 'date-fns';

const CHALLENGE_KEY = 'no-spend-challenge';

export function useChallenge() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedChallenge = localStorage.getItem(CHALLENGE_KEY);
      if (savedChallenge) {
        setChallenge(JSON.parse(savedChallenge));
      }
    } catch (error) {
      console.error("Failed to load challenge from localStorage", error);
      localStorage.removeItem(CHALLENGE_KEY);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    try {
      if (!isLoaded) return;
      if (challenge) {
        localStorage.setItem(CHALLENGE_KEY, JSON.stringify(challenge));
      } else {
        localStorage.removeItem(CHALLENGE_KEY);
      }
    } catch (error) {
      console.error("Failed to save challenge to localStorage", error);
    }
  }, [challenge, isLoaded]);

  const startChallenge = useCallback((duration: number, rules: string) => {
    const startDate = new Date().toISOString();
    const days: Day[] = Array.from({ length: duration }, (_, i) => ({
      day: i + 1,
      status: 'pending',
    }));
    setChallenge({ duration, rules, startDate, days, savings: 0 });
  }, []);

  const resetChallenge = useCallback(() => {
    setChallenge(null);
  }, []);

  const logDay = useCallback((dayNumber: number, status: DayStatus) => {
    setChallenge(prev => {
      if (!prev) return null;
      const newDays = prev.days.map(day =>
        day.day === dayNumber ? { ...day, status } : day
      );
      return { ...prev, days: newDays };
    });
  }, []);

  const updateSavings = useCallback((amount: number) => {
    if (isNaN(amount) || amount < 0) return;
    setChallenge(prev => prev ? { ...prev, savings: amount } : null);
  }, []);

  const todayIndex = challenge ? differenceInDays(new Date(), new Date(challenge.startDate)) : -1;

  const daysCompleted = challenge?.days.filter(d => d.status === 'successful').length ?? 0;
  const fallenOffDays = challenge?.days.filter(d => d.status === 'fallenOff').length ?? 0;

  return {
    challenge,
    isLoaded,
    startChallenge,
    resetChallenge,
    logDay,
    updateSavings,
    todayIndex,
    daysCompleted,
    fallenOffDays,
  };
}
