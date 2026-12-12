import { load } from '@tauri-apps/plugin-store';

export interface LinkItem {
  id: string;
  category: string;
  url: string;
  createdAt: number;
}

const STORE_FILE = 'links.json';

function keyFor(category: string): string {
  return `links:${category}`;
}

export async function listLinks(category: string): Promise<LinkItem[]> {
  const store = await load(STORE_FILE);
  return (await store.get<LinkItem[]>(keyFor(category))) ?? [];
}

export async function addLink(category: string, url: string): Promise<LinkItem[]> {
  const store = await load(STORE_FILE);
  const existing = (await store.get<LinkItem[]>(keyFor(category))) ?? [];
  const next: LinkItem[] = [
    { id: crypto.randomUUID(), category, url, createdAt: Date.now() },
    ...existing,
  ];
  await store.set(keyFor(category), next);
  await store.save();
  return next;
}

export async function removeLink(category: string, id: string): Promise<LinkItem[]> {
  const store = await load(STORE_FILE);
  const existing = (await store.get<LinkItem[]>(keyFor(category))) ?? [];
  const next = existing.filter(link => link.id !== id);
  await store.set(keyFor(category), next);
  await store.save();
  return next;
}
