import type { CategoryId, CategoryMeta } from '../types/task';

export const CATEGORIES: readonly CategoryMeta[] = [
  { id: 'none', label: 'Без категории', shortLabel: 'Общее', colorVar: 'var(--ink-secondary)' },
  { id: 'work', label: 'Работа', shortLabel: 'Работа', colorVar: 'var(--cat-work)' },
  { id: 'personal', label: 'Личное', shortLabel: 'Личное', colorVar: 'var(--cat-personal)' },
  { id: 'home', label: 'Дом', shortLabel: 'Дом', colorVar: 'var(--cat-home)' },
  { id: 'ideas', label: 'Идеи', shortLabel: 'Идеи', colorVar: 'var(--cat-ideas)' },
] as const;

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = {
  none: CATEGORIES[0],
  work: CATEGORIES[1],
  personal: CATEGORIES[2],
  home: CATEGORIES[3],
  ideas: CATEGORIES[4],
};

export function isCategoryId(value: unknown): value is CategoryId {
  return value === 'none' || value === 'work' || value === 'personal' || value === 'home' || value === 'ideas';
}
