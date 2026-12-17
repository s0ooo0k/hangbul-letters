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

const PASS_KEY = 'hangbul-mailbox-pass';
let pass = sessionStorage.getItem(PASS_KEY) || '';

export const hasPass = () => isMock || Boolean(pass);

export function setPass(p) {
  pass = p;
  sessionStorage.setItem(PASS_KEY, p);
}

export function clearPass() {
  pass = '';
  sessionStorage.removeItem(PASS_KEY);
}

export const isWrongPass = (err) => err?.code === '28P01' || /wrong password/.test(err?.message || '');

export async function listLetters({ page, pageSize, unreadOnly }) {
  const from = page * pageSize;
  if (isMock) {
    const all = mockRead().filter((r) => !unreadOnly || !r.is_read);
    const unread = mockRead().filter((r) => !r.is_read).length;
    return { rows: all.slice(from, from + pageSize), total: all.length, unread };
  }
  const { data, error } = await sb.rpc('mailbox_letters', {
    pass, page_from: from, page_size: pageSize, unread_only: unreadOnly,
  });
  if (error) throw error;
  return { rows: data?.rows ?? [], total: Number(data?.total ?? 0), unread: Number(data?.unread ?? 0) };
}

export async function markRead(id) {
  if (isMock) {
    mockWrite(mockRead().map((r) => (r.id === id ? { ...r, is_read: true } : r)));
    return;
  }
  const { error } = await sb.rpc('mailbox_mark_read', { pass, letter_id: id });
  if (error) throw error;
}

export async function deleteLetter(id) {
  if (isMock) {
    mockWrite(mockRead().filter((r) => r.id !== id));
    return;
  }
  const { error } = await sb.rpc('mailbox_delete', { pass, letter_id: id });
  if (error) throw error;
}
