import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import type { BookcaseState } from '@/data/types';
import { applySyncChanges, diffSyncDocuments, fromSyncDocument, toSyncDocument, type SyncDocument } from '@/lib/bookcaseSync';
import { saveBookcaseState } from '@/lib/storage';

const SYNC_STORAGE = 'pams-bookshelf:device-sync';
const validKey = (key: string) => /^[a-f0-9]{64}$/.test(key);
export function readDeviceLink(input: string): string | null {
  const raw = input.trim();
  if (validKey(raw)) return raw;
  try {
    const key = new URLSearchParams(new URL(raw).hash.slice(1)).get('bookshelf');
    return key && validKey(key) ? key : null;
  } catch { return null; }
}
export function useBookcaseSync(state: BookcaseState, replaceState: (next: BookcaseState) => void) {
  const current = useRef(state);
  const replace = useRef(replaceState);
  current.current = state;
  replace.current = replaceState;
  const keyRef = useRef<string | null>(null);
  const baseline = useRef<SyncDocument | null>(null);
  const busy = useRef(false);
  const [linked, setLinked] = useState(false);
  const [status, setStatus] = useState('Local only');
  const [pairingLink, setPairingLink] = useState('');
  const [incomingLink, setIncomingLink] = useState('');

  function persist(key: string, doc: SyncDocument) {
    localStorage.setItem(SYNC_STORAGE, JSON.stringify({ key, baseline: doc }));
  }
  async function exchange(key: string, doc?: SyncDocument, changes = [] as ReturnType<typeof diffSyncDocuments>) {
    const { data, error } = await supabase.rpc('exchange_bookshelf', {
      p_key: key, p_changes: changes as unknown as Json,
      ...(doc ? { p_initial: doc as Json } : {}),
    });
    if (error) throw new Error('Could not connect to your online bookshelf. Your changes remain on this device.');
    if (!data || typeof data !== 'object' || Array.isArray(data) || !data['document'] || typeof data['document'] !== 'object' || Array.isArray(data['document'])) throw new Error('Could not read the online bookshelf.');
    return data['document'] as SyncDocument;
  }
  function activate(key: string, doc: SyncDocument) {
    persist(key, doc);
    keyRef.current = key;
    baseline.current = doc;
    setLinked(true);
    setStatus('Up to date');
    setPairingLink(`${window.location.origin}/#bookshelf=${key}`);
  }
  async function tick() {
    const key = keyRef.current;
    const base = baseline.current;
    if (!key || !base || busy.current) return;
    busy.current = true;
    const sent = toSyncDocument(current.current);
    try {
      const changes = diffSyncDocuments(base, sent);
      if (!navigator.onLine) { setStatus('Offline — changes saved here'); return; }
      setStatus('Syncing…');
      const remote = await exchange(key, undefined, changes);
      const pending = diffSyncDocuments(sent, toSyncDocument(current.current));
      const next = fromSyncDocument(applySyncChanges(remote, pending));
      baseline.current = remote;
      persist(key, remote);
      saveBookcaseState(next);
      if (JSON.stringify(toSyncDocument(current.current)) !== JSON.stringify(toSyncDocument(next))) {
        current.current = next;
        replace.current(next);
      }
      setStatus('Up to date');
    } catch { setStatus('Connection unavailable — changes saved here'); }
    finally { busy.current = false; }
  }
  useEffect(() => {
    const hash = window.location.hash;
    const incoming = readDeviceLink(`${window.location.origin}/${hash}`);
    if (incoming) {
      setIncomingLink(`${window.location.origin}/${hash}`);
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    try {
      const stored = JSON.parse(localStorage.getItem(SYNC_STORAGE) ?? 'null') as { key?: string; baseline?: SyncDocument } | null;
      if (stored?.key && validKey(stored.key) && stored.baseline) activate(stored.key, stored.baseline);
    } catch { setStatus('Local only'); }
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void tick(); }, 8000);
    const wake = () => { if (document.visibilityState === 'visible') void tick(); };
    window.addEventListener('online', wake);
    document.addEventListener('visibilitychange', wake);
    return () => { clearInterval(timer); window.removeEventListener('online', wake); document.removeEventListener('visibilitychange', wake); };
  }, []);
  useEffect(() => {
    if (!linked) return;
    const timer = setTimeout(() => void tick(), 750);
    return () => clearTimeout(timer);
  }, [state, linked]);

  async function start() {
    if (busy.current) return;
    busy.current = true;
    setStatus('Connecting…');
    try {
      const bytes = crypto.getRandomValues(new Uint8Array(32));
      const key = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
      const doc = await exchange(key, toSyncDocument(current.current));
      activate(key, doc);
    } catch (error) { setStatus('Local only'); throw error; }
    finally { busy.current = false; }
  }
  async function join(input: string) {
    const key = readDeviceLink(input);
    if (!key) throw new Error('Please paste a complete private device link.');
    if (busy.current) throw new Error('Please wait for the current connection to finish.');
    busy.current = true;
    try {
      const doc = await exchange(key);
      const next = fromSyncDocument(doc);
      // Preserve the previous local collection before an explicit join replaces it.
      localStorage.setItem('pams-bookshelf:before-device-link', JSON.stringify(current.current));
      saveBookcaseState(next);
      current.current = next;
      replace.current(next);
      activate(key, doc);
      setIncomingLink('');
    } finally { busy.current = false; }
  }
  function disconnect() {
    if (busy.current) return;
    keyRef.current = null;
    baseline.current = null;
    localStorage.removeItem(SYNC_STORAGE);
    setLinked(false); setPairingLink(''); setStatus('Local only');
  }
  return { linked, status, pairingLink, incomingLink, start, join, disconnect, syncNow: tick };
}
