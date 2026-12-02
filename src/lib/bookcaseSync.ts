import type { BookcaseState } from '@/data/types';
import { parseBackupJson } from '@/lib/storage';

export type SyncValue = null | string | number | boolean | SyncValue[] | { [key: string]: SyncValue };
export type SyncDocument = { [key: string]: SyncValue };
export type SyncChange = { path: string[]; value?: SyncValue; delete?: boolean };
const isObject = (value: SyncValue | undefined): value is SyncDocument => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
export function toSyncDocument(state: BookcaseState): SyncDocument {
  return JSON.parse(JSON.stringify({
    shelves: Object.fromEntries(state.shelves.map(shelf => [shelf.id, shelf])),
    shelf_order: state.shelves.map(shelf => shelf.id),
    records: state.records,
    trinkets: Object.fromEntries((state.customTrinkets ?? []).map(item => [item.id, item])),
    view_mode: state.viewMode,
  })) as SyncDocument;
}
export function fromSyncDocument(doc: SyncDocument): BookcaseState {
  const shelves = isObject(doc['shelves']) ? doc['shelves'] : {};
  const order = Array.isArray(doc['shelf_order']) ? doc['shelf_order'] : Object.keys(shelves);
  const ids = [...new Set([...order.filter((id): id is string => typeof id === 'string'), ...Object.keys(shelves)])];
  const state = parseBackupJson(JSON.stringify({
    version: 2, shelves: ids.map(id => shelves[id]).filter(Boolean), records: doc['records'] ?? {},
    customTrinkets: isObject(doc['trinkets']) ? Object.values(doc['trinkets']) : [], viewMode: doc['view_mode'],
  }));
  if (!state) throw new Error('This device link contains an unreadable bookshelf.');
  return state;
}
export function diffSyncDocuments(before: SyncDocument, after: SyncDocument): SyncChange[] {
  const changes: SyncChange[] = [];
  function walk(a: SyncValue | undefined, b: SyncValue | undefined, path: string[]) {
    if (JSON.stringify(a) === JSON.stringify(b)) return;
    if (isObject(a) && isObject(b)) {
      for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) walk(a[key], b[key], [...path, key]);
    } else if (b === undefined) changes.push({ path, delete: true });
    else changes.push({ path, value: b });
  }
  walk(before, after, []);
  return changes;
}
export function applySyncChanges(document: SyncDocument, changes: SyncChange[]): SyncDocument {
  const result = structuredClone(document);
  for (const change of changes) {
    let target = result;
    const leaf = change.path.at(-1);
    if (!leaf) continue;
    for (const part of change.path.slice(0, -1)) {
      const child = target[part];
      if (!isObject(child)) target[part] = {};
      const next = target[part];
      if (isObject(next)) target = next;
    }
    if (change.delete) delete target[leaf];
    else if (change.value !== undefined) target[leaf] = structuredClone(change.value);
  }
  return result;
}
