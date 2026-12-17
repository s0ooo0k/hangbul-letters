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

create table if not exists public.mailbox_owners (
  email text primary key
);

alter table public.letters enable row level security;
alter table public.mailbox_owners enable row level security;

create or replace function public.is_mailbox_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.mailbox_owners
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_mailbox_owner() from public;
grant execute on function public.is_mailbox_owner() to anon, authenticated;

revoke all on public.mailbox_owners from anon, authenticated;
revoke all on public.letters from anon, authenticated;
grant insert (nickname, catchphrase, content, theme, villager) on public.letters to anon, authenticated;
grant select, delete on public.letters to authenticated;
grant update (is_read) on public.letters to authenticated;

drop policy if exists "anyone can drop a letter" on public.letters;
create policy "anyone can drop a letter" on public.letters
  for insert to anon, authenticated with check (true);

drop policy if exists "owner reads letters" on public.letters;
create policy "owner reads letters" on public.letters
  for select to authenticated using (public.is_mailbox_owner());

drop policy if exists "owner marks letters read" on public.letters;
create policy "owner marks letters read" on public.letters
  for update to authenticated using (public.is_mailbox_owner()) with check (public.is_mailbox_owner());

drop policy if exists "owner deletes letters" on public.letters;
create policy "owner deletes letters" on public.letters
  for delete to authenticated using (public.is_mailbox_owner());

-- 마지막으로 항불장군 로그인 이메일을 등록 (아래 이메일을 바꿔서 실행)
-- insert into public.mailbox_owners (email) values ('owner@example.com');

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
