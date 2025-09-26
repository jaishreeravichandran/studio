export type DayStatus = 'pending' | 'successful' | 'fallenOff';

export interface Day {
  day: number;
  status: DayStatus;
}

export interface Challenge {
  duration: number;
  rules: string;
  startDate: string; // ISO string
  days: Day[];
  savings: number;
}
