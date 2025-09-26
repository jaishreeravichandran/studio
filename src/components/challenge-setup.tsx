"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Target } from "lucide-react";

const formSchema = z.object({
  duration: z.coerce.number().min(1, "Duration must be at least 1 day.").max(365, "Duration cannot exceed 365 days."),
  rules: z.string().min(10, "Please describe your rules in at least 10 characters.").max(500, "Rules are too long."),
});

interface ChallengeSetupProps {
  onStartChallenge: (duration: number, rules: string) => void;
}

export function ChallengeSetup({ onStartChallenge }: ChallengeSetupProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      duration: 30,
      rules: "Only buy absolute necessities like groceries and toiletries. No eating out, no new clothes, no entertainment subscriptions.",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onStartChallenge(values.duration, values.rules);
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="w-full max-w-lg shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary text-primary-foreground rounded-full p-3 w-fit mb-4">
            <Target className="h-8 w-8" />
          </div>
          <CardTitle className="text-3xl font-bold font-headline">Start Your No-Spend Challenge</CardTitle>
          <CardDescription>Define your goal and set the rules to begin your journey towards financial mindfulness.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Challenge Duration (in days)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 30" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rules"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your "No-Spend" Rules</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., No takeout, no new clothes..." {...field} rows={4} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full text-lg py-6" size="lg">
                Begin Challenge
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
