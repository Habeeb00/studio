"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon, PlusCircle, ScanLine } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CATEGORIES, type CategoryKey, type Item } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Calendar } from "./ui/calendar";
import { cn } from "@/lib/utils";
import { ScanExpiryDialog } from "./scan-expiry-dialog";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  category: z.enum(Object.keys(CATEGORIES) as [CategoryKey, ...CategoryKey[]]),
  expiryDate: z.date(),
  consumptionTime: z.coerce.number().min(1, "Must be at least 1 day."),
});

type AddItemFormProps = {
  onAddItem: (item: Omit<Item, "id">) => void;
  setOpen: (open: boolean) => void;
};

export function AddItemForm({ onAddItem, setOpen }: AddItemFormProps) {
  const [isScannerOpen, setScannerOpen] = React.useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      consumptionTime: 7,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onAddItem(values);
    form.reset();
    setOpen(false);
  }

  const handleDateScanned = (date: Date) => {
    form.setValue("expiryDate", date, { shouldValidate: true });
    setScannerOpen(false);
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Item Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. Organic Milk" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(CATEGORIES).map(([key, { name }]) => (
                          <SelectItem key={key} value={key}>
                            {name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="expiryDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col pt-2">
                      <FormLabel className="mb-1.5">Expiry Date</FormLabel>
                      <div className="flex gap-2">
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date < new Date(new Date().setHours(0,0,0,0))
                              }
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                         <Button variant="outline" size="icon" type="button" onClick={() => setScannerOpen(true)}>
                           <ScanLine className="h-4 w-4" />
                           <span className="sr-only">Scan Expiry Date</span>
                         </Button>
                      </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
          </div>

          <FormField
              control={form.control}
              name="consumptionTime"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Typical Consumption (days)</FormLabel>
                  <FormControl>
                      <Input type="number" placeholder="e.g. 7" {...field} />
                  </FormControl>
                  <FormMessage />
                  </FormItem>
              )}
          />


          <Button type="submit" className="w-full">
            <PlusCircle />
            Add Item
          </Button>
        </form>
      </Form>
      <ScanExpiryDialog
        open={isScannerOpen}
        onOpenChange={setScannerOpen}
        onDateScanned={handleDateScanned}
      />
    </>
  );
}
