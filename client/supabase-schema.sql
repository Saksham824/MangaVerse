create table if not exists public.manga_library (
  user_id uuid not null references auth.users (id) on delete cascade,
  manga_id bigint not null,
  status text check (status is null or status in ('planned', 'reading', 'completed', 'dropped')),
  favorite boolean not null default false,
  progress integer not null default 0 check (progress >= 0),
  manga jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, manga_id),
  constraint manga_library_has_entry check (status is not null or favorite or progress > 0)
);

alter table public.manga_library
  add column if not exists progress integer not null default 0 check (progress >= 0);

alter table public.manga_library
  drop constraint if exists manga_library_has_entry;
alter table public.manga_library
  add constraint manga_library_has_entry check (status is not null or favorite or progress > 0);

alter table public.manga_library enable row level security;
grant select, insert, update, delete on public.manga_library to authenticated;

drop policy if exists "Users can read their own manga library" on public.manga_library;
create policy "Users can read their own manga library"
  on public.manga_library for select
  using (auth.uid() = user_id);

drop policy if exists "Users can add to their own manga library" on public.manga_library;
create policy "Users can add to their own manga library"
  on public.manga_library for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own manga library" on public.manga_library;
create policy "Users can update their own manga library"
  on public.manga_library for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove from their own manga library" on public.manga_library;
create policy "Users can remove from their own manga library"
  on public.manga_library for delete
  using (auth.uid() = user_id);
