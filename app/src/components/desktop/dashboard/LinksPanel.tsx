import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { open } from '@tauri-apps/plugin-shell';
import { ExternalLink, Copy, Trash2 } from 'lucide-react';
import { addLink, listLinks, removeLink, type LinkItem } from '../../../services/linksStore';
import { copyToClipboard } from '../../../utils';

interface LinksPanelProps {
  category: string;
  categoryLabel: string;
}

// The t.me/https:// prefix is noise for a saved bot handle — show just the
// handle, while the full URL stays available via Open and Copy.
function displayLabel(url: string): string {
  const withoutProtocol = url.replace(/^https?:\/\//i, '');
  const withoutTmePrefix = withoutProtocol.replace(/^t\.me\//i, '@');
  return withoutTmePrefix || url;
}

export function LinksPanel({ category, categoryLabel }: LinksPanelProps) {
  const { t } = useTranslation();
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    let cancelled = false;
    void listLinks(category).then(result => {
      if (!cancelled) setLinks(result);
    });
    return () => { cancelled = true; };
  }, [category]);

  const handleAdd = useCallback(async () => {
    const url = draft.trim();
    if (!url) return;
    const next = await addLink(category, url);
    setLinks(next);
    setDraft('');
  }, [category, draft]);

  const handleRemove = useCallback(async (id: string) => {
    const next = await removeLink(category, id);
    setLinks(next);
  }, [category]);

  return (
    <div className="flex h-full flex-col overflow-y-auto p-4">
      <h1 className="mb-4 text-app-title font-semibold text-app-text">{categoryLabel}</h1>

      <div className="mb-4 flex gap-2">
        <input
          type="url"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') void handleAdd(); }}
          placeholder={t('common.links_add_placeholder')}
          className="quiet-control h-9 flex-1 border border-app-border bg-app-surface-sunken/50 px-3 text-ui text-app-text outline-none"
        />
        <button
          onClick={() => void handleAdd()}
          disabled={!draft.trim()}
          className="quiet-control flex h-9 items-center px-3 text-ui font-medium text-app-accent-contrast bg-app-accent disabled:opacity-50"
        >
          {t('common.links_add')}
        </button>
      </div>

      {links.length === 0 ? (
        <p className="text-ui text-app-text-secondary">{t('common.links_empty')}</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {links.map(link => (
            <li
              key={link.id}
              className="flex items-center gap-2 border border-app-border bg-app-surface px-3 py-2"
            >
              <span className="min-w-0 flex-1 truncate text-ui text-app-text" title={link.url}>{displayLabel(link.url)}</span>
              <button
                onClick={() => void copyToClipboard(link.url)}
                title={t('common.links_copy')}
                className="quiet-control p-1.5 text-app-text-secondary hover:text-app-text"
              >
                <Copy className="h-4 w-4" />
              </button>
              <button
                onClick={() => void open(link.url)}
                title={t('common.links_open')}
                className="quiet-control p-1.5 text-app-text-secondary hover:text-app-text"
              >
                <ExternalLink className="h-4 w-4" />
              </button>
              <button
                onClick={() => void handleRemove(link.id)}
                title={t('common.links_remove')}
                className="quiet-control p-1.5 text-app-danger"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
