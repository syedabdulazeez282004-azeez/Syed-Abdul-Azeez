import { format, isValid } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function safeFormat(date: Date | string | number | undefined | null, formatStr: string, fallback: string = '--:--'): string {
  if (!date) return fallback;
  const dateObj = new Date(date);
  if (!isValid(dateObj)) return fallback;
  return format(dateObj, formatStr);
}
