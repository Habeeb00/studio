"use client"

import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { Lightbulb, Loader2, Sparkles } from "lucide-react";

import { generateExpiryAlert, type GenerateExpiryAlertOutput } from "@/ai/flows/generate-expiry-alert";
import type { Item } from "@/lib/types";
import { Button } from "./ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { Input } from "./ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { useToast } from "@/hooks/use-toast";


const formSchema = z.object({
  daysBeforeNotification: z.coerce.number().min(1, "Must be at least 1 day.").max(365),
});

type ExpiryAlertGeneratorProps = {
  item: Item;
}

export function ExpiryAlertGenerator({ item }: ExpiryAlertGeneratorProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateExpiryAlertOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      daysBeforeNotification: 3,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setResult(null);
    try {
      const alertResult = await generateExpiryAlert({
        itemName: item.name,
        expiryDate: format(item.expiryDate, "yyyy-MM-dd"),
        daysBeforeNotification: values.daysBeforeNotification,
      });
      setResult(alertResult);
    } catch (error) {
      console.error("Error generating alert:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not generate an alert. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
          <CardHeader>
              <CardTitle>Item Details</CardTitle>
          </CardHeader>
          <CardContent>
              <p><strong>Name:</strong> {item.name}</p>
              <p><strong>Expires on:</strong> {format(item.expiryDate, "PPP")}</p>
          </CardContent>
      </Card>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="daysBeforeNotification"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Notify me (days before expiry)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g. 3" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? <Loader2 className="animate-spin" /> : <Lightbulb />}
            Generate Alert
          </Button>
        </form>
      </Form>

      {loading && (
         <div className="flex items-center justify-center pt-4">
            <Loader2 className="animate-spin text-primary" size={24} />
            <p className="ml-2">Generating smart alert...</p>
         </div>
      )}

      {result && (
        <Alert className="mt-6 bg-primary/10">
          <Sparkles className="h-4 w-4 text-primary" />
          <AlertTitle>Your Personalized Alert!</AlertTitle>
          <AlertDescription>
            {result.alertMessage}
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
