import { useEffect, useState } from 'react';
import { Copy, Link2, RefreshCw, Unplug } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { useBookcaseSync } from '@/hooks/use-bookcase-sync';

export function DeviceSyncControls({ sync }: { sync: ReturnType<typeof useBookcaseSync> }) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (sync.incomingLink) setInput(sync.incomingLink); }, [sync.incomingLink]);
  async function perform(action: () => Promise<void>) {
    setBusy(true);
    try { await action(); }
    catch (err) { toast.error(err instanceof Error ? err.message : 'Could not connect this device.'); }
    finally { setBusy(false); }
  }
  const control = 'gold-control h-auto min-h-11 whitespace-normal px-3 py-2 text-base';
  return <section className="space-y-3 border-b border-gold/25 pb-4">
    <h3 className="font-gothic text-lg text-gold">Device Sync</h3>
    <p role="status" className="text-base text-gilded-muted">{sync.status}</p>
    {!sync.linked ? <>
      <p className="text-base text-gilded-muted">Start on your phone if it has your latest bookshelf, then open its private device link on your other devices.</p>
      <Button variant="ghost" disabled={busy} onClick={() => void perform(sync.start)} className={`${control} w-full`}><Link2 /> Enable Device Sync</Button>
    </> : <>
      <p className="text-base text-gilded-muted">Linked devices update while open and online. Edits to different books merge; the latest saved change wins for the same field.</p>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="ghost" className={control} onClick={() => void perform(async () => { await navigator.clipboard.writeText(sync.pairingLink); toast.success('Private device link copied.'); })}><Copy /> Copy Device Link</Button>
        <Button variant="ghost" className={control} onClick={() => void sync.syncNow()}><RefreshCw /> Sync Now</Button>
      </div>
      <p className="text-sm text-gilded-muted">Keep your device link private: anyone with it can view and edit your bookshelf. Keep a backup for recovery.</p>
      <Button variant="ghost" className={control} onClick={sync.disconnect}><Unplug /> Disconnect This Device</Button>
    </>}
    <label className="block space-y-1 text-base text-gilded-ink">
      <span>Link to an Existing Bookshelf</span>
      <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Paste private device link" className="gold-control w-full min-w-0 rounded-md px-3 py-2 text-base" />
    </label>
    <p className="text-sm text-gilded-muted">Joining replaces this device’s bookshelf with the linked one. Save a backup here first.</p>
    <Button variant="ghost" className={`${control} w-full`} disabled={busy || !input.trim()} onClick={() => void perform(async () => { await sync.join(input); setInput(''); toast.success('This device is now linked.'); })}><Link2 /> Join Linked Bookshelf</Button>
  </section>;
}