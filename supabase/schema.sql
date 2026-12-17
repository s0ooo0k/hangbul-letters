-- 항불장군 마을 우체국: Supabase SQL Editor에 통째로 붙여넣고 실행

create table if not exists public.letters (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  nickname    text not null check (char_length(btrim(nickname)) between 1 and 20),
  catchphrase text not null default '' check (char_length(catchphrase) <= 12),
  content     text not null check (char_length(btrim(content)) between 1 and 1000),
  theme       text not null default 'snow' check (theme in ('snow', 'tree', 'newyear')),
  villager    jsonb not null check (jsonb_typeof(villager) = 'object' and pg_column_size(villager) <= 1024),
  is_read     boolean not null default false
);
create index if not exists letters_created_at_idx on public.letters (created_at desc);

alter table public.letters enable row level security;

revoke all on public.letters from anon, authenticated;
grant insert (nickname, catchphrase, content, theme, villager) on public.letters to anon, authenticated;

drop policy if exists "anyone can drop a letter" on public.letters;
create policy "anyone can drop a letter" on public.letters
  for insert to anon, authenticated with check (true);

drop policy if exists "owner reads letters" on public.letters;
drop policy if exists "owner marks letters read" on public.letters;
drop policy if exists "owner deletes letters" on public.letters;
drop function if exists public.is_mailbox_owner();
drop table if exists public.mailbox_owners;

-- 우편함 비밀번호 (해시로만 저장)
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.mailbox_secret (
  id   int primary key default 1 check (id = 1),
  hash text not null
);
alter table public.mailbox_secret enable row level security;
revoke all on public.mailbox_secret from anon, authenticated;

create or replace function public.mailbox_ok(pass text)
returns boolean
language plpgsql
volatile
security definer
set search_path = public, extensions
as $$
declare
  ok boolean;
begin
  select coalesce(hash = crypt(btrim(coalesce(pass, '')), hash), false) into ok from public.mailbox_secret where id = 1;
  if not coalesce(ok, false) then
    perform pg_sleep(1);
    raise exception 'wrong password' using errcode = '28P01';
  end if;
  return true;
end;
$$;
revoke all on function public.mailbox_ok(text) from public, anon, authenticated;

create or replace function public.mailbox_letters(pass text, page_from int default 0, page_size int default 24, unread_only boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  perform public.mailbox_ok(pass);
  select jsonb_build_object(
    'rows', coalesce((
      select jsonb_agg(to_jsonb(l) order by l.created_at desc)
      from (
        select id, created_at, nickname, catchphrase, content, theme, villager, is_read
        from public.letters
        where not unread_only or not is_read
        order by created_at desc
        offset greatest(page_from, 0)
        limit least(greatest(page_size, 1), 100)
      ) l
    ), '[]'::jsonb),
    'total', (select count(*) from public.letters where not unread_only or not is_read),
    'unread', (select count(*) from public.letters where not is_read)
  ) into result;
  return result;
end;
$$;
revoke all on function public.mailbox_letters(text, int, int, boolean) from public;
grant execute on function public.mailbox_letters(text, int, int, boolean) to anon, authenticated;

create or replace function public.mailbox_mark_read(pass text, letter_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  perform public.mailbox_ok(pass);
  update public.letters set is_read = true where id = letter_id;
end;
$$;
revoke all on function public.mailbox_mark_read(text, uuid) from public;
grant execute on function public.mailbox_mark_read(text, uuid) to anon, authenticated;

create or replace function public.mailbox_delete(pass text, letter_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = public
as $$
begin
  perform public.mailbox_ok(pass);
  delete from public.letters where id = letter_id;
end;
$$;
revoke all on function public.mailbox_delete(text, uuid) from public;
grant execute on function public.mailbox_delete(text, uuid) to anon, authenticated;

-- 비밀번호 정하기/바꾸기: 아래 줄의 '새 비밀번호'를 바꿔서 SQL Editor에서 실행
-- insert into public.mailbox_secret (id, hash) values (1, extensions.crypt(btrim('새 비밀번호'), extensions.gen_salt('bf')))
--   on conflict (id) do update set hash = excluded.hash;

-- 마을에 보여줄 주민 목록 (편지 내용 제외: 닉네임·말버릇·캐릭터만 공개)
create or replace function public.village_residents(max_count int default 60)
returns table (nickname text, catchphrase text, villager jsonb)
language sql
stable
security definer
set search_path = public
as $$
  select nickname, catchphrase, villager
  from (
    select distinct on (nickname) nickname, catchphrase, villager, created_at
    from public.letters
    order by nickname, created_at desc
  ) latest
  order by created_at desc
  limit least(greatest(coalesce(max_count, 60), 1), 200);
$$;
revoke all on function public.village_residents(int) from public;
grant execute on function public.village_residents(int) to anon, authenticated;

create or replace function public.letter_count()
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select count(*) from public.letters;
$$;
revoke all on function public.letter_count() from public;
grant execute on function public.letter_count() to anon, authenticated;
