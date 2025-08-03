import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { differenceInCalendarDays } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getExpiryInfo(expiryDate: Date) {
  const today = new Date();
  const daysLeft = differenceInCalendarDays(expiryDate, today);

  if (daysLeft < 0) {
    return { daysLeft, label: `Expired ${Math.abs(daysLeft)}d ago`, colorClass: 'text-destructive font-medium' };
  }
  if (daysLeft === 0) {
    return { daysLeft, label: `Expires Today`, colorClass: 'text-warning font-medium' };
  }
  if (daysLeft <= 3) {
    return { daysLeft, label: `in ${daysLeft}d`, colorClass: 'text-warning' };
  }
  return { daysLeft, label: `in ${daysLeft}d`, colorClass: 'text-foreground/80' };
}
