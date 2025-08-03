'use server';

/**
 * @fileOverview This file defines a Genkit flow for extracting an expiry date from an image.
 * 
 * - extractExpiryDate - A function that takes an image and returns the expiry date.
 * - ExtractExpiryDateInput - The input type for the extractExpiryDate function.
 * - ExtractExpiryDateOutput - The return type for the extractExpiryDate function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExtractExpiryDateInputSchema = z.object({
  imageDataUri: z.string().describe(
    "An image of a product label, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  ),
});
export type ExtractExpiryDateInput = z.infer<typeof ExtractExpiryDateInputSchema>;

const ExtractExpiryDateOutputSchema = z.object({
  expiryDate: z.string().optional().describe('The extracted expiry date in YYYY-MM-DD format.'),
});
export type ExtractExpiryDateOutput = z.infer<typeof ExtractExpiryDateOutputSchema>;


export async function extractExpiryDate(input: ExtractExpiryDateInput): Promise<ExtractExpiryDateOutput> {
  return extractExpiryDateFlow(input);
}


const prompt = ai.definePrompt({
  name: 'extractExpiryDatePrompt',
  input: { schema: ExtractExpiryDateInputSchema },
  output: { schema: ExtractExpiryDateOutputSchema },
  prompt: `You are an expert at reading and extracting expiry dates from product packaging.
  
  Analyze the provided image and identify the expiry date.
  
  Return the date in YYYY-MM-DD format. If no date is found, return nothing for the expiryDate field.
  
  Today's date is ${new Date().toISOString().split('T')[0]} for context, which may help you disambiguate two-digit years (e.g., '25' is likely 2025, not 1925).

  Image: {{media url=imageDataUri}}
  `,
});

const extractExpiryDateFlow = ai.defineFlow(
  {
    name: 'extractExpiryDateFlow',
    inputSchema: ExtractExpiryDateInputSchema,
    outputSchema: ExtractExpiryDateOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    return output!;
  }
);
