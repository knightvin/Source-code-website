import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export const GMB_CATEGORIES = [...Array.from({length: 11}, (_, i) => "gmb " + (i + 1)), "gmb tri"];

export const CATEGORY_COLORS: Record<string, string> = {
    'gmb 1': 'bg-rose-500 dark:bg-rose-600',
    'gmb 2': 'bg-orange-500 dark:bg-orange-600',
    'gmb 3': 'bg-amber-500 dark:bg-amber-600',
    'gmb 4': 'bg-yellow-500 dark:bg-yellow-600',
    'gmb 5': 'bg-lime-500 dark:bg-lime-600',
    'gmb 6': 'bg-green-500 dark:bg-green-600',
    'gmb 7': 'bg-emerald-500 dark:bg-emerald-600',
    'gmb 8': 'bg-teal-500 dark:bg-teal-600',
    'gmb 9': 'bg-cyan-500 dark:bg-cyan-600',
    'gmb 10': 'bg-blue-500 dark:bg-blue-600',
    'gmb 11': 'bg-indigo-500 dark:bg-indigo-600',
    'gmb tri': 'bg-fuchsia-500 dark:bg-fuchsia-600',
};

export const CATEGORY_TEXT_COLORS: Record<string, string> = {
    'gmb 1': 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/50',
    'gmb 2': 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800/50',
    'gmb 3': 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/50',
    'gmb 4': 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-800/50',
    'gmb 5': 'text-lime-600 dark:text-lime-400 bg-lime-50 dark:bg-lime-950/30 border-lime-200 dark:border-lime-800/50',
    'gmb 6': 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800/50',
    'gmb 7': 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/50',
    'gmb 8': 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800/50',
    'gmb 9': 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/30 border-cyan-200 dark:border-cyan-800/50',
    'gmb 10': 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/50',
    'gmb 11': 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800/50',
    'gmb tri': 'text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-50 dark:bg-fuchsia-950/30 border-fuchsia-200 dark:border-fuchsia-800/50',
};

export const CATEGORY_STROKE_COLORS: Record<string, string> = {
    'gmb 1': '#f43f5e',
    'gmb 2': '#f97316',
    'gmb 3': '#f59e0b',
    'gmb 4': '#eab308',
    'gmb 5': '#84cc16',
    'gmb 6': '#22c55e',
    'gmb 7': '#10b981',
    'gmb 8': '#14b8a6',
    'gmb 9': '#06b6d4',
    'gmb 10': '#3b82f6',
    'gmb 11': '#6366f1',
};
