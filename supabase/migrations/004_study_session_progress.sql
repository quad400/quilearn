-- Per-user progress within a study session (which nuggets were reviewed).
create table if not exists public.study_session_progress (
  session_id uuid not null references public.study_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  nugget_id uuid not null references public.nuggets (id) on delete cascade,
  reviewed_at timestamptz not null default now(),
  primary key (session_id, user_id, nugget_id)
);

create index if not exists study_session_progress_session_user_idx
  on public.study_session_progress (session_id, user_id);

alter table public.study_session_progress enable row level security;

create policy "Read progress in sessions you joined"
  on public.study_session_progress for select
  to authenticated
  using (
    exists (
      select 1
      from public.session_participants sp
      where sp.session_id = study_session_progress.session_id
        and sp.user_id = auth.uid()
    )
  );

create policy "Insert own progress in joined sessions"
  on public.study_session_progress for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.session_participants sp
      where sp.session_id = study_session_progress.session_id
        and sp.user_id = auth.uid()
    )
  );

create policy "Update own progress in joined sessions"
  on public.study_session_progress for update
  to authenticated
  using (
    user_id = auth.uid()
    and exists (
      select 1
      from public.session_participants sp
      where sp.session_id = study_session_progress.session_id
        and sp.user_id = auth.uid()
    )
  )
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.session_participants sp
      where sp.session_id = study_session_progress.session_id
        and sp.user_id = auth.uid()
    )
  );
