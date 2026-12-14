import { LIMIT, validId, isMode, type Draft, type Row } from '../domain/project.ts';

// Optional UI preferences. Existing version 1 drafts infer them from labels.
export type EditorDraft = Draft & { showNames?: { parts: boolean; stock: boolean } };

export const projectKey = 'liner-cut:project';
export const themeKey = 'liner-cut:theme';
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

// Preserve even unfinished decimal fields. Only parse() can promote them to a Project.
function isDraft(d: EditorDraft) {
  const bounded = (s: string) => typeof s === 'string' && s.length <= LIMIT.paste;
  const ids = new Set<string>();
  const list = (items: Row<string>[], prefix: string) =>
    Array.isArray(items) &&
    items.length <= LIMIT.rows &&
    items.every((r) => {
      if (!r || typeof r.id !== 'string' || !validId(r.id) || r.id[0] !== prefix || ids.has(r.id))
        return false;
      ids.add(r.id);
      return bounded(r.length) && bounded(r.quantity) && bounded(r.label);
    });
  return (
    d &&
    (d.showNames === undefined ||
      (typeof d.showNames?.parts === 'boolean' && typeof d.showNames.stock === 'boolean')) &&
    isMode(d.mode) &&
    [d.standard, d.limit, d.kerf, d.start, d.end, d.threshold].every(bounded) &&
    list(d.parts, 'p') &&
    list(d.stock, 's')
  );
}
export function restore(store?: Store): EditorDraft | null | 'unavailable' | 'incompatible' {
  let raw: string | null;
  try {
    raw = (store ?? localStorage).getItem(projectKey);
  } catch {
    return 'unavailable';
  }
  if (raw === null) return null;
  try {
    if (raw.length > 1_000_000) return 'incompatible';
    const saved = JSON.parse(raw);
    if (saved.version === 1 && isDraft(saved.draft)) return saved.draft;
  } catch {
    return 'incompatible';
  }
  return 'incompatible';
}
export function save(draft: EditorDraft | null, store?: Store): boolean {
  try {
    const target = store ?? localStorage;
    if (!draft) target.removeItem(projectKey);
    else {
      const json = JSON.stringify({ version: 1, draft });
      if (json.length > 1_000_000 || !isDraft(draft)) return false;
      target.setItem(projectKey, json);
    }
    return true;
  } catch {
    return false;
  }
}
