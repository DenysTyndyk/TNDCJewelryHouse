import { useState } from 'react';
import type { AdminProductDetail, CategoryNode } from '../../types';

export type SectionProps = { token: string; product: AdminProductDetail; onSaved: () => Promise<void> };

export type CategoryOption = { id: number; name: string; label: string };

// Category tree → flat list for <select>, children indented with dashes
export function flattenCategories(nodes: CategoryNode[], depth = 0): CategoryOption[] {
  return nodes.flatMap((n) => [
    { id: n.id, name: n.name, label: `${'— '.repeat(depth)}${n.name}` },
    ...flattenCategories(n.children, depth + 1),
  ]);
}

// Same rule as IS_PUBLISHED on the backend
export const isPublished = (publishedAt: string | null) =>
  publishedAt !== null && new Date(publishedAt) <= new Date();

// <input type="datetime-local"> is local time without a zone; the API works in UTC
export function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export const fromLocalInput = (value: string) => (value ? new Date(value).toISOString() : null);

export const orNull = (value: string) => (value.trim() === '' ? null : value.trim());

// One place for "busy + error" around every API call of a section
export function useAction() {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<unknown>): Promise<boolean> {
    setError(null);
    setBusy(true);
    try {
      await action();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { error, setError, busy, run };
}
