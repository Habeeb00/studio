import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { differenceInCalendarDays } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getExpiryInfo(expiryDate: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  
  const daysLeft = differenceInCalendarDays(expiry, today);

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
