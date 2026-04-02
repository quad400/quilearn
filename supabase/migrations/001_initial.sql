-- QuiLearn core schema — run in Supabase SQL editor or via CLI

create extension if not exists "uuid-ossp";

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- Nuggets
create table if not exists public.nuggets (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  body text not null,
  image_url text,
  course_tag text,
  topic_tag text,
  confidence_level text,
  visibility text not null default 'public',
  allow_fork boolean not null default true,
  forked_from uuid references public.nuggets (id),
  created_at timestamptz not null default now()
);

create index if not exists nuggets_author_created_idx
  on public.nuggets (author_id, created_at desc);

alter table public.nuggets enable row level security;

create policy "Public nuggets readable"
  on public.nuggets for select
  to authenticated
  using (
    visibility = 'public'
    or author_id = auth.uid()
  );

create policy "Users insert own nuggets"
  on public.nuggets for insert
  to authenticated
  with check (author_id = auth.uid());

create policy "Users update own nuggets"
  on public.nuggets for update
  to authenticated
  using (author_id = auth.uid());

-- Decks
create table if not exists public.decks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  category text,
  created_at timestamptz not null default now()
);

alter table public.decks enable row level security;

create policy "Own decks"
  on public.decks for all
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- Deck membership
create table if not exists public.deck_nuggets (
  deck_id uuid not null references public.decks (id) on delete cascade,
  nugget_id uuid not null references public.nuggets (id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (deck_id, nugget_id)
);

alter table public.deck_nuggets enable row level security;

create policy "Deck nuggets via deck owner"
  on public.deck_nuggets for all
  to authenticated
  using (
    exists (
      select 1 from public.decks d
      where d.id = deck_id and d.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.decks d
      where d.id = deck_id and d.owner_id = auth.uid()
    )
  );

-- Study buddies
create table if not exists public.study_buddies (
  user_id uuid not null references auth.users (id) on delete cascade,
  buddy_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, buddy_id)
);

alter table public.study_buddies enable row level security;

create policy "Manage own buddy rows"
  on public.study_buddies for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Reactions
create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  nugget_id uuid not null references public.nuggets (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null,
  created_at timestamptz not null default now(),
  unique (nugget_id, user_id, type)
);

alter table public.reactions enable row level security;

create policy "Read reactions on visible nuggets"
  on public.reactions for select
  to authenticated
  using (true);

create policy "Insert own reactions"
  on public.reactions for insert
  to authenticated
  with check (user_id = auth.uid());

-- Study sessions
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid,
  status text not null default 'active',
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

alter table public.study_sessions enable row level security;

create policy "Sessions readable to participants"
  on public.study_sessions for select
  to authenticated
  using (true);

create policy "Host creates session"
  on public.study_sessions for insert
  to authenticated
  with check (host_id = auth.uid());

create table if not exists public.session_participants (
  session_id uuid not null references public.study_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (session_id, user_id)
);

alter table public.session_participants enable row level security;

create policy "Participants self-insert"
  on public.session_participants for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "Participants readable"
  on public.session_participants for select
  to authenticated
  using (true);

-- Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users (id) on delete cascade,
  type text not null,
  payload jsonb not null default '{}',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

create policy "Own notifications"
  on public.notifications for select
  to authenticated
  using (recipient_id = auth.uid());

create policy "Update own notifications"
  on public.notifications for update
  to authenticated
  using (recipient_id = auth.uid());

-- Auto-create profile on signup (optional; aligns signup metadata with profiles)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, username)
  values (
    new.id,
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'username', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Storage: see migration `002_storage_nugget_images.sql` (bucket + policies).
-- Realtime: enable postgres changes for `notifications` if you use the client subscription.
