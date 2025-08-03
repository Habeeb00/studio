'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating personalized expiry alerts for food items.
 *
 * The flow takes an item name and its expiry date as input, and returns a personalized alert message.
 * @file
 * - generateExpiryAlert - A function that generates an expiry alert message.
 * - GenerateExpiryAlertInput - The input type for the generateExpiryAlert function.
 * - GenerateExpiryAlertOutput - The return type for the generateExpiryAlert function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateExpiryAlertInputSchema = z.object({
  itemName: z.string().describe('The name of the food item.'),
  expiryDate: z.string().describe('The expiry date of the food item (YYYY-MM-DD).'),
  daysBeforeNotification: z
    .number()
    .default(3)
    .describe('Number of days before expiry to send notification.'),
});
export type GenerateExpiryAlertInput = z.infer<typeof GenerateExpiryAlertInputSchema>;

const GenerateExpiryAlertOutputSchema = z.object({
  alertMessage: z.string().describe('The personalized expiry alert message.'),
});
export type GenerateExpiryAlertOutput = z.infer<typeof GenerateExpiryAlertOutputSchema>;

export async function generateExpiryAlert(input: GenerateExpiryAlertInput): Promise<GenerateExpiryAlertOutput> {
  return generateExpiryAlertFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateExpiryAlertPrompt',
  input: {schema: GenerateExpiryAlertInputSchema},
  output: {schema: GenerateExpiryAlertOutputSchema},
  prompt: `You are a helpful assistant that generates personalized expiry alert messages for food items.

  Item Name: {{{itemName}}}
  Expiry Date: {{{expiryDate}}}
  Days Before Notification: {{{daysBeforeNotification}}}

  Generate a friendly and helpful alert message to remind the user to use the item before it expires. The message should be personalized and encourage the user to take action to reduce food waste.
  Be concise, and limit to 1-2 sentences.
  `,
});

const generateExpiryAlertFlow = ai.defineFlow(
  {
    name: 'generateExpiryAlertFlow',
    inputSchema: GenerateExpiryAlertInputSchema,
    outputSchema: GenerateExpiryAlertOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
