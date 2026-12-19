import revisions from './article-revisions.json';
import type { CollectionEntry } from 'astro:content';

// Store significant post-review edits by content path. Shallow deploys and local
// builds must agree, even when there is no Git history or the file mtimes change.
const edits: Record<string, string> = revisions;

type Article = CollectionEntry<'guides'> | CollectionEntry<'guidesEs'> | CollectionEntry<'updates'>;

export function modifiedDate(entry: Article): string {
  const fm = entry.data;
  const key = 'stage' in fm
    ? `${entry.collection === 'guidesEs' ? 'es/' : ''}${fm.stage}/${fm.slug}`
    : `updates/${fm.slug}`;
  const baseline = 'published_date' in fm && fm.published_date > fm.last_verified
    ? fm.published_date
    : fm.last_verified;
  const edit = edits[key];
  return edit && edit > baseline ? edit : baseline;
}
