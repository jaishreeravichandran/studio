"use server";

import { generateMotivationalMessage, MotivationalMessageInput } from "@/ai/flows/personalized-motivational-messages";

export async function getMotivationalMessage(input: MotivationalMessageInput): Promise<{ message: string } | { error: string }> {
  try {
    const result = await generateMotivationalMessage(input);
    return result;
  } catch (error) {
    console.error("Error generating motivational message:", error);
    return { error: "Could not generate a motivational message. Please try again later." };
  }
}
