"use client";

import { cn } from "@/lib/utils";
import type { Day, DayStatus } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X, HelpCircle } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface ProgressGridProps {
  days: Day[];
  todayIndex: number;
  onLogDay: (dayNumber: number, status: DayStatus) => void;
}

const dayStyles: Record<DayStatus, string> = {
  pending: "bg-background border-dashed",
  successful: "bg-primary/20 border-primary",
  fallenOff: "bg-destructive/20 border-destructive",
};

const iconMap: Record<DayStatus, React.ReactNode> = {
  pending: <HelpCircle className="h-6 w-6 text-muted-foreground" />,
  successful: <Check className="h-6 w-6 text-primary" />,
  fallenOff: <X className="h-6 w-6 text-destructive" />,
};

const tooltipText: Record<DayStatus, string> = {
    pending: "Pending",
    successful: "Success!",
    fallenOff: "Slip-up",
};

function DayCell({ day, todayIndex, index, onLogDay }: { day: Day; todayIndex: number; index: number; onLogDay: (dayNumber: number, status: DayStatus) => void; }) {
  const isPastOrToday = index <= todayIndex;
  const canLog = isPastOrToday && day.status === 'pending';

  const content = (
    <Card
      className={cn(
        "h-full w-full transition-all duration-300 flex flex-col items-center justify-center relative aspect-square group",
        dayStyles[day.status],
        canLog && "hover:border-foreground/50 cursor-pointer",
        index === todayIndex && day.status === 'pending' && "ring-2 ring-accent ring-offset-2 ring-offset-background"
      )}
    >
      <div className="absolute top-1 left-2 text-xs font-bold text-muted-foreground">{day.day}</div>
      <div className="flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
        {iconMap[day.status]}
      </div>
    </Card>
  );

  const cell = (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="w-full h-full">{content}</div>
      </TooltipTrigger>
      <TooltipContent>
        <p>Day {day.day}: {tooltipText[day.status]}</p>
      </TooltipContent>
    </Tooltip>
  );

  if (canLog) {
    return (
      <Popover>
        <PopoverTrigger asChild>
          <div className="w-full h-full transform transition-transform duration-200 hover:scale-105 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
            {cell}
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" side="bottom" align="center">
          <div className="p-4 text-center">
            <p className="font-bold mb-2">Log Day {day.day}</p>
            <div className="flex gap-2 justify-center">
              <Button size="sm" onClick={() => onLogDay(day.day, 'successful')} className="bg-primary/90 hover:bg-primary">
                <Check className="mr-2 h-4 w-4" /> Success
              </Button>
              <Button size="sm" variant="destructive" onClick={() => onLogDay(day.day, 'fallenOff')}>
                <X className="mr-2 h-4 w-4" /> Slip-up
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  }

  return <div className="w-full h-full">{cell}</div>;
}


export function ProgressGrid({ days, todayIndex, onLogDay }: ProgressGridProps) {
  return (
    <TooltipProvider>
      <div className="grid grid-cols-7 md:grid-cols-10 gap-3">
        {days.map((day, index) => (
          <DayCell key={day.day} day={day} index={index} todayIndex={todayIndex} onLogDay={onLogDay} />
        ))}
      </div>
    </TooltipProvider>
  );
}
