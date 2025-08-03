
"use client";

import * as React from "react";
import {
  Leaf,
  Plus,
  Search,
  Trash2,
  AlertTriangle,
  Lightbulb,
  Package,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { differenceInCalendarDays } from "date-fns";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import type { Item, CategoryKey } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { mockItems } from "@/data/mock-data";
import { getExpiryInfo, cn } from "@/lib/utils";
import CategoryIcon from "./category-icon";
import { AddItemForm } from "./add-item-form";
import { ExpiryAlertGenerator } from "./expiry-alert-generator";
import { useToast } from "@/hooks/use-toast";

type StatusFilter = "ALL" | "EXPIRING_SOON" | "EXPIRED";

export default function Dashboard() {
  const [items, setItems] = React.useState<Item[]>([]);
  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState<
    CategoryKey | "ALL"
  >("ALL");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("ALL");
  const [isAddItemDialogOpen, setAddItemDialogOpen] = React.useState(false);
  const [isSmartSuggestionOpen, setSmartSuggestionOpen] = React.useState(false);
  const [selectedItemForSuggestion, setSelectedItemForSuggestion] = React.useState<Item | null>(null);
  const { toast } = useToast();
  const [notificationsShown, setNotificationsShown] = React.useState(false);

  React.useEffect(() => {
    // In a real app, you'd fetch this data.
    // Sorting by expiry date ascending.
    const sortedItems = [...mockItems].sort((a, b) => a.expiryDate.getTime() - b.expiryDate.getTime());
    setItems(sortedItems);
  }, []);

  React.useEffect(() => {
    if (items.length > 0 && !notificationsShown) {
      const expiringSoonItems = items.filter(item => {
        const daysLeft = differenceInCalendarDays(item.expiryDate, new Date());
        return daysLeft >= 0 && daysLeft <= 2; // Notify for items expiring in 0, 1, or 2 days
      });

      if (expiringSoonItems.length > 0) {
        toast({
          title: "Expiry Reminder",
          description: `You have ${expiringSoonItems.length} item(s) expiring in the next 2 days. Check your list!`,
        });
      }
      setNotificationsShown(true);
    }
  }, [items, notificationsShown, toast]);

  const handleAddItem = (newItem: Omit<Item, "id">) => {
    const fullItem = { ...newItem, id: crypto.randomUUID() };
    const newItems = [...items, fullItem].sort((a,b) => a.expiryDate.getTime() - b.expiryDate.getTime());
    setItems(newItems);
  };

  const handleDeleteItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };
  
  const handleOpenSuggestion = (item: Item) => {
    setSelectedItemForSuggestion(item);
    setSmartSuggestionOpen(true);
  }

  const filteredItems = React.useMemo(() => {
    const now = new Date();
    return items
      .filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase())
      )
      .filter(
        (item) => categoryFilter === "ALL" || item.category === categoryFilter
      )
      .filter((item) => {
        if (statusFilter === 'ALL') return true;
        const daysLeft = differenceInCalendarDays(item.expiryDate, now);
        if (statusFilter === 'EXPIRING_SOON') return daysLeft >= 0 && daysLeft <= 3;
        if (statusFilter === 'EXPIRED') return daysLeft < 0;
        return true;
      });
  }, [items, search, categoryFilter, statusFilter]);

  const summary = React.useMemo(() => {
    const now = new Date();
    const expiringSoon = items.filter(item => {
        const diff = differenceInCalendarDays(item.expiryDate, now);
        return diff >= 0 && diff <= 3;
    }).length;
    const expired = items.filter(item => item.expiryDate < now).length;
    return { total: items.length, expiringSoon, expired };
  }, [items]);


  return (
    <TooltipProvider>
      <div className="container mx-auto p-4 md:p-8">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2">
            <Leaf className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold font-headline text-foreground">
              Fresh Alert
            </h1>
          </div>
          <Dialog open={isAddItemDialogOpen} onOpenChange={setAddItemDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[480px]">
              <DialogHeader>
                <DialogTitle>Add a New Item</DialogTitle>
              </DialogHeader>
              <AddItemForm onAddItem={handleAddItem} setOpen={setAddItemDialogOpen}/>
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid gap-4 md:grid-cols-3 mb-8">
            <Card onClick={() => setStatusFilter("ALL")} className={cn("cursor-pointer transition-all", statusFilter === 'ALL' && "ring-2 ring-primary")}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Items</CardTitle>
                    <Package className="h-4 w-4 text-muted-foreground"/>
                </CardHeader>
                <CardContent><div className="text-2xl font-bold">{summary.total}</div></CardContent>
            </Card>
            <Card onClick={() => setStatusFilter("EXPIRING_SOON")} className={cn("cursor-pointer transition-all", statusFilter === 'EXPIRING_SOON' && "ring-2 ring-primary")}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
                    <AlertTriangle className="h-4 w-4 text-warning" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold">{summary.expiringSoon}</div></CardContent>
            </Card>
            <Card onClick={() => setStatusFilter("EXPIRED")} className={cn("cursor-pointer transition-all", statusFilter === 'EXPIRED' && "ring-2 ring-primary")}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Expired Items</CardTitle>
                    <Trash2 className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent><div className="text-2xl font-bold">{summary.expired}</div></CardContent>
            </Card>
        </div>


        <Card>
          <CardContent className="p-4 md:p-6">
            <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
              <div className="relative w-full md:flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search for an item..."
                  className="pl-10 w-full"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Tabs
                defaultValue="ALL"
                onValueChange={(value) =>
                  setCategoryFilter(value as CategoryKey | "ALL")
                }
              >
                <TabsList className="grid grid-cols-4 sm:grid-cols-7 w-full md:w-auto">
                  <TabsTrigger value="ALL">All</TabsTrigger>
                  {Object.keys(CATEGORIES).map((key) => (
                    <TabsTrigger key={key} value={key}>
                      {CATEGORIES[key as CategoryKey].name}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>

            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px] hidden md:table-cell"></TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead className="hidden sm:table-cell">Category</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                  {filteredItems.length > 0 ? (
                    filteredItems.map((item) => {
                      const expiryInfo = getExpiryInfo(item.expiryDate);
                      const categoryInfo = CATEGORIES[item.category];
                      return (
                        <motion.tr
                          key={item.id}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0, x: -50 }}
                          transition={{ duration: 0.3 }}
                          className="hover:bg-primary/5"
                        >
                          <TableCell className="hidden md:table-cell">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <CategoryIcon name={categoryInfo.icon} className="h-5 w-5 text-primary"/>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            {item.name}
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            <Badge variant="secondary">{categoryInfo.name}</Badge>
                          </TableCell>
                          <TableCell>
                            <span className={expiryInfo.colorClass}>
                              {expiryInfo.label}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                             <Tooltip>
                               <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className="mr-2" onClick={() => handleOpenSuggestion(item)}>
                                    <Lightbulb className="h-4 w-4" />
                                    <span className="sr-only">Get Alert</span>
                                  </Button>
                                </TooltipTrigger>
                               <TooltipContent><p>Generate Smart Alert</p></TooltipContent>
                             </Tooltip>
                            
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" aria-label={`Delete ${item.name}`} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will permanently delete "{item.name}". This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteItem(item.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </TableCell>
                        </motion.tr>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">
                        No items found. Try adding some!
                      </TableCell>
                    </TableRow>
                  )}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        
        {selectedItemForSuggestion && (
            <Dialog open={isSmartSuggestionOpen} onOpenChange={setSmartSuggestionOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Generate Smart Expiry Alert</DialogTitle>
                    </DialogHeader>
                    <ExpiryAlertGenerator item={selectedItemForSuggestion}/>
                </DialogContent>
            </Dialog>
        )}
      </div>
    </TooltipProvider>
  );
}
