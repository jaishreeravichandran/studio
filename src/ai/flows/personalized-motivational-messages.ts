// src/ai/flows/personalized-motivational-messages.ts
'use server';

/**
 * @fileOverview Generates personalized motivational messages based on user progress and spending habits.
 *
 * - generateMotivationalMessage - A function that generates personalized motivational messages.
 * - MotivationalMessageInput - The input type for the generateMotivationalMessage function.
 * - MotivationalMessageOutput - The return type for the generateMotivationalMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MotivationalMessageInputSchema = z.object({
  challengeDuration: z.number().describe('The total duration of the no-spend challenge in days.'),
  daysCompleted: z.number().describe('The number of successful no-spend days completed.'),
  savings: z.number().describe('The total amount of money saved so far.'),
  fallenOffDays: z.number().describe('The number of days the user made a non-essential purchase.'),
  noSpendRules: z.string().describe('The user defined rules for the no-spend challenge.'),
});

export type MotivationalMessageInput = z.infer<typeof MotivationalMessageInputSchema>;

const MotivationalMessageOutputSchema = z.object({
  message: z.string().describe('A personalized motivational message for the user.'),
});

export type MotivationalMessageOutput = z.infer<typeof MotivationalMessageOutputSchema>;

export async function generateMotivationalMessage(input: MotivationalMessageInput): Promise<MotivationalMessageOutput> {
  return motivationalMessageFlow(input);
}

const analyzeUserInputTool = ai.defineTool({
  name: 'analyzeUserInput',
  description: 'Analyzes user input to determine the appropriate tone and motivational strategy for a personalized message. Consider the user\u2019s progress, setbacks, savings, and rules to tailor the message effectively.',
  inputSchema: MotivationalMessageInputSchema,
  outputSchema: z.object({
    tone: z.enum(['encouraging', 'firm', 'celebratory']).describe('The tone of the message: encouraging for setbacks, firm for complacency, celebratory for milestones.'),
    focus: z.enum(['progress', 'savings', 'rules']).describe('The main aspect to focus on: progress to highlight achievement, savings to emphasize financial benefits, rules to reinforce commitment.'),
  }),
},
async (input: MotivationalMessageInput) => {
  let tone: 'encouraging' | 'firm' | 'celebratory' = 'encouraging';
  let focus: 'progress' | 'savings' | 'rules' = 'progress';

  const progressPercentage = (input.daysCompleted / input.challengeDuration) * 100;

  if (input.fallenOffDays > 0 && progressPercentage < 25) {
    tone = 'encouraging';
    focus = 'progress';
  } else if (input.fallenOffDays > 0 && progressPercentage >= 25) {
    tone = 'firm';
    focus = 'rules';
  } else if (progressPercentage === 100) {
    tone = 'celebratory';
    focus = 'savings';
  } else {
    tone = 'encouraging';
    focus = 'progress';
  }

  return {
    tone,
    focus,
  };
});

const motivationalMessagePrompt = ai.definePrompt({
  name: 'motivationalMessagePrompt',
  tools: [analyzeUserInputTool],
  input: {schema: MotivationalMessageInputSchema},
  output: {schema: MotivationalMessageOutputSchema},
  prompt: `You are a motivational coach for a \"no-spend\" challenge app. Generate personalized motivational messages based on user progress and spending habits.  The LLM will invoke the analyzeUserInput tool to determine what the message should focus on, and it's tone, based on the users current challenge stats.

Challenge Duration: {{{challengeDuration}}} days
Days Completed: {{{daysCompleted}}}
Savings: {{{savings}}}
Fallen Off Days: {{{fallenOffDays}}}
No-Spend Rules: {{{noSpendRules}}}


Based on that, respond with a motivational message to keep them going.  The message should have the right tone, and focus on the right area, to keep the user on track.

`,//
});

const motivationalMessageFlow = ai.defineFlow(
  {
    name: 'motivationalMessageFlow',
    inputSchema: MotivationalMessageInputSchema,
    outputSchema: MotivationalMessageOutputSchema,
  },
  async input => {
    const {output} = await motivationalMessagePrompt(input);
    return output!;
  }
);
