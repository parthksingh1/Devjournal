/**
 * lib/utils.js — small helpers used across the app.
 *
 * `cn` merges Tailwind classes intelligently: later classes win over earlier
 * ones, and conflicting classes (e.g. two paddings) resolve cleanly. Use it
 * whenever you build a component that accepts a `className` prop.
 */

import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateInput) {
  const d = new Date(dateInput);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatRelative(dateInput) {
  const d = new Date(dateInput);
  const diffMs = Date.now() - d.getTime();
  const days = Math.floor(diffMs / 86400000);
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

export const DIFFICULTY_COLORS = {
  easy: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  medium: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
  hard: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
};
