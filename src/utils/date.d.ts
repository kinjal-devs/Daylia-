export function localDateKey(date: Date): string;
export function getWeek(today: Date): Array<{ day: string; date: string; number: number }>;
export function formatClassTime(value: string): string;
export function durationLabel(start: string, end: string): string;
export function classesForDate<T extends { day: string; start: string }>(classes: T[], date: Date): T[];
