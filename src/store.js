import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;

export const isMock = !url || !key;
const sb = isMock ? null : createClient(url, key);

const MOCK_KEY = 'hangbul-mock-letters';
const mockRead = () => JSON.parse(localStorage.getItem(MOCK_KEY) || '[]');
const mockWrite = (rows) => localStorage.setItem(MOCK_KEY, JSON.stringify(rows));

export async function sendLetter({ nickname, catchphrase, content, theme, villager }) {
  const row = { nickname, catchphrase, content, theme, villager };
  if (isMock) {
    const rows = mockRead();
    rows.unshift({ ...row, id: crypto.randomUUID(), created_at: new Date().toISOString(), is_read: false });
    mockWrite(rows);
    return;
  }
  const { error } = await sb.from('letters').insert(row);
  if (error) throw error;
}

export async function listResidents(limit = 60) {
  if (isMock) {
    const seen = new Set();
    return mockRead().filter((r) => !seen.has(r.nickname) && seen.add(r.nickname)).slice(0, limit)
      .map(({ nickname, catchphrase, villager }) => ({ nickname, catchphrase, villager }));
  }
  const { data, error } = await sb.rpc('village_residents', { max_count: limit });
  if (error) throw error;
  return data ?? [];
}

export async function letterCount() {
  if (isMock) return mockRead().length;
  const { data, error } = await sb.rpc('letter_count');
  if (error) throw error;
  return Number(data ?? 0);
}

export async function currentUser() {
  if (isMock) return { email: 'mock@local' };
  const { data } = await sb.auth.getSession();
  return data.session?.user ?? null;
}

export async function signIn(email, password) {
  if (isMock) return;
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signOut() {
  if (isMock) return;
  await sb.auth.signOut();
}

export async function listLetters({ page, pageSize, unreadOnly }) {
  const from = page * pageSize;
  if (isMock) {
    const all = mockRead().filter((r) => !unreadOnly || !r.is_read);
    return { rows: all.slice(from, from + pageSize), total: all.length };
  }
  let q = sb.from('letters')
    .select('id, created_at, nickname, catchphrase, content, theme, villager, is_read', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, from + pageSize - 1);
  if (unreadOnly) q = q.eq('is_read', false);
  const { data, error, count } = await q;
  if (error) throw error;
  return { rows: data, total: count ?? 0 };
}

export async function countUnread() {
  if (isMock) return mockRead().filter((r) => !r.is_read).length;
  const { count, error } = await sb.from('letters').select('id', { count: 'exact', head: true }).eq('is_read', false);
  if (error) throw error;
  return count ?? 0;
}

export async function markRead(id) {
  if (isMock) {
    mockWrite(mockRead().map((r) => (r.id === id ? { ...r, is_read: true } : r)));
    return;
  }
  const { error } = await sb.from('letters').update({ is_read: true }).eq('id', id);
  if (error) throw error;
}

export async function deleteLetter(id) {
  if (isMock) {
    mockWrite(mockRead().filter((r) => r.id !== id));
    return;
  }
  const { error } = await sb.from('letters').delete().eq('id', id);
  if (error) throw error;
}
