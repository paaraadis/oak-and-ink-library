import { describe, expect, it } from 'vitest';
import { applySyncChanges, diffSyncDocuments, fromSyncDocument, toSyncDocument } from '@/lib/bookcaseSync';
import { createInitialBookcaseState } from '@/lib/storage';

describe('Private device sync merging', () => {
  it('retains edits to different books made separately on two devices', () => {
    const original = toSyncDocument(createInitialBookcaseState());
    const phone = structuredClone(original);
    const desktop = structuredClone(original);
    const phoneChanged = applySyncChanges(phone, [{ path: ['records', 'sk-carrie', 'notes'], value: 'Phone signed copy' }]);
    const desktopChanged = applySyncChanges(desktop, [{ path: ['records', 'sk-shining', 'notes'], value: 'Desktop jacket note' }]);
    const merged = applySyncChanges(phoneChanged, diffSyncDocuments(original, desktopChanged));
    const state = fromSyncDocument(merged);
    expect(state.records['sk-carrie']?.notes).toBe('Phone signed copy');
    expect(state.records['sk-shining']?.notes).toBe('Desktop jacket note');
  });

  it('applies latest saved changes for the same field without replacing other fields', () => {
    const original = toSyncDocument(createInitialBookcaseState());
    const first = applySyncChanges(original, [{ path: ['records', 'sk-carrie', 'notes'], value: 'First' }]);
    const second = applySyncChanges(first, [{ path: ['records', 'sk-carrie', 'notes'], value: 'Latest' }]);
    expect(fromSyncDocument(second).records['sk-carrie']?.notes).toBe('Latest');
    expect(fromSyncDocument(second).records['sk-carrie']?.status).toBe('placeholder');
  });

  it('preserves pending edits made while a sync request is in flight', () => {
    const sent = toSyncDocument(createInitialBookcaseState());
    const pending = applySyncChanges(sent, [{ path: ['records', 'sk-carrie', 'customSpineUrl'], value: 'data:image/jpeg;base64,phone' }]);
    const remote = applySyncChanges(sent, [{ path: ['records', 'sk-shining', 'notes'], value: 'Remote note' }]);
    const state = fromSyncDocument(applySyncChanges(remote, diffSyncDocuments(sent, pending)));
    expect(state.records['sk-carrie']?.customSpineUrl).toBe('data:image/jpeg;base64,phone');
    expect(state.records['sk-shining']?.notes).toBe('Remote note');
  });
});