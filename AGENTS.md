<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project Architecture

- **Local-first bookcase state:** Hydrate localStorage in useEffect and retain JSON backups; optional Cloud sync uses a private cryptographically random device link, not accounts or a login flow.
- **Installable PWA:** Maintain manifest-only iPhone home-screen support (`public/manifest.webmanifest`, icons in `public/`, and Apple meta links in `src/routes/__root.tsx`) without adding a service worker.

- Store uploaded spine photos separately and give them priority over the artwork-based default spine treatment; preserve uploads through edition changes and backups.
- Resolve legacy Bachman story IDs to one omnibus during restore, merging notes and deduplicating placements so existing local collections survive catalog changes.
- Retain distinct edition records even when they share artwork, and paginate edition lookup so paperback formats are not dropped.
- Exchange sync documents only through the key-verifying SQL function; direct table access stays denied, and only key hashes are stored.
- Normalize shelves by ID and send field-level differences against a persisted baseline to preserve separate-device edits and pending offline changes.

- Present unowned, unplaced books in a separate cover catalog grouped by author; filtered shelf views and filter controls use horizontal scrolling.
