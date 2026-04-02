-- Optional starting nugget for a study session (pick a card, then solo/group).
alter table public.study_sessions
  add column if not exists nugget_id uuid references public.nuggets (id) on delete set null;
